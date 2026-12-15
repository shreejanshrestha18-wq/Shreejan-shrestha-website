import type { z } from "zod";
import type { leadSchema } from "./validation";

export type Lead = z.output<typeof leadSchema>;

export function leadEmailFields(lead: Lead, id = lead.requestId) {
  const fields: Record<string, string> = {
    "Request type":
      lead.type === "contact" ? "Contact message" : "Free consultation",
    Reference: id,
    Name: lead.name,
    Email: lead.email,
    "Phone / WhatsApp": lead.phone,
  };
  if (lead.type === "contact") {
    fields.Subject = lead.subject;
    fields.Message = lead.message;
  } else {
    Object.assign(fields, {
      Age: String(lead.age),
      Country: lead.country,
      "Current weight (kg)": String(lead.weight),
      "Height (cm)": String(lead.height),
      "Target weight (kg)": lead.targetWeight
        ? String(lead.targetWeight)
        : "Not provided",
      "Training experience": lead.experience,
      "Activity level": lead.activity,
      "Equipment access": lead.equipment,
      Goals: lead.goals.join(", "),
      "Additional goals or challenges": lead.challenges || "Not provided",
      "Preferred date": lead.date,
      "Preferred time": lead.time,
      "Time zone": lead.timezone,
      "Communication method": lead.method,
      Appointment: "Requested time only; not yet confirmed",
    });
  }
  fields["Consent to be contacted"] = "Yes";
  return fields;
}

export function leadEmailSubject(lead: Lead) {
  return `New ${lead.type === "contact" ? "contact message" : "consultation request"}: ${lead.name.replace(/[\r\n]/g, " ")}`;
}

export function leadEmailText(lead: Lead, id = lead.requestId) {
  return Object.entries(leadEmailFields(lead, id))
    .map(([label, value]) => `${label}: ${value}`)
    .join("\n\n");
}
