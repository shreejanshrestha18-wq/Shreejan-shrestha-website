import { NextRequest, NextResponse } from "next/server";
import { leadSchema } from "@/lib/validation";
import { isConfigured, serviceClient } from "@/lib/supabase/server";
import {
  validOrigin,
  requestOrigin,
  requestHash,
  noStore,
} from "@/lib/security";
import { isEmailConfigured, LeadDeliveryError, notifyLead } from "@/lib/email";
import {
  prepareBrowserEmail,
  SubmissionError,
  submitEmailLead,
} from "@/lib/email-submissions";
import { site } from "@/config/site";
export const runtime = "nodejs";
export const maxDuration = 30;
export async function POST(req: NextRequest) {
  if (!validOrigin(req))
    return NextResponse.json(
      { error: "Request origin is not allowed." },
      { status: 403, headers: noStore },
    );
  if (Number(req.headers.get("content-length") || 0) > 20000)
    return NextResponse.json(
      { error: "Request is too large." },
      { status: 413 },
    );
  let raw;
  try {
    const body = await req.text();
    if (body.length > 20000)
      return NextResponse.json(
        { error: "Request is too large." },
        { status: 413 },
      );
    raw = JSON.parse(body);
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = leadSchema.safeParse(raw);
  if (!parsed.success)
    return NextResponse.json(
      {
        error: "Please check your information.",
        fields: parsed.error.flatten().fieldErrors,
      },
      { status: 422, headers: noStore },
    );
  if (!isConfigured() && !isEmailConfigured())
    return NextResponse.json(
      {
        error:
          "Development mode: lead storage and email are not connected. Nothing was saved or sent. Please configure inbox forwarding or lead storage before accepting requests.",
      },
      { status: 503, headers: noStore },
    );
  if (
    isConfigured() &&
    process.env.NODE_ENV === "production" &&
    !process.env.RATE_LIMIT_SALT
  )
    return NextResponse.json(
      {
        error:
          "The request service is not configured yet. Please try again later.",
      },
      { status: 503, headers: noStore },
    );
  const lead = parsed.data;
  if (!isConfigured()) {
    try {
      if (
        req.headers.get("x-lead-delivery") === "browser" &&
        (process.env.LEAD_EMAIL_PROVIDER || "formsubmit") === "formsubmit"
      ) {
        const submission = prepareBrowserEmail(
          lead,
          requestHash(req),
          requestOrigin(req),
        );
        return NextResponse.json(
          {
            id: lead.requestId,
            delivery: "formsubmit",
            stored: false,
            submission,
          },
          { headers: noStore },
        );
      }
      const { notification, duplicate } = await submitEmailLead(
        lead,
        requestHash(req),
        requestOrigin(req),
      );
      return NextResponse.json(
        {
          id: lead.requestId,
          duplicate,
          status: "awaiting_review",
          stored: false,
          ownerEmailAccepted: notification.owner,
          emailSent: notification.client,
          delivery: "email",
          message:
            "Your request was accepted for email delivery. Your appointment is not yet confirmed.",
        },
        { headers: noStore },
      );
    } catch (error) {
      const activation =
        error instanceof LeadDeliveryError &&
        error.code === "activation_required";
      const message =
        error instanceof SubmissionError
          ? error.message
          : activation
            ? `Email delivery is waiting for inbox verification. Please email ${site.email} directly for now.`
            : `Your request could not be sent. Please try again or email ${site.email} directly.`;
      return NextResponse.json(
        { error: message },
        {
          status:
            error instanceof SubmissionError
              ? error.status
              : activation
                ? 503
                : 502,
          headers: noStore,
        },
      );
    }
  }
  const db = serviceClient();
  const { data, error } = await db.rpc("submit_lead", {
    p_request_id: lead.requestId,
    p_type: lead.type,
    p_name: lead.name,
    p_email: lead.email,
    p_phone: lead.phone,
    p_payload: lead,
    p_ip_hash: requestHash(req),
  });
  if (error) {
    const limited = error.message.includes("RATE_LIMIT");
    return NextResponse.json(
      {
        error: limited
          ? "Too many requests. Please try again in an hour."
          : "Your request could not be saved. Please try again.",
      },
      { status: limited ? 429 : 503, headers: noStore },
    );
  }
  const result = data as { id: string; duplicate: boolean };
  let notification = { owner: false, client: false };
  if (!result.duplicate) {
    try {
      notification = await notifyLead(lead, result.id, requestOrigin(req));
    } catch {
      /* The saved lead remains available in the dashboard. */
    }
    await db
      .from("leads")
      .update({
        notification_status:
          notification.owner && notification.client
            ? "sent"
            : notification.owner || notification.client
              ? "partial"
              : "failed",
      })
      .eq("id", result.id);
  }
  return NextResponse.json(
    {
      id: result.id,
      duplicate: result.duplicate,
      status: "awaiting_review",
      emailSent: notification.client,
      stored: true,
      ownerEmailAccepted: notification.owner,
      delivery: "database",
      message: "Your request is saved. Your appointment is not yet confirmed.",
    },
    { headers: noStore },
  );
}
