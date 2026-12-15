# Current status — key-free setup verified on 15 December 2026

FormSubmit is responding again. A direct contact submission and live browser submissions through both contact and consultation forms returned HTTP 200 with ownerEmailAccepted=true. Both browser flows reached their thank-you page. No Resend API key or sender was used. The active provider is FormSubmit; unused empty Resend settings were removed from .env.local. The destination remains shreejanshrestha134@gmail.com.

Provider acceptance and both form flows are verified. Actual inbox placement is awaiting the owner’s confirmation. Visitor autoresponses are not enabled. Screenshots: key-free-contact-success.png and key-free-consultation-success.png.

---

# Email setup status

Destination: shreejanshrestha134@gmail.com

Both contact and consultation forms use the server-validated `/api/leads` endpoint. Local configuration enables FormSubmit inbox forwarding without requiring Supabase. All answers and the visitor’s Reply-To address are included. The form handles provider rejection, activation, timeouts, duplicate retries and rate limits.

Validation: production build, TypeScript, lint, five validation/content tests, five email API tests and 16 browser tests passed. An additional browser check verified the email-only confirmation copy. Provider calls in automated tests are mocked, so they do not prove inbox delivery.

A real contact submission was attempted through the website with a clearly labeled setup message and a test phone placeholder. It timed out and the API returned 502 with the direct email fallback. Independent HTTPS checks of FormSubmit also timed out, including a browser check. No provider acknowledgement, activation email or inbox delivery has been confirmed. Do not describe email as live until activation and real inbox receipt are verified.

Remaining: establish connectivity to FormSubmit, activate the destination inbox when prompted, then verify one contact response and one consultation response in the actual inbox. Public deployment also requires copying the environment settings to the host and setting the real site origin.

## Activation follow-up

The inbox owner confirmed that an activation email arrived, but its activation button keeps loading. FormSubmit’s root and help URLs continue to time out from this machine, including a longer health request. The local contact page loads and shows the correct inbox destination. No activation completion or successful inbox receipt has been verified. The exact activation link has been requested for diagnosis; do not store its private token in this report.

## After activation

The inbox owner confirmed successful activation. One clearly labeled live contact test and one consultation test were then submitted through the actual website UI. Both requests timed out after 15 seconds and returned 502; no provider acceptance was received. A separate FormSubmit help-page probe returned Cloudflare HTTP 522 after approximately 19.5 seconds. Activation is user-confirmed, but reliable delivery remains blocked by provider connectivity.

## Confirmed upstream cause

A direct POST to FormSubmit, independent of the website, returned HTTP 522 after about 20.4 seconds. Both resolved IPv4 addresses also failed independent health probes. The destination and local provider selection are correct. Increasing the website timeout or repeating activation does not address this upstream failure.

The existing Resend transport has now been tested through the API handler with mocked provider calls: full content and Reply-To, idempotent retries, successful owner delivery, and failed sender verification. All seven email API tests pass. RESEND_API_KEY and EMAIL_FROM placeholders are prepared in .env.local; they are empty. The inbox owner has been asked to supply the account key and verified sender locally. The active provider remains FormSubmit until replacement credentials are available. No real Resend delivery is claimed.
