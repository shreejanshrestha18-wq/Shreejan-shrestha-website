import { Mail, Phone, MapPin, ArrowUpRight } from "lucide-react";
import { PageHero, Button, Breadcrumbs } from "@/components/ui";
import { LeadForm } from "@/components/forms";
import { site } from "@/config/site";
import { isConfigured } from "@/lib/supabase/server";
import { isEmailConfigured } from "@/lib/email";
import { metadata as makeMetadata } from "@/lib/seo";
export const dynamic = "force-dynamic";
export const metadata = makeMetadata(
  "Contact — Let’s Talk About Your Goals",
  "Contact Shreejan Shrestha for personalized fitness coaching, online transformation support and natural bodybuilding preparation.",
  "/contact",
);
export default function Contact() {
  return (
    <>
      <div className="container">
        <Breadcrumbs items={[{ label: "Contact" }]} />
      </div>
      <PageHero
        eyebrow="EVERY TRANSFORMATION STARTS WITH A CONVERSATION"
        title={"YOUR GOALS.\nLET’S TALK."}
        description="Not sure which service is right for you? Tell me your goal and what you need help with. We’ll find a practical place to start."
      />
      <section className="container content-section contact-grid">
        <div className="contact-info">
          <h2>A REAL COACH.\nA REAL CONVERSATION.</h2>
          <p>
            Ask about workout plans, diet plans, personal training, virtual
            classes or natural bodybuilding prep. I’ll help you understand your
            options.
          </p>
          {site.email && (
            <a href={`mailto:${site.email}`}>
              <Mail size={18} />
              {site.email}
            </a>
          )}
          {site.phone && (
            <a href={`tel:${site.phone}`}>
              <Phone size={18} />
              {site.phone}
            </a>
          )}
          {site.whatsapp && (
            <a
              href={`https://wa.me/${site.whatsapp.replace(/\D/g, "")}`}
              data-track="whatsapp_click"
            >
              WhatsApp <ArrowUpRight size={15} />
            </a>
          )}
          {site.location && (
            <p>
              <MapPin size={16} />
              {site.location}
            </p>
          )}
          {Object.entries(site.socials)
            .filter(([, u]) => u)
            .map(([n, u]) => (
              <a href={u} target="_blank" rel="noopener noreferrer" key={n}>
                {n}
                <ArrowUpRight size={13} />
              </a>
            ))}
          <div>
            <h3>READY TO MAKE A PLAN?</h3>
            <p className="form-info">
              Book a free call and get a customised workout and diet plan. We’ll
              work around your goal, your schedule and the food you enjoy.
            </p>
            <Button>Book a Free Consultation Call</Button>
          </div>
        </div>
        <LeadForm
          kind="contact"
          configured={isConfigured() || isEmailConfigured()}
        />
      </section>
    </>
  );
}
