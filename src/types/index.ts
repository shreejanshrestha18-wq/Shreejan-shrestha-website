export type Testimonial = {
  id: string;
  name: string;
  image: string;
  goal: string;
  experience: string;
  quote: string;
  published: boolean;
};
type TransformationDetails = {
  id: string;
  name: string;
  goal: string;
  duration: string;
  story: string;
  verification: string;
  published: boolean;
};
export type Transformation = TransformationDetails &
  (
    | {
        comparison: string;
        alt: string;
        before?: never;
        after?: never;
      }
    | {
        comparison?: never;
        alt?: string;
        before: string;
        after: string;
      }
  );
export type Post = {
  slug: string;
  title: string;
  category: string;
  description: string;
  date: string;
  image: string;
  content: string;
  imageAlt?: string;
  imageCaption?: string;
  readingTime: number;
  published: boolean;
};
export type Lead = {
  id: string;
  created_at: string;
  type: "contact" | "consultation";
  name: string;
  email: string;
  phone: string;
  status: string;
  notes: string;
  payload: Record<string, unknown>;
  notification_status: string;
};
export const leadStatuses = [
  "New Lead",
  "Contacted",
  "Consultation Scheduled",
  "Consultation Completed",
  "Converted",
  "Closed",
] as const;
