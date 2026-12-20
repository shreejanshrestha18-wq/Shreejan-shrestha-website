import "server-only";
import { Resend } from "resend";
import type { z } from "zod";
import type { leadSchema } from "./validation";
import { site } from "@/config/site";
import {
  leadEmailFields,
  leadEmailSubject,
  leadEmailText,
} from "./lead-message";

export class LeadDeliveryError extends Error {
  constructor(public readonly code: "activation_required" | "delivery_failed") {
    super(code);
  }
}

export function isEmailConfigured() {
  const provider = process.env.LEAD_EMAIL_PROVIDER || "formsubmit";
  if (provider === "formsubmit") return !!site.email;
  return (
    provider === "resend" &&
    !!(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)
  );
}

export function formSubmitRequest(
  lead: z.output<typeof leadSchema>,
  id: string,
  origin: string,
) {
  const recipient = process.env.COACH_NOTIFICATION_EMAIL || site.email;
  const formUrl = new URL(
    lead.type === "contact" ? "/contact" : "/book-consultation",
    origin,
  ).href;
  return {
    endpoint: `https://formsubmit.co/ajax/${encodeURIComponent(recipient).replace(/%40/gi, "@")}`,
    payload: {
      ...leadEmailFields(lead, id),
      name: lead.name,
      email: lead.email,
      _replyto: lead.email,
      _subject: leadEmailSubject(lead),
      _template: "table",
      _url: formUrl,
    },
  };
}

async function forwardToInbox(
  lead: z.output<typeof leadSchema>,
  id: string,
  origin: string,
) {
  const submission = formSubmitRequest(lead, id, origin);
  const response = await fetch(submission.endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Referer: submission.payload._url,
    },
    body: JSON.stringify(submission.payload),
    signal: AbortSignal.timeout(25000),
    cache: "no-store",
  });
  const result = (await response.json()) as {
    success?: boolean | string;
    message?: string;
  };
  if (/activat/i.test(result.message || ""))
    throw new LeadDeliveryError("activation_required");
  if (!response.ok || (result.success !== true && result.success !== "true")) {
    throw new LeadDeliveryError("delivery_failed");
  }
  // AJAX forwarding does not send visitor autoresponses.
  return { owner: true, client: false };
}

export async function notifyLead(
  lead: z.output<typeof leadSchema>,
  id: string,
  origin = site.url,
) {
  if ((process.env.LEAD_EMAIL_PROVIDER || "formsubmit") === "formsubmit")
    return forwardToInbox(lead, id, origin);
  if (!process.env.RESEND_API_KEY || !process.env.EMAIL_FROM)
    return { owner: false, client: false };
  const resend = new Resend(process.env.RESEND_API_KEY);
  const [owner, client] = await Promise.allSettled([
    resend.emails.send(
      {
        from: process.env.EMAIL_FROM,
        to: process.env.COACH_NOTIFICATION_EMAIL || site.email,
        replyTo: lead.email,
        subject: leadEmailSubject(lead),
        text: `${leadEmailText(lead, id)}\n\nPlease keep personal details private.`,
      },
      { idempotencyKey: `lead-owner-${id}` },
    ),
    resend.emails.send(
      {
        from: process.env.EMAIL_FROM,
        to: lead.email,
        replyTo: process.env.COACH_NOTIFICATION_EMAIL || site.email,
        subject:
          lead.type === "consultation"
            ? "Your consultation request has been received"
            : "Your message has been received",
        text: `Hi ${lead.name},\n\nThank you for reaching out to Shreejan Shrestha. Your ${lead.type} request has been received.\n${lead.type === "consultation" ? "Your preferred date and time are a request, not a confirmed appointment. Shreejan will contact you to agree on a time. During your free call, you’ll build your customised workout and diet plan together. Ongoing coaching is optional." : "Shreejan will review your message and respond using the contact details you provided."}\n\nReference: ${id}\n\nShreejan Shrestha Coaching`,
      },
      { idempotencyKey: `lead-client-${id}` },
    ),
  ]);
  return {
    owner: owner.status === "fulfilled" && !owner.value.error,
    client: client.status === "fulfilled" && !client.value.error,
  };
}
