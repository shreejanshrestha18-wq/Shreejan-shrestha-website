import { Check } from "lucide-react";
import { Button } from "@/components/ui";
import { site } from "@/config/site";
export const metadata = {
  title: "Request Received",
  robots: { index: false, follow: false },
};
export default async function Thanks({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; email?: string; delivery?: string }>;
}) {
  const q = await searchParams;
  const booking = q.type === "consultation";
  return (
    <div className="confirmation">
      <div className="confirmation-icon">
        <Check size={32} />
      </div>
      <h1>
        {booking
          ? "YOUR NEXT CHAPTER\nIS ON ITS WAY."
          : "THANK YOU FOR\nREACHING OUT."}
      </h1>
      <p>
        {booking
          ? "Your consultation request has been submitted for review. Your preferred date and time are not confirmed yet. Shreejan will contact you to agree on a suitable time."
          : "Your message has been submitted for review. Shreejan will respond using the contact details you provided."}
      </p>
      {booking && (
        <p>
          During your free call, we’ll build your customised workout and diet
          plan together. Ongoing coaching is optional.
        </p>
      )}
      <p>
        {q.email === "sent"
          ? "A confirmation email was sent. Check your inbox and spam folder."
          : q.delivery === "email"
            ? "Your request was accepted for delivery to Shreejan’s inbox. A separate confirmation email is not sent to you."
            : "A separate confirmation email was unavailable. Your saved request can be reviewed in the coaching dashboard."}
      </p>
      {booking && site.bookingUrl && (
        <Button href={site.bookingUrl}>Continue to Booking Calendar</Button>
      )}
      <Button href="/" secondary>
        Back to Home
      </Button>
    </div>
  );
}
