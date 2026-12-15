import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/admin-nav";
import { leadStatuses, type Lead } from "@/types";
export default async function Admin({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    type?: string;
    page?: string;
  }>;
}) {
  await requireAdmin();
  const query = await searchParams;
  let db = serviceClient()
    .from("leads")
    .select("id,created_at,type,name,email,status,notification_status", {
      count: "exact",
    })
    .order("created_at", { ascending: false });
  if (query.q) {
    const q = query.q.replace(/[^a-zA-Z0-9@ ._-]/g, "").slice(0, 100);
    if (q) db = db.or(`name.ilike.%${q}%,email.ilike.%${q}%`);
  }
  if (
    query.status &&
    leadStatuses.includes(query.status as (typeof leadStatuses)[number])
  )
    db = db.eq("status", query.status);
  if (["contact", "consultation"].includes(query.type || ""))
    db = db.eq("type", query.type);
  const page = Math.max(1, Math.min(10000, Number(query.page) || 1));
  const { data, count, error } = await db.range((page - 1) * 50, page * 50 - 1);
  const leads = (data || []) as Lead[];
  const next = new URLSearchParams();
  if (query.q) next.set("q", query.q);
  if (query.status) next.set("status", query.status);
  if (query.type) next.set("type", query.type);
  return (
    <div className="container admin-wrap">
      <AdminNav />
      <form className="admin-toolbar" action="/admin">
        <label className="sr-only" htmlFor="lead-search">
          Search leads
        </label>
        <input
          id="lead-search"
          name="q"
          defaultValue={query.q}
          placeholder="Search name or email"
        />
        <label className="sr-only" htmlFor="lead-status">
          Status
        </label>
        <select
          id="lead-status"
          name="status"
          defaultValue={query.status || ""}
        >
          <option value="">All statuses</option>
          {leadStatuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
        <label className="sr-only" htmlFor="lead-type">
          Request type
        </label>
        <select id="lead-type" name="type" defaultValue={query.type || ""}>
          <option value="">All request types</option>
          <option value="consultation">Consultations</option>
          <option value="contact">Contact messages</option>
        </select>
        <button className="button">Filter Leads</button>
        <a
          href={`/api/admin/export?${next}`}
          className="button button-secondary"
        >
          Export CSV
        </a>
      </form>
      {error ? (
        <p role="alert" className="form-error">
          Could not load leads. Check your database migrations and retry.
        </p>
      ) : (
        <>
          <p className="form-info mb-4">
            {count || 0} leads · Page {page} · Private information. Handle
            exports securely.
          </p>
          <div className="admin-table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Type</th>
                  <th>Status</th>
                  <th>Notifications</th>
                  <th>Received</th>
                </tr>
              </thead>
              <tbody>
                {leads.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <Link href={`/admin/leads/${l.id}`}>{l.name}</Link>
                    </td>
                    <td>{l.email}</td>
                    <td>{l.type}</td>
                    <td>
                      <span className="status">{l.status}</span>
                    </td>
                    <td>{l.notification_status}</td>
                    <td>
                      {new Date(l.created_at).toLocaleDateString("en-GB", {
                        timeZone: "Asia/Kathmandu",
                      })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {leads.length === 0 && (
            <div className="empty-state">
              <h2>NO LEADS YET.</h2>
              <p>
                New consultation requests and contact messages will appear here.
              </p>
            </div>
          )}
          <div className="form-actions">
            {page > 1 && (
              <Link
                className="button button-secondary"
                href={
                  "/admin?" +
                  new URLSearchParams({
                    ...Object.fromEntries(next),
                    page: String(page - 1),
                  })
                }
              >
                Previous page
              </Link>
            )}
            {(count || 0) > page * 50 && (
              <Link
                className="button button-secondary"
                href={
                  "/admin?" +
                  new URLSearchParams({
                    ...Object.fromEntries(next),
                    page: String(page + 1),
                  })
                }
              >
                Next page
              </Link>
            )}
          </div>
        </>
      )}
    </div>
  );
}
