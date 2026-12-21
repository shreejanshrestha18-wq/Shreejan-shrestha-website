import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { POST } from "../src/app/api/leads/route";

const originalFetch = globalThis.fetch;
const keys = [
  "LEAD_EMAIL_PROVIDER",
  "RATE_LIMIT_SALT",
  "RESEND_API_KEY",
  "EMAIL_FROM",
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "NEXT_PUBLIC_SITE_URL",
  "NODE_ENV",
  "VERCEL",
];
const originalEnv = Object.fromEntries(
  keys.map((key) => [key, process.env[key]]),
);
beforeEach(() => {
  for (const key of keys) delete process.env[key];
  process.env.LEAD_EMAIL_PROVIDER = "formsubmit";
  process.env.RATE_LIMIT_SALT = "email-delivery-tests-only";
});
afterEach(() => {
  globalThis.fetch = originalFetch;
  for (const key of keys) {
    if (originalEnv[key] === undefined) delete process.env[key];
    else process.env[key] = originalEnv[key];
  }
});
const contact = () => ({
  type: "contact",
  name: "Delivery Test",
  email: "visitor@example.com",
  phone: "+9779800000000",
  subject: "Training inquiry",
  message: "Please help me build a training routine.",
  website: "",
  consent: true,
  requestId: randomUUID(),
});
const request = (body: unknown, ip = randomUUID()) =>
  new NextRequest("http://localhost:3000/api/leads", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Host: "localhost:3000",
      Origin: "http://localhost:3000",
      "X-Real-IP": ip,
    },
    body: JSON.stringify(body),
  });

test("contact email includes answers and reply-to; concurrent retries send only once", async () => {
  let calls = 0;
  globalThis.fetch = async (input, options) => {
    calls++;
    assert.equal(
      String(input),
      "https://formsubmit.co/ajax/shreejanshrestha134@gmail.com",
    );
    const data = JSON.parse(String(options?.body));
    assert.equal(data.Message, "Please help me build a training routine.");
    assert.equal(data._replyto, "visitor@example.com");
    assert.equal(data["Phone / WhatsApp"], "+9779800000000");
    assert.equal(data._url, "http://localhost:3000/contact");
    assert.equal("_autoresponse" in data, false);
    return Response.json({ success: "true", message: "Success!" });
  };
  const lead = contact();
  const responses = await Promise.all([
    POST(request(lead)),
    POST(request(lead)),
  ]);
  for (const response of responses) {
    assert.equal(response.status, 200);
    const result = await response.json();
    assert.equal(result.ownerEmailAccepted, true);
    assert.equal(result.emailSent, false);
    assert.equal(result.stored, false);
    assert.equal(result.delivery, "email");
  }
  assert.equal(calls, 1);
  assert.equal(
    (await POST(request({ ...lead, message: "Different payload" }))).status,
    409,
  );
});

test("consultation email contains all fitness and scheduling answers", async () => {
  globalThis.fetch = async (_input, options) => {
    const data = JSON.parse(String(options?.body));
    assert.equal(data["Current weight (kg)"], "75");
    assert.equal(data["Target weight (kg)"], "72");
    assert.equal(data["Goals"], "Muscle building");
    assert.equal(data["Time zone"], "Asia/Kathmandu");
    assert.equal(data["Preferred time"], "10:00");
    assert.equal(data["Additional goals or challenges"], "I work evenings.");
    assert.equal(data._url, "http://localhost:3000/book-consultation");
    return Response.json({ success: true });
  };
  const lead = {
    ...contact(),
    type: "consultation",
    age: 28,
    country: "Nepal",
    weight: 75,
    height: 175,
    targetWeight: 72,
    experience: "Beginner",
    activity: "Moderately active",
    equipment: "Full gym",
    goals: ["Muscle building"],
    challenges: "I work evenings.",
    date: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
    time: "10:00",
    timezone: "Asia/Kathmandu",
    method: "WhatsApp",
  };
  assert.equal((await POST(request(lead))).status, 200);
  for (const field of ["targetWeight", "challenges"]) {
    for (const value of [undefined, "", "   "]) {
      for (const browserDelivery of [false, true]) {
        const incomplete = request({ ...lead, [field]: value });
        if (browserDelivery)
          incomplete.headers.set("x-lead-delivery", "browser");
        const response = await POST(incomplete);
        assert.equal(response.status, 422);
        assert.ok((await response.json()).fields[field]);
      }
    }
  }
});

test("activation and rejected requests never produce false success and can be retried", async () => {
  const lead = contact();
  for (const body of [
    { success: "false", message: "This form needs activation." },
    { success: "false", message: "Unable to submit form." },
  ]) {
    globalThis.fetch = async () => Response.json(body);
    const response = await POST(request(lead));
    assert.equal(
      response.status,
      body.message.includes("activation") ? 503 : 502,
    );
    assert.ok((await response.json()).error);
  }
  globalThis.fetch = async () => {
    throw new Error("Network unavailable");
  };
  assert.equal((await POST(request(lead))).status, 502);
  globalThis.fetch = async () => Response.json({ success: "true" });
  assert.equal((await POST(request(lead))).status, 200);
});

test("invalid requests and spam are rejected before sending; repeated requests are limited", async () => {
  let calls = 0;
  globalThis.fetch = async () => {
    calls++;
    return Response.json({ success: true });
  };
  assert.equal(
    (await POST(request({ ...contact(), consent: false }))).status,
    422,
  );
  assert.equal(
    (await POST(request({ ...contact(), website: "spam" }))).status,
    422,
  );
  const untrusted = new NextRequest("http://localhost:3000/api/leads", {
    method: "POST",
    headers: { Origin: "https://other.example" },
    body: JSON.stringify(contact()),
  });
  assert.equal((await POST(untrusted)).status, 403);
  assert.equal(calls, 0);
  const ip = randomUUID();
  for (let i = 0; i < 5; i++)
    assert.equal((await POST(request(contact(), ip))).status, 200);
  assert.equal((await POST(request(contact(), ip))).status, 429);
  assert.equal(calls, 5);
});

