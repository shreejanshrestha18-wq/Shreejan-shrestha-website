# Shreejan Shrestha — Personal Fitness Coaching

A complete Next.js App Router website with a premium black-and-yellow design, five service pages, a maintainable Markdown blog, validated contact and consultation forms, and a Supabase-authenticated coaching dashboard.

## Run locally

Use Node.js 22 LTS or a newer supported LTS release (Next.js requires 20.9+).

```sh
npm ci
cp .env.example .env.local
npm run dev
```

Open http://localhost:3000. FormSubmit forwards contact and consultation answers to **shreejanshrestha134@gmail.com** by default, including on a fresh deployment with no environment variables. The inbox owner must activate FormSubmit for the domain when prompted. Submission does not confirm an appointment, and admin data has no public demo bypass.

For a production preview:

```sh
npm run build
npm run start
```

## Connect Supabase

1. Create a Supabase project. Choose the region appropriate for your business and clients.
2. Copy the project URL and public anon key into `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` in `.env.local`.
3. Put the **server-only** service-role key in `SUPABASE_SERVICE_ROLE_KEY`. Never prefix it with `NEXT_PUBLIC_`, expose it in a browser, or commit it.
4. Run `supabase/migrations/001_initial.sql` in the project's SQL editor, or apply the migration using the Supabase CLI.
5. Set `RATE_LIMIT_SALT` to a long random value; generate one with `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
6. In Supabase Authentication, create your coaching administrator with a strong password. Disable public sign-ups if you do not need them. Supabase handles password hashing, sessions and token verification.
7. Copy that user's UUID and execute:

```sql
insert into public.admin_members (user_id)
values ('YOUR_AUTH_USER_UUID');
```

8. Visit `/admin/login`. An authenticated account must also have a row in `admin_members`. A normal Supabase user cannot view leads.
9. Set the Supabase Auth site URL to the deployed domain. `NEXT_PUBLIC_SITE_URL` optionally overrides canonical URLs. Form submissions check the actual request origin, so the canonical setting cannot break submissions on the live or preview host.

Database tables are `leads`, `admin_members`, `request_limits`, `posts`, and `content`. All have row-level security. Anonymous users cannot read or insert leads. The server validates requests before using its service-role credential. Admin APIs independently verify authentication and role on every request. Auth cookies are HTTP-only, SameSite Lax, and secure in production. Do not cache admin responses at a CDN.

## Email responses to the coach

The public contact address and default notification destination are **shreejanshrestha134@gmail.com**. FormSubmit is the default email provider. Neither `.env.local`, a Resend API key, nor Supabase credentials are required for the published forms. The production canonical URL defaults to **https://www.shreejanshrestha.com**. The apex domain redirects there on Vercel.

The inbox owner confirmed activation. Live contact and consultation submissions through the website were accepted by FormSubmit on 15 December 2026, and both flows reached the confirmation page without a Resend API key. Provider acceptance does not establish inbox placement; verify the two labeled setup messages in the destination inbox. Earlier attempts encountered upstream FormSubmit HTTP 522 errors; the provider is responding again. Detailed verification notes are in `artifacts/email-setup-status.md`.

### FormSubmit inbox forwarding

Optional overrides are `LEAD_EMAIL_PROVIDER=formsubmit`, `COACH_NOTIFICATION_EMAIL`, `NEXT_PUBLIC_CONTACT_EMAIL`, and `NEXT_PUBLIC_SITE_URL`. An optional `RATE_LIMIT_SALT` makes IP hashes stable across process restarts; email-only delivery otherwise generates a random process salt. A persistent salt is still required for a production Supabase dashboard with shared database limits. No email API key is needed for FormSubmit.

Submit a clearly labeled setup request. FormSubmit sends an activation email to the destination inbox. The inbox owner must click its activation link; until then the API returns an activation error and the visitor is not redirected to a success page. Check Spam as well. Activate again if FormSubmit requests verification for the deployed domain or another form URL. After activation, submit one contact message and one consultation request and check the actual inbox.

Every visible field in both forms is required, including consultation target weight and additional goals or challenges. Goal choices require at least one selection. Browser and server validation reject missing or whitespace-only answers before preparing email delivery. The hidden spam honeypot must remain blank.

Both forms forward every answer, a request reference, and the visitor’s email as Reply-To. Success means the provider accepted the request; it does not prove inbox placement. AJAX forwarding does not send a visitor autoresponse. Confirmation copy explains this without claiming a dashboard save. The website does not persist form answers in email-only mode. The five-per-hour IP limit resets on server restart and is not shared across instances. The browser prevents simultaneous clicks; request references are included in the email, but FormSubmit does not provide retry idempotency. The optional server-relay path caches successful receipts for one hour. Use Supabase for durable storage, shared limits and receipts. FormSubmit may queue submissions pending activation; see https://formsubmit.co/help and https://formsubmit.co/documentation.

The browser first sends the form to `/api/leads` with `X-Lead-Delivery: browser`. The server validates every answer, origin, consent and honeypot, applies the IP limit, then prepares the FormSubmit payload without contacting the provider. The browser delivers that validated payload directly to FormSubmit using its documented AJAX endpoint, with a 30-second timeout and without browser credentials. This avoids the failed mail relay from Vercel. The source form URL comes from the real request origin, including the `www` host. HTTP success alone is not enough: FormSubmit’s boolean or string success value is checked explicitly. Rejections, activation messages and network failures remain errors, with a direct email alternative. No form answers or credentials are logged.

Only after FormSubmit acknowledges acceptance does the browser navigate to the relative `/thank-you` URL on the same website. It never navigates the visitor to FormSubmit. Browser regression tests cover the two-step flow, rejected provider responses, retries and confirmation on the original origin. Non-browser API requests and configured database integrations retain the optional server-relay behavior.

### Optional Resend delivery

1. Set `LEAD_EMAIL_PROVIDER=resend`. Create a Resend account and verify a sending domain.
2. Set `RESEND_API_KEY`, `EMAIL_FROM` (a verified sender), and `COACH_NOTIFICATION_EMAIL`.
3. Restart local development or redeploy after updating environment variables.
4. Submit a real test request and check the dashboard, coach inbox and client inbox.

Lead persistence happens first. Owner and client notifications are attempted separately with email idempotency keys. The dashboard reports `pending`, `sent`, `partial`, or `failed`. A delivery failure does not erase a saved lead or falsely claim the client received an email. There is no automatic email retry worker; follow up on failed notifications manually in the dashboard. Resend acceptance means a sending request was accepted, not guaranteed inbox delivery.

## Consultation requests and calendar links

`/book-consultation` has four validated steps: personal details, fitness information, goals, and preferred call arrangements. This is an adult consultation request, **not confirmed appointment availability**. The coach agrees on a time with the client.

Optionally set `NEXT_PUBLIC_BOOKING_URL` to an HTTPS Calendly or Cal.com booking URL. It appears at the scheduling step and after a successful request. Confirmation on that provider remains separate from the website request. No fake time slots or client-side “confirmed booking” events are used. A provider-specific, signature-verified webhook is needed if you later want automatic synchronization of confirmed bookings; it is not activated by simply adding the link.

Requests have a UUID that is reused on retries. A transaction and unique database constraint prevent duplicate saves with that ID. The database applies a shared five-per-hour hashed-IP limit across server instances, and an independent sign-in limit. There is also a honeypot, consent requirement, request size cap and strict server validation. On Vercel the server uses its trusted forwarded IP header; configure a trusted IP header adapter before deploying behind another proxy. The development fallback groups local requests into one limit bucket.

## Customize your brand and content

Edit `src/config/site.ts` to change the biography, services, colors, prices, photo paths, achievements, certifications, social links, testimonials and transformations. Set only truthful details. Unknown phone numbers, emails, socials, location and booking links stay hidden. Verified achievements and client proof sections stay hidden while their arrays are empty.

Environment-based contact and social values are listed in `.env.example`. Public values are included at build time, so redeploy after changing them.

### Add your original photographs

Personal brand portraits have not been supplied. The hero and About sections use original SVG strength artwork and typography. Nine supplied client comparison images are now displayed in the transformation gallery.

1. Add your original, permission-cleared photos to `public/images/`.
2. Prefer high-quality WebP or AVIF files with reasonable dimensions, and remove location metadata if you do not intend to publish it.
3. Set `site.heroImage` and `site.aboutImage`, for example `/images/shreejan-hero.webp`.
4. Add `{ src: '/images/shreejan-training.webp', alt: 'Accurate description of the photograph' }` entries to `site.gallery`.

Next.js Image handles responsive sizing and optimization of raster photographs. Local SVG editorial artwork is already compact. Fonts are self-hosted WOFF2, with their open-source licenses in `public/fonts/`.

### Publish blog articles

Five original starter articles are in `content/blog/`. To create another, add a `.md` file with this front matter:

```yaml
---
title: "Your article title"
category: "Workout & Training"
description: "A concise, helpful summary."
date: "2026-12-11"
image: "/images/your-article.webp"
published: true
---
```

Write Markdown below the front matter. `##` headings automatically appear in the table of contents. Slugs come from filenames. Reading time is calculated from content. Raw HTML is not executed. Use unique second-level heading text. The blog includes search, category filters, featured content, author/date information, related posts and sharing.

