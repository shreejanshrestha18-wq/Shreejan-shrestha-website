import { Check, ShieldCheck } from "lucide-react";
import { PageHero, Breadcrumbs } from "@/components/ui";
import { LeadForm } from "@/components/forms";
import { isConfigured } from "@/lib/supabase/server";
import { isEmailConfigured } from "@/lib/email";
import { metadata as makeMetadata } from "@/lib/seo";
export const dynamic = "force-dynamic";
export const metadata = makeMetadata(
  "Book a Free Fitness Consultation",
  "Book a free call with Shreejan Shrestha and get a customised workout and diet plan built around your goals, schedule and food preferences.",
  "/book-consultation",
);
export default function Booking() {
  return (
    <>
      <div className="container">
        <Breadcrumbs items={[{ label: "Free Consultation" }]} />
      </div>
      <PageHero
        eyebrow="YOUR FIRST STEP IS FREE"
        title={"YOUR FREE PLAN\nSTARTS WITH A CALL."}
        description="Tell me what you want to achieve and what feels difficult. During your free call, we’ll build a customised workout and diet plan that fits your life."
      />
      <div className="container booking-layout">
        <aside className="booking-aside">
          <h2>
            A PLAN BUILT
            <br />
            AROUND YOUR LIFE.
          </h2>
          <p>Your free call includes:</p>
          <ul className="check-list">
            {[
              "A clear look at your goals and routine",
              "Time to talk through what’s holding you back",
              "Your workout exercises, sets, reps and schedule",
              "Your diet plan, food choices and portions",
              "Simple next steps to help you start",
            ].map((t) => (
              <li key={t}>
                <Check size={15} />
                {t}
              </li>
            ))}
          </ul>
          <p className="form-info">
            The call and your first plan are free. Joining ongoing coaching is
            optional.
          </p>
          <div className="privacy-note">
            <ShieldCheck size={23} />
            <p>
              Only information needed for your consultation. No sensitive
              medical details required.
            </p>
          </div>
        </aside>
        <LeadForm
          kind="consultation"
          configured={isConfigured() || isEmailConfigured()}
        />
      </div>
    </>
  );
}
