import "server-only";
import { createHash } from "node:crypto";
import { formSubmitRequest, notifyLead } from "./email";
import type { Lead } from "./lead-message";

type Receipt = { owner: boolean; client: boolean };
const receipts = new Map<
  string,
  {
    expires: number;
    fingerprint: string;
    delivery: Promise<Receipt>;
  }
>();
const limits = new Map<string, { expires: number; count: number }>();

export class SubmissionError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

function reserveEmailRequest(ipHash: string) {
  const now = Date.now();
  for (const [key, item] of limits) if (item.expires < now) limits.delete(key);
  const bucket = limits.get(ipHash) || { expires: now + 3600000, count: 0 };
  if (bucket.count >= 5)
    throw new SubmissionError(
      429,
      "Too many requests. Please try again in an hour.",
    );
  if (!limits.has(ipHash) && limits.size >= 2000)
    throw new SubmissionError(
      503,
      "The request service is busy. Please try again later.",
    );
  bucket.count += 1;
  limits.set(ipHash, bucket);
}

export function prepareBrowserEmail(
  lead: Lead,
  ipHash: string,
  origin: string,
) {
  reserveEmailRequest(ipHash);
  return formSubmitRequest(lead, lead.requestId, origin);
}

// A small per-process retry cache: no form answers are stored in the cache.
// Use the existing Supabase transaction for durable, shared limits and receipts.
export async function submitEmailLead(
  lead: Lead,
  ipHash: string,
  origin?: string,
) {
  const now = Date.now();
  for (const [key, item] of receipts)
    if (item.expires < now) receipts.delete(key);
  const fingerprint = createHash("sha256")
    .update(JSON.stringify(lead))
    .digest("hex");
  const previous = receipts.get(lead.requestId);
  if (previous) {
    if (previous.fingerprint !== fingerprint) {
      throw new SubmissionError(
        409,
        "This request reference was already used. Refresh the page before sending a new request.",
      );
    }
    return { notification: await previous.delivery, duplicate: true };
  }
  if (receipts.size >= 2000) {
    throw new SubmissionError(
      503,
      "The request service is busy. Please try again later.",
    );
  }
  reserveEmailRequest(ipHash);
  const delivery = notifyLead(lead, lead.requestId, origin).then((result) => {
    if (!result.owner) throw new Error("Owner notification was not accepted.");
    return result;
  });
  receipts.set(lead.requestId, {
    expires: now + 3600000,
    fingerprint,
    delivery,
  });
  try {
    return { notification: await delivery, duplicate: false };
  } catch (error) {
    receipts.delete(lead.requestId);
    throw error;
  }
}
