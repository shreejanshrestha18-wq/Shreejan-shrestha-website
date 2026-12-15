import { notFound } from "next/navigation";
import Link from "next/link";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/supabase/server";
import { LeadEditor } from "@/components/admin-controls";
import type { Lead } from "@/types";
export default async function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  const { data, error } = await serviceClient()
    .from("leads")
    .select("*")
    .eq("id", id)
    .maybeSingle();
  if (error || !data) notFound();
  const lead = data as Lead;
  return (
    <div className="container admin-wrap">
      <Link className="text-link" href="/admin">
        ← Back to Leads
      </Link>
      <div className="admin-title mt-6">
        <h1>{lead.name.toUpperCase()}</h1>
        <span className="status">{lead.type}</span>
      </div>
      <p>
        Received{" "}
        {new Date(lead.created_at).toLocaleString("en-GB", {
          timeZone: "Asia/Kathmandu",
        })}{" "}
        (Asia/Kathmandu)
      </p>
      <div className="admin-details">
        <div className="subtle-panel">
          <h3>REQUEST DETAILS</h3>
          <dl className="detail-data">
            {Object.entries(lead.payload)
              .filter(
                ([key]) => !["website", "requestId", "type"].includes(key),
              )
              .map(([key, value]) => (
                <div key={key}>
                  <dt>{key.replace(/([A-Z])/g, " $1")}</dt>
                  <dd>
                    {Array.isArray(value)
                      ? value.join(", ")
                      : String(value ?? "—")}
                  </dd>
                </div>
              ))}
          </dl>
          <p className="form-info">
            Notification delivery: {lead.notification_status}. A saved request
            is not a confirmed calendar booking.
          </p>
        </div>
        <LeadEditor
          id={lead.id}
          status={lead.status}
          notes={lead.notes || ""}
        />
      </div>
    </div>
  );
}
