-- Run once in the Supabase SQL editor or with `supabase db push`.
create extension if not exists pgcrypto;
create table public.admin_members (user_id uuid primary key references auth.users(id) on delete cascade, created_at timestamptz not null default now());
alter table public.admin_members enable row level security;
create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.admin_members where user_id=auth.uid()); $$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to authenticated;
create policy "Admins can inspect their role" on public.admin_members for select to authenticated using(user_id=auth.uid());
create table public.leads (
 id uuid primary key default gen_random_uuid(), request_id uuid unique not null,
 created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
 type text not null check(type in ('contact','consultation')),
 name text not null, email text not null, phone text not null,
 status text not null default 'New Lead' check(status in ('New Lead','Contacted','Consultation Scheduled','Consultation Completed','Converted','Closed')),
 notes text not null default '', payload jsonb not null,
 notification_status text not null default 'pending' check(notification_status in ('pending','sent','partial','failed'))
);
create index leads_created_at_idx on public.leads(created_at desc);
create index leads_status_idx on public.leads(status);
create index leads_email_idx on public.leads(lower(email));
alter table public.leads enable row level security;
create policy "Admin lead access" on public.leads for all to authenticated using(public.is_admin()) with check(public.is_admin());
create table public.request_limits (id bigint generated always as identity primary key, key text not null, created_at timestamptz not null default now());
create index request_limits_key_idx on public.request_limits(key,created_at);
alter table public.request_limits enable row level security;
-- Only trusted server service-role requests may call either RPC.
create or replace function public.check_request_limit(p_key text,p_limit int,p_seconds int) returns void language plpgsql security definer set search_path=public as $$
begin
 perform pg_advisory_xact_lock(hashtextextended(p_key,0));
 if (select count(*) from public.request_limits where key=p_key and created_at>now()-make_interval(secs=>p_seconds))>=p_limit then raise exception 'RATE_LIMIT'; end if;
 insert into public.request_limits(key) values(p_key);
 delete from public.request_limits where created_at<now()-interval '1 day';
end; $$;
revoke all on function public.check_request_limit(text,int,int) from public,anon,authenticated;
grant execute on function public.check_request_limit(text,int,int) to service_role;
create or replace function public.submit_lead(p_request_id uuid,p_type text,p_name text,p_email text,p_phone text,p_payload jsonb,p_ip_hash text) returns jsonb language plpgsql security definer set search_path=public as $$
declare existing_id uuid; new_id uuid;
begin
 perform pg_advisory_xact_lock(hashtextextended(p_request_id::text,0));
 select id into existing_id from public.leads where request_id=p_request_id;
 if existing_id is not null then return jsonb_build_object('id',existing_id,'duplicate',true); end if;
 perform public.check_request_limit('lead:'||p_ip_hash,5,3600);
 insert into public.leads(request_id,type,name,email,phone,payload) values(p_request_id,p_type,p_name,p_email,p_phone,p_payload) returning id into new_id;
 return jsonb_build_object('id',new_id,'duplicate',false);
end; $$;
revoke all on function public.submit_lead(uuid,text,text,text,text,jsonb,text) from public,anon,authenticated;
grant execute on function public.submit_lead(uuid,text,text,text,text,jsonb,text) to service_role;
create table public.posts (slug text primary key,title text not null,description text not null,category text not null,date date not null,image text not null,content text not null,published boolean not null default false,created_at timestamptz not null default now());
alter table public.posts enable row level security;
create policy "Published posts" on public.posts for select to anon,authenticated using(published=true);
create policy "Admin post management" on public.posts for all to authenticated using(public.is_admin()) with check(public.is_admin());
create table public.content (id uuid primary key default gen_random_uuid(),kind text not null check(kind in ('testimonials','transformations')),data jsonb not null,published boolean not null default false,created_at timestamptz not null default now());
alter table public.content enable row level security;
create policy "Published client proof" on public.content for select to anon,authenticated using(published=true);
create policy "Admin content management" on public.content for all to authenticated using(public.is_admin()) with check(public.is_admin());
-- Public roles have NO insert policy on leads. The validated server API is the only write path.
-- After creating a user in Supabase Auth, authorize them manually:
-- insert into public.admin_members(user_id) values ('YOUR_AUTH_USER_UUID');
