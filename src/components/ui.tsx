import Link from "next/link";
import {
  ArrowUpRight,
  Plus,
  Dumbbell,
  Utensils,
  UserRound,
  Laptop,
  Trophy,
  Check,
  ArrowRight,
} from "lucide-react";
import { services, processSteps, faqs, freeConsultation } from "@/config/site";
export function Button({
  children,
  href = "/book-consultation",
  secondary = false,
  className = "",
}: {
  children: React.ReactNode;
  href?: string;
  secondary?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`button ${secondary ? "button-secondary" : ""} ${className}`}
      data-track={
        href === "/book-consultation" ? "consultation_cta_click" : undefined
      }
    >
      {children}
      <ArrowUpRight size={17} />
    </Link>
  );
}
export function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="eyebrow">
      <span />
      {children}
    </p>
  );
}
export function SectionHeading({
  label,
  title,
  description,
}: {
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="section-heading">
      <Eyebrow>{label}</Eyebrow>
      <h2>{title.replace(/\\n/g, "\n")}</h2>
      {description && <p>{description}</p>}
    </div>
  );
}
export function ServiceIcon({
  type,
  size = 27,
}: {
  type: string;
  size?: number;
}) {
  const Icon =
    (
      {
        dumbbell: Dumbbell,
        nutrition: Utensils,
        person: UserRound,
        virtual: Laptop,
        trophy: Trophy,
      } as Record<string, typeof Dumbbell>
    )[type] || Dumbbell;
  return <Icon size={size} strokeWidth={1.4} />;
}
export function ServiceCards() {
  return (
    <div className="services-grid">
      {services.map((s) => (
        <Link
          className="service-card"
          href={`/services/${s.slug}`}
          key={s.slug}
        >
          <div className="card-top">
            <ServiceIcon type={s.icon} />
            <span>{s.number} /</span>
          </div>
          <h3>{s.title}</h3>
          <p>{s.description}</p>
          <ul>
            {s.items.slice(0, 3).map((i) => (
              <li key={i}>
                <Check size={13} />
                {i}
              </li>
            ))}
          </ul>
          <span className="text-link">
            Explore coaching <ArrowUpRight size={16} />
          </span>
        </Link>
      ))}
    </div>
  );
}
export function Process() {
  return (
    <div className="process-grid">
      {processSteps.map(([title, text], i) => (
        <div className="process-step" key={title}>
          <span className="step-number">
            0{i + 1}
            <ArrowRight size={20} />
          </span>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
      ))}
    </div>
  );
}
export function FAQ({
  items = faqs,
}: {
  items?: readonly (readonly string[])[];
}) {
  return (
    <div className="faq-list">
      {items.map(([q, a]) => (
        <details key={q}>
          <summary>
            {q}
            <Plus size={19} />
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}
export function ConsultationCTA({ compact = false }: { compact?: boolean }) {
  return (
    <section className={`consultation-band ${compact ? "compact" : ""}`}>
      <div className="container consultation-inner">
        <div>
          <Eyebrow>KNOW WHAT TO TRAIN. KNOW WHAT TO EAT.</Eyebrow>
          <h2>
            {compact
              ? "STOP GUESSING.\nSTART WITH A PLAN."
              : freeConsultation.headline}
          </h2>
          <p>
            {compact
              ? "You don’t have to figure it out alone. Book your free consultation and get a customised workout and diet plan built around you."
              : freeConsultation.description}
          </p>
          {!compact && (
            <ul className="offer-list">
              {freeConsultation.includes.map((t) => (
                <li key={t}>
                  <Check size={15} />
                  {t}
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="consultation-action">
          <Button>{freeConsultation.cta}</Button>
          <p>{freeConsultation.reassurance}</p>
        </div>
      </div>
    </section>
  );
}
export function Breadcrumbs({
  items,
}: {
  items: { label: string; href?: string }[];
}) {
  return (
    <nav aria-label="Breadcrumb" className="breadcrumbs">
      <Link href="/">Home</Link>
      {items.map((i, n) => (
        <span key={n}>
          /{" "}
          {i.href ? (
            <Link href={i.href}>{i.label}</Link>
          ) : (
            <span aria-current="page">{i.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
export function PageHero({
  eyebrow,
  title,
  description,
  children,
}: {
  eyebrow: string;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <section className="page-hero container">
      <Eyebrow>{eyebrow}</Eyebrow>
      <h1>{title}</h1>
      <p>{description}</p>
      {children}
    </section>
  );
}