You can also manage database articles from **Admin → Blog Posts** using ordinary labeled form fields and Markdown for the article body. A database article with the same slug overrides a local starter article. Saving that override as a draft hides it from public results. Deleting the override restores the local version; delete the local file or set its `published` flag to false to retire the starter permanently.

From **Admin → Testimonials / Transformations**, save genuine client material, local image paths, context and verification. Publish only with the client's informed permission. Empty sections remain absent. Uploaded files themselves are maintained in `public/images`; the admin dashboard does not provide a storage upload UI.

### Supplied client comparisons

Nine original comparison JPEGs are in `public/images/transformations/`. Their entries are in `site.transformations` in `src/config/site.ts`. Each entry uses a `comparison` path and descriptive `alt` text so the supplied side-by-side collage is shown once, in full. Existing separate `before` and `after` entries from the admin editor also remain supported. The gallery offers an enlarged view, previous/next controls, arrow-key navigation and Escape to close.

The numbered labels are anonymous gallery labels, not invented client names. Weight and time captions reproduce labels already in the supplied images; captions use only the labels supplied with each image. No independent verification or client story is claimed. Update these file-based entries in site configuration; the dashboard continues to manage database entries separately.

`content/testimonial-drafts.md` contains short example phrases for clients to review. It is not a public page and is not loaded by the blog. These are not collected testimonials. The public testimonial section stays hidden until real feedback and the client's chosen display name are supplied and published.

