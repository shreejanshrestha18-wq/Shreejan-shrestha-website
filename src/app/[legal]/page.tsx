import { notFound } from "next/navigation";
import Link from "next/link";
import { PageHero, Breadcrumbs } from "@/components/ui";
import { metadata as makeMetadata } from "@/lib/seo";
import { site } from "@/config/site";
const documents: Record<
  string,
  { title: string; intro: string; sections: [string, string][] }
> = {
  privacy: {
    title: "Privacy Policy",
    intro:
      "How information is used when you contact Shreejan Shrestha or request coaching.",
    sections: [
      [
        "Information collected",
        "Contact requests include your name, email, phone, subject and message. Consultation requests also include age, country, height, weight, experience, activity, equipment, goals, preferred call arrangements and consent. Please do not send medical records or sensitive health information. Consultations are available to adults aged 18 and over.",
      ],
      [
        "How information is used",
        "Information is used to respond to your request, understand your coaching goals and coordinate a consultation. Submission does not enroll you in marketing. Private coaching notes may be added to help manage follow-up.",
      ],
      [
        "Storage and service providers",
        "Contact and consultation answers are forwarded to the coach’s inbox through FormSubmit when inbox forwarding is enabled. This includes the contact details and form answers you submit. If the Supabase dashboard and Resend are connected instead, requests are stored in Supabase and email notifications are delivered through the selected email provider. These providers may process data in their selected hosting regions. A configured calendar provider has its own privacy terms. Only authorized administrators can access the lead dashboard.",
      ],
      [
        "Retention and your choices",
        "The owner must set and publish a specific retention period before launch. You may request access, correction or deletion of your information using the contact page. Requests will be reviewed under applicable requirements.",
      ],
      [
        "Cookies and analytics",
        "Essential authentication cookies are used for admin sign-in. Optional Google Analytics and Meta Pixel load only when configured and after you choose Allow analytics. Your choice is stored locally. You may change your choice using the control below.",
      ],
      [
        "Contact and transfers",
        "Use the contact page for privacy questions. Before publication, the owner must add a direct privacy contact, legal business identity, retention schedule, hosting regions, any international transfer terms and applicable local rights.",
      ],
    ],
  },
  terms: {
    title: "Terms & Conditions",
    intro: "The terms for using this website and requesting fitness coaching.",
    sections: [
      [
        "Website use",
        "This website provides information about coaching and general fitness education. Use it lawfully and do not submit information about another person without permission. Consultation requests are intended for adults aged 18 and over.",
      ],
      [
        "Consultations and availability",
        "The first consultation is free and creates no obligation to purchase. Requested dates and times are preferences. An appointment is confirmed only after direct agreement or confirmation by a configured booking provider.",
      ],
      [
        "Coaching arrangements",
        "Paid coaching scope, fees, duration, cancellation, refunds, scheduling and communication expectations must be agreed separately before enrollment. No prices or guaranteed results are implied by this website.",
      ],
      [
        "Individual responsibility",
        "Follow exercise guidance appropriate to your ability and circumstances. Stop if a movement causes pain or concerning symptoms and seek qualified advice. Individual results depend on many factors and cannot be guaranteed.",
      ],
      [
        "Content and intellectual property",
        "Website writing, branding and coaching materials belong to their respective rights holders. Do not republish coaching materials or client photographs without permission.",
      ],
      [
        "Customizable business terms",
        "Before launch, the owner must add legal identity, jurisdiction, dispute resolution terms, payment and refund policies, cancellation procedures and any mandatory consumer protections. Nothing here is intended to remove rights provided by applicable law.",
      ],
    ],
  },
  disclaimer: {
    title: "Fitness Disclaimer",
    intro:
      "A responsible approach to training, nutrition and individual progress.",
    sections: [
      [
        "Education and coaching",
        "Website articles and coaching information are educational. They are not a medical diagnosis, treatment plan or substitute for professional medical advice. Nutrition coaching does not replace medical nutrition therapy.",
      ],
      [
        "Exercise readiness",
        "Consider your individual circumstances before changing training or nutrition. If you have symptoms, an injury, a medical condition, or concerns about exercise readiness, consult an appropriately qualified healthcare professional.",
      ],
      [
        "Individual outcomes",
        "Results and timelines vary. No amount of weight loss, muscle gain, competition placing or physical transformation is guaranteed. Genuine client stories, when provided with permission, describe individual experiences.",
      ],
      [
        "Natural bodybuilding",
        "This coaching approach promotes drug-free bodybuilding, responsible preparation and athlete well-being. Competition preparation has demands and trade-offs that should be discussed before committing to an event.",
      ],
      [
        "Owner review required",
        "This content is a customizable starting point. Before publication, the owner must confirm that it accurately describes service scope, qualifications, referral procedures and applicable requirements.",
      ],
    ],
  },
};
export function generateStaticParams() {
  return Object.keys(documents).map((legal) => ({ legal }));
}
export async function generateMetadata({
  params,
}: {
  params: Promise<{ legal: string }>;
}) {
  const { legal } = await params;
  const d = documents[legal];
  return d ? makeMetadata(d.title, d.intro, "/" + legal) : {};
}
export default async function Legal({
  params,
}: {
  params: Promise<{ legal: string }>;
}) {
  const { legal } = await params;
  const d = documents[legal];
  if (!d) notFound();
  return (
    <>
      <div className="container">
        <Breadcrumbs items={[{ label: d.title }]} />
      </div>
      <PageHero
        eyebrow="TRANSPARENCY & TRUST"
        title={d.title.toUpperCase()}
        description={d.intro}
      />
      <article className="container legal">
        <div className="dev-notice">
          <strong>
            Customizable legal content — owner review required before launch.
          </strong>
          <br />
          This template must be completed for the business, actual data handling
          and applicable requirements. Last updated: December 11, 2026.
        </div>
        {d.sections.map(([heading, text]) => (
          <section key={heading}>
            <h2>{heading}</h2>
            <p>{text}</p>
          </section>
        ))}
        {legal === "privacy" && <PrivacyControl />}
        <p>
          Questions? <Link href="/contact">Contact {site.name}</Link>.
        </p>
      </article>
    </>
  );
}
import { PrivacyControl } from "@/components/privacy-control";
