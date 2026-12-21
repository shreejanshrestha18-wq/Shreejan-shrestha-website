import test from "node:test";
import assert from "node:assert/strict";
import {
  contactSchema,
  consultationSchema,
  leadUpdateSchema,
  postSchema,
} from "../src/lib/validation";
const base = {
  name: "Test Visitor",
  email: "visitor@example.com",
  phone: "+977 9800000000",
  requestId: "2cbd78eb-b3c4-4be7-a061-579267499292",
  website: "",
  consent: true,
};
const consultation = {
  ...base,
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
  date: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10),
  time: "10:00",
  timezone: "Asia/Kathmandu",
  method: "WhatsApp",
};
for (const { label, schema, values } of [
  {
    label: "contact",
    schema: contactSchema,
    values: {
      ...base,
      type: "contact",
      subject: "Coaching",
      message: "I would like to discuss coaching.",
    },
  },
  { label: "consultation", schema: consultationSchema, values: consultation },
]) {
  test(`${label} requires every visible field, including whitespace-only answers`, () => {
    for (const [field, value] of Object.entries(values)) {
      if (["type", "website", "requestId"].includes(field)) continue;
      const omitted: Record<string, unknown> = { ...values };
      delete omitted[field];
      const blanks = Array.isArray(value)
        ? [[]]
        : typeof value === "boolean"
          ? [false]
          : ["", "   "];
      for (const invalid of [
        omitted,
        ...blanks.map((blank) => ({ ...values, [field]: blank })),
      ]) {
        const result = schema.safeParse(invalid);
        assert.equal(
          result.success,
          false,
          `${label}: ${field} must be filled`,
        );
        if (!result.success)
          assert.ok(
            result.error.issues.some((issue) => issue.path[0] === field),
          );
      }
    }
  });
}
test("contact rejects missing consent, spam and invalid emails", () => {
  const good = {
    ...base,
    type: "contact",
    subject: "Coaching",
    message: "I would like to discuss coaching.",
  };
  assert.ok(contactSchema.safeParse(good).success);
  for (const bad of [
    { consent: false },
    { email: "invalid" },
    { website: "spam" },
    { requestId: "invalid" },
    { message: "" },
  ])
    assert.equal(contactSchema.safeParse({ ...good, ...bad }).success, false);
});
test("consultation accepts complete details and numeric inputs", () => {
  const result = consultationSchema.parse({
    ...consultation,
    age: "28",
    weight: "75",
    height: "175",
    targetWeight: "72",
  });
  assert.equal(result.weight, 75);
  assert.equal(result.targetWeight, 72);
});
test("consultation rejects unsafe and malformed inputs", () => {
  for (const bad of [
    { age: 17 },
    { weight: 0 },
    { height: 500 },
    { goals: [] },
    { goals: ["Unknown"] },
    { timezone: "fake/zone" },
    { date: "2026-02-31" },
    { date: "2020-01-01" },
    { time: "25:99" },
  ])
    assert.equal(
      consultationSchema.safeParse({ ...consultation, ...bad }).success,
      false,
      JSON.stringify(bad),
    );
});
test("admin writes use allowlisted statuses and safe article assets", () => {
  assert.equal(
    leadUpdateSchema.safeParse({ status: "Owner", notes: "" }).success,
    false,
  );
  assert.equal(
    postSchema.safeParse({ slug: "bad/path", image: "javascript:alert(1)" })
      .success,
    false,
  );
});

test("owner emails include complete contact and consultation answers", async () => {
  const { leadEmailFields, leadEmailText, leadEmailSubject } =
    await import("../src/lib/lead-message");
  const contact = contactSchema.parse({
    ...base,
    type: "contact",
    subject: "Workout coaching",
    message: "Please help me build a routine.\nI can train three days a week.",
  });
  const message = leadEmailText(contact);
  assert.ok(message.includes(contact.subject));
  assert.ok(message.includes(contact.message));
  assert.ok(message.includes(contact.phone));
  const fields = leadEmailFields(consultationSchema.parse(consultation));
  assert.equal(fields["Time zone"], consultation.timezone);
  assert.equal(fields["Preferred date"], consultation.date);
  assert.equal(fields["Preferred time"], consultation.time);
  assert.equal(fields["Goals"], "Muscle building");
  assert.equal(fields["Current weight (kg)"], "75");
  assert.equal(fields["Target weight (kg)"], "72");
  assert.equal(
    fields["Additional goals or challenges"],
    consultation.challenges,
  );
  assert.equal(fields["Consent to be contacted"], "Yes");
  assert.equal("website" in fields, false);
  assert.equal(
    leadEmailSubject({ ...contact, name: "Visitor\r\nInjected" }).includes(
      "\n",
    ),
    false,
  );
});