## Lead management

The dashboard offers search, status and request-type filters, paginated leads, private details, private notes, status updates and filtered CSV export. CSV formula-leading values are escaped. Exports include private information; store them appropriately. Every data endpoint checks the role independently. The dashboard cannot be fully exercised until Supabase credentials and an authorized account exist.

Use the statuses New Lead, Contacted, Consultation Scheduled, Consultation Completed, Converted and Closed. Set Consultation Scheduled only after agreeing on the appointment. The submitted date is always a preference, not confirmation.

## SEO and analytics

Each public page has title/description metadata and a canonical URL. The app generates `/sitemap.xml`, `/robots.txt`, a social preview image, Person/Service/Article JSON-LD and breadcrumbs. Admin, API routes and confirmation pages are excluded from crawling. Set the real canonical domain before production and submit the sitemap to Search Console. Do not claim a Kathmandu office, certifications or achievements unless they are accurate and configured.

Optional environment variables:

- `GOOGLE_SITE_VERIFICATION` adds Search Console verification metadata.
- `NEXT_PUBLIC_GA_ID` enables Google Analytics 4 after explicit consent.
- `NEXT_PUBLIC_META_PIXEL_ID` enables Meta Pixel after explicit consent.

No analytics scripts load if they are unconfigured or consent is absent. Visitors can reset their choice on `/privacy`. Events include consultation CTA clicks, consultation form starts, successful saved requests, contact submissions, WhatsApp clicks and service visits. Confirmed calendar bookings are not inferred from a click or a request; integrate a verified provider confirmation before adding that event. Jurisdiction-specific consent wording can be adjusted before launch.

## Verify

```sh
npm run lint
npm run typecheck
npm run test:unit
npm run test:email
npm run build
npx playwright install chromium
npm test
```

Playwright runs against a production build and checks navigation, services, article filters/search/contents, form steps and validation, delivery failures, server origin checks, anonymous admin denial, SEO endpoints, and layouts at 320, 375, 390, 768, 1024, 1440 and 1920 pixels. Axe checks main pages for WCAG A/AA violations. Valid browser submissions use **explicit mocked API responses**, so automated tests do not email the owner. `test:email` exercises the actual API handler with mocked provider responses, covering complete answer forwarding, Reply-To, duplicate retries, activation, rejection, outages, validation and rate limits. These tests do not prove inbox delivery. `npx playwright show-report` opens the report.

Before launch with credentials, manually verify a real contact request and consultation request, duplicate retries, both emails, admin login, lead filtering/export, notes/status updates, and publish/unpublish of a temporary article and client proof draft. Delete test data afterwards. Check actual iOS Safari and Android Chrome as well as Chromium emulation. Lighthouse scores depend on hosting, network conditions and the final photos; do not assume a score without measuring the deployed build.

## Deploy to Vercel

1. Push the project to a private or public Git repository of your choice. Keep `.env.local` and service credentials out of Git.
2. Import it into Vercel with the **Next.js** preset, repository root as root directory, `npm run build`, and the default output settings.
3. Set the required environment variables in Vercel. Use separate Supabase projects/credentials for preview and production when possible.
4. Set `NEXT_PUBLIC_SITE_URL=https://your-real-domain` and configure your custom domain. Redeploy if public environment variables change.
5. Apply the database migration and authorize your admin. Verify the sender domain in Resend.
6. Check the deployed forms, authentication, email delivery, robots, sitemap, mobile navigation and public metadata.

Supabase and Resend credentials were not supplied. FormSubmit inbox forwarding is configured locally and requires activation by the inbox owner. No production database, calendar or public deployment has been provisioned or claimed as live.

## Legal and launch content

`/privacy`, `/terms` and `/disclaimer` explicitly identify customizable legal content. Complete business identity, privacy contact, data retention, hosting regions, jurisdiction, payment/refund/cancellation policies and actual service qualifications before launch. Results vary, and coaching is not a substitute for professional medical advice. The text avoids invented credentials, competition history, guaranteed outcomes and client statistics.

## Structure

```text
src/app/                 Public pages, route handlers, admin, metadata routes
src/components/          Navigation, design system, forms, blog and admin UI
src/config/site.ts       Central brand and coaching configuration
src/lib/                 Validation, security, auth, email, content and Supabase
src/types/               Shared domain types
content/blog/            Markdown starter articles
public/images/           Original strength illustrations and your future photos
public/fonts/            Self-hosted fonts and licenses
supabase/migrations/     Database, RLS policies, transactional limits/idempotency
 tests/                  Playwright, axe and validation tests
```