test("unconfigured delivery does not accept or send a request", async () => {
  process.env.LEAD_EMAIL_PROVIDER = "disabled";
  globalThis.fetch = async () => {
    throw new Error("Must not contact a provider");
  };
  const response = await POST(request(contact()));
  assert.equal(response.status, 503);
  assert.match((await response.json()).error, /Nothing was saved or sent/);
});

test("the published domain sends through FormSubmit without deployment secrets", async () => {
  delete process.env.LEAD_EMAIL_PROVIDER;
  delete process.env.RATE_LIMIT_SALT;
  Object.assign(process.env, { NODE_ENV: "production" });
  process.env.VERCEL = "1";
  // A stale canonical setting must not reject requests from the actual live host.
  process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
  let sent = 0;
  globalThis.fetch = async (_url, options) => {
    sent++;
    const body = JSON.parse(String(options?.body));
    assert.equal(body._url, "https://www.shreejanshrestha.com/contact");
    assert.equal(new Headers(options?.headers).get("Referer"), body._url);
    assert.equal(body._replyto, "visitor@example.com");
    return Response.json({ success: "true" });
  };
  const liveRequest = (origin: string) =>
    new NextRequest("https://internal.example/api/leads", {
      method: "POST",
      headers: {
        Host: "www.shreejanshrestha.com",
        Origin: origin,
        "Content-Type": "application/json",
        "X-Forwarded-For": "192.0.2.41",
      },
      body: JSON.stringify(contact()),
    });
  const response = await POST(liveRequest("https://www.shreejanshrestha.com"));
  assert.equal(response.status, 200);
  assert.equal((await response.json()).ownerEmailAccepted, true);
  assert.equal((await POST(liveRequest("https://other.example"))).status, 403);
  assert.equal(sent, 1);
});

test("Resend replacement forwards full answers with reply-to and deduplicates retries", async () => {
  process.env.LEAD_EMAIL_PROVIDER = "resend";
  process.env.RESEND_API_KEY = "re_test_fixture_not_a_real_key";
  process.env.EMAIL_FROM = "Website <coach@example.com>";
  let calls = 0;
  globalThis.fetch = async (input, options) => {
    calls++;
    assert.equal(String(input), "https://api.resend.com/emails");
    const data = JSON.parse(String(options?.body));
    if (data.to === "shreejanshrestha134@gmail.com") {
      assert.equal(data.reply_to, "visitor@example.com");
      assert.match(
        data.text,
        /Message: Please help me build a training routine/,
      );
      assert.match(data.text, /Phone \/ WhatsApp: \+9779800000000/);
    } else {
      assert.equal(data.to, "visitor@example.com");
      assert.equal(data.reply_to, "shreejanshrestha134@gmail.com");
    }
    assert.ok(new Headers(options?.headers).get("Idempotency-Key"));
    return Response.json({ id: randomUUID() });
  };
  const lead = contact();
  const response = await POST(request(lead));
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.ownerEmailAccepted, true);
  assert.equal(result.emailSent, true);
  assert.equal((await POST(request(lead))).status, 200);
  assert.equal(calls, 2);
});

test("Resend rejection cannot turn a failed owner email into a successful form submission", async () => {
  process.env.LEAD_EMAIL_PROVIDER = "resend";
  process.env.RESEND_API_KEY = "re_test_fixture_not_a_real_key";
  process.env.EMAIL_FROM = "Website <coach@example.com>";
  globalThis.fetch = async () =>
    Response.json(
      { name: "validation_error", message: "Sender is not verified" },
      { status: 403 },
    );
  const response = await POST(request(contact()));
  assert.equal(response.status, 502);
  assert.ok((await response.json()).error);
});

test("browser delivery is validated and prepared without a hosting-server mail request", async () => {
  let externalCalls = 0;
  globalThis.fetch = async () => {
    externalCalls++;
    throw new Error("Hosting server must not relay browser delivery");
  };
  const lead = contact();
  const preparedRequest = request(lead);
  preparedRequest.headers.set("x-lead-delivery", "browser");
  const response = await POST(preparedRequest);
  assert.equal(response.status, 200);
  const result = await response.json();
  assert.equal(result.delivery, "formsubmit");
  assert.equal(result.ownerEmailAccepted, undefined);
  assert.equal(result.stored, false);
  assert.equal(
    result.submission.endpoint,
    "https://formsubmit.co/ajax/shreejanshrestha134@gmail.com",
  );
  assert.equal(result.submission.payload.Message, lead.message);
  assert.equal(result.submission.payload._replyto, lead.email);
  assert.equal(result.submission.payload._url, "http://localhost:3000/contact");
  assert.equal(response.headers.get("cache-control"), "private, no-store");
  const invalid = request({ ...contact(), website: "spam" });
  invalid.headers.set("x-lead-delivery", "browser");
  assert.equal((await POST(invalid)).status, 422);
  const ip = randomUUID();
  for (let i = 0; i < 5; i++) {
    const r = request(contact(), ip);
    r.headers.set("x-lead-delivery", "browser");
    assert.equal((await POST(r)).status, 200);
  }
  const limited = request(contact(), ip);
  limited.headers.set("x-lead-delivery", "browser");
  assert.equal((await POST(limited)).status, 429);
  assert.equal(externalCalls, 0);
});
