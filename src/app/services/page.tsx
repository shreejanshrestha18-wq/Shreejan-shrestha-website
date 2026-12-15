import {
  PageHero,
  ServiceCards,
  Process,
  SectionHeading,
  ConsultationCTA,
  Breadcrumbs,
} from "@/components/ui";
import { metadata as makeMetadata } from "@/lib/seo";
export const metadata = makeMetadata(
  "Personalized Fitness Coaching Services",
  "Explore custom workout plans, personalized nutrition, personal training, online coaching and natural bodybuilding preparation.",
  "/services",
);
export default function Services() {
  return (
    <>
      <div className="container">
        <Breadcrumbs items={[{ label: "Services" }]} />
      </div>
      <PageHero
        eyebrow="BUILT AROUND YOUR GOALS"
        title={"STUCK ON WHAT TO DO?\nLET’S MAKE A PLAN."}
        description="Not sure what to train, what to eat or how to stay consistent? Choose the support that fits you. Start with a free consultation and a customised workout and diet plan."
      />
      <section className="container content-section">
        <ServiceCards />
      </section>
      <section className="section included-section">
        <div className="container">
          <SectionHeading
            label="NO GUESSWORK. A CLEAR PROCESS."
            title="FROM YOUR FIRST CALL\nTO YOUR NEXT MILESTONE."
          />
          <Process />
        </div>
      </section>
      <ConsultationCTA />
    </>
  );
}
