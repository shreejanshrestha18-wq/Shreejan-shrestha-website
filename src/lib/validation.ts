import { z } from "zod";
import { goals } from "@/config/site";
import { leadStatuses } from "@/types";
const text = (max = 120) =>
  z
    .string()
    .trim()
    .min(1, "This field is required.")
    .max(max, `Please use ${max} characters or fewer.`);
const phone = z
  .string()
  .trim()
  .min(6, "Enter a valid phone or WhatsApp number.")
  .max(35)
  .regex(/^[+()\d\s.-]+$/, "Use a valid phone number.");
const email = z.email("Enter a valid email address.").max(254);
const optionalNumber = (min: number, max: number) =>
  z.union([z.literal(""), z.coerce.number().min(min).max(max)]).optional();
export const baseLeadSchema = z.object({
  name: text(),
  email,
  phone,
  website: z.string().max(0, "Unable to submit."),
  requestId: z.uuid(),
  consent: z.literal(true, { error: "Please agree to the privacy policy." }),
});
export const contactSchema = baseLeadSchema.extend({
  type: z.literal("contact"),
  subject: text(160),
  message: text(4000),
});
export const personalFields = [
  "name",
  "email",
  "phone",
  "age",
  "country",
] as const;
export const fitnessFields = [
  "weight",
  "height",
  "targetWeight",
  "experience",
  "activity",
  "equipment",
] as const;
export const consultationSchema = baseLeadSchema.extend({
  type: z.literal("consultation"),
  age: z.coerce
    .number()
    .int()
    .min(18, "Consultations are available for adults aged 18 and over.")
    .max(100),
  country: text(80),
  weight: z.coerce.number().min(25).max(400),
  height: z.coerce.number().min(100).max(250),
  targetWeight: optionalNumber(25, 400),
  experience: z.enum([
    "Beginner",
    "Some experience",
    "Intermediate",
    "Advanced",
  ]),
  activity: z.enum([
    "Mostly sedentary",
    "Lightly active",
    "Moderately active",
    "Very active",
  ]),
  equipment: z.enum(["Full gym", "Home equipment", "Bodyweight only"]),
  goals: z
    .array(z.enum(goals as [string, ...string[]]))
    .min(1, "Select at least one goal.")
    .max(6),
  challenges: z.string().trim().max(2000).optional(),
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a preferred date.")
    .refine((value) => {
      const date = new Date(value + "T00:00:00Z");
      return (
        !isNaN(date.getTime()) &&
        date.toISOString().slice(0, 10) === value &&
        date.getTime() >= Date.now() - 86400000 &&
        date.getTime() <= Date.now() + 366 * 86400000
      );
    }, "Choose a valid date within the next year."),
  time: z
    .string()
    .regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Choose a preferred time."),
  timezone: text(80).refine((v) => {
    try {
      Intl.DateTimeFormat("en", { timeZone: v });
      return true;
    } catch {
      return false;
    }
  }, "Choose a valid IANA time zone, such as Asia/Kathmandu."),
  method: z.enum(["WhatsApp", "Phone call", "Google Meet", "Zoom"]),
});
export const leadSchema = z.discriminatedUnion("type", [
  contactSchema,
  consultationSchema,
]);
export type ConsultationInput = z.input<typeof consultationSchema>;
export type ContactInput = z.input<typeof contactSchema>;
export const leadUpdateSchema = z.object({
  status: z.enum(leadStatuses),
  notes: z.string().max(10000),
});
const localImage = z
  .string()
  .regex(
    /^\/images\/[a-zA-Z0-9_./-]+\.(?:svg|png|jpe?g|webp|avif)$/,
    "Use a local /images/ asset path.",
  );
export const testimonialSchema = z.object({
  id: z.string().optional(),
  name: text(),
  image: localImage,
  goal: text(),
  experience: text(),
  quote: text(3000),
  published: z.boolean(),
});
export const transformationSchema = z.object({
  id: z.string().optional(),
  name: text(),
  before: localImage,
  after: localImage,
  goal: text(),
  duration: text(),
  story: text(4000),
  verification: text(2000),
  published: z.boolean(),
});
export const postSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: text(200),
  description: text(400),
  category: z.enum([
    "Fitness",
    "Workout & Training",
    "Nutrition",
    "Weight Loss",
    "Muscle Building",
    "Natural Bodybuilding",
    "Mindset & Discipline",
    "Supplements",
  ]),
  date: z.iso.date(),
  image: localImage,
  content: text(80000),
  published: z.boolean(),
});
