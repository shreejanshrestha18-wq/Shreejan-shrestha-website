import { notFound } from "next/navigation";
import { Check } from "lucide-react";
import { services, site } from "@/config/site";
import { metadata as makeMetadata, JsonLd } from "@/lib/seo";
import {
  PageHero,
  Button,
  ConsultationCTA,
  Process,
  FAQ,
  Breadcrumbs,
  SectionHeading,
  ServiceIcon,
} from "@/components/ui";
import { ServiceVisit } from "@/components/enhancements";
export function generateStaticParams() {
  return services.map((s) => ({ slug: s.slug }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = services.find((s) => s.slug === slug);
  return s ? makeMetadata(s.title, s.description, `/services/${slug}`) : {};
}
export default async function Service({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const s = services.find((s) => s.slug === slug);
  if (!s) notFound();
  return (
    <>
      <ServiceVisit slug={slug} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Service",
          name: s.title,
          description: s.description,
          url: `${site.url}/services/${slug}`,
          provider: { "@type": "Person", name: site.name },
        }}
      />
      <div className="container">
        <Breadcrumbs
          items={[{ label: "Services", href: "/services" }, { label: s.title }]}
        />
      </div>
      <PageHero
        eyebrow={`PERSONALIZED COACHING / ${s.number}`}
        title={s.title.toUpperCase()}
        description={s.description}
      >
        <Button>Book a Free Consultation Call</Button>
      </PageHero>
      <section className="container content-section service-detail-grid">
        <div>
          <div className="service-badge">
            <ServiceIcon type={s.icon} />
            <span>{s.short}</span>
          </div>
          <h2>LET’S MAKE THIS EASIER.</h2>
          <p>{s.problem}</p>
          <p style={{ marginTop: 20 }}>{s.approach}</p>
          {slug === "bodybuilding-prep" && (
            <p style={{ marginTop: 20 }}>
              Your health comes first. We’ll use a drug-free approach, discuss a
              realistic timeline and include recovery after the show.
            </p>
          )}
          {slug === "diet-plan" && (
            <p style={{ marginTop: 20 }}>
              Your diet should be practical to follow. If you need help with a
              medical diet, work with a qualified healthcare professional.
            </p>
          )}
          <div className="benefit-grid">
            {s.benefits.map((b, i) => (
              <div className="benefit" key={b}>
                <span>0{i + 1}</span>
                <p>{b}</p>
              </div>
            ))}
          </div>
        </div>
        <aside className="subtle-panel">
          <h3>IS THIS FOR YOU?</h3>
          <p className="mb-6">{s.audience}</p>
          <h3>WHAT’S INCLUDED</h3>
          <ul className="check-list">
            {s.items.map((t) => (
              <li key={t}>
                <Check size={16} />
                {t}
              </li>
            ))}
          </ul>
          {s.price !== null && <p>{s.price}</p>}
          <p className="form-info">
            Your consultation and first workout and diet plan are free. If you
            want ongoing coaching, we’ll explain the options and fees before you
            join.
          </p>
          <Button className="mt-6">Book a Free Consultation Call</Button>
        </aside>
      </section>
      <section className="section included-section">
        <div className="container">
          <SectionHeading
            label="YOUR NEXT STEPS"
            title="A SIMPLE PROCESS.\nCONSISTENT SUPPORT."
          />
          <Process />
        </div>
      </section>
      <section className="section container">
        <SectionHeading
          label="BEFORE WE GET STARTED"
          title="YOUR QUESTIONS, ANSWERED."
        />
        <FAQ
          items={[
            [`Who is ${s.title.toLowerCase()} for?`, s.audience],
            [
              "How is my plan personalized?",
              "We’ll ask about your goal, current routine, equipment and food preferences. Your plan will be built around those answers.",
            ],
            [
              "What does the service cost?",
              "Your consultation and first workout and diet plan are free. Ongoing coaching has separate fees, which we’ll discuss before you decide.",
            ],
            [
              "Are results guaranteed?",
              "No. Progress varies from person to person. We’ll focus on a plan you can follow and make changes based on your progress.",
            ],
          ]}
        />
      </section>
      <section className="container content-section">
        <SectionHeading
          label="EXPLORE YOUR OPTIONS"
          title="MORE WAYS TO MOVE FORWARD."
        />
        <div className="category-list">
          {services
            .filter((x) => x.slug !== slug)
            .map((x) => (
              <Button key={x.slug} href={`/services/${x.slug}`} secondary>
                {x.title}
              </Button>
            ))}
        </div>
      </section>
      <ConsultationCTA />
    </>
  );
}
