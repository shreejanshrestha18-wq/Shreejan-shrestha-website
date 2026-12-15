import Image from "next/image";
import { Check } from "lucide-react";
import { site } from "@/config/site";
import { metadata as makeMetadata } from "@/lib/seo";
import {
  PageHero,
  ConsultationCTA,
  Breadcrumbs,
  SectionHeading,
} from "@/components/ui";
export const metadata = makeMetadata(
  "About Me — A Coach in Your Corner",
  "Meet Shreejan Shrestha: professional bodybuilder and personal fitness coach focused on sustainable, natural transformation.",
  "/about",
);
export default function About() {
  return (
    <>
      <div className="container">
        <Breadcrumbs items={[{ label: "About Me" }]} />
      </div>
      <PageHero
        eyebrow="THE PERSON BEHIND THE PLAN"
        title={"A COACH WHO HELPS\nYOU KNOW WHAT TO DO."}
        description={site.bio}
      />
      <section className="container content-section text-grid">
        <div className="about-visual">
          {site.aboutImage ? (
            <Image
              src={site.aboutImage}
              fill
              sizes="(max-width: 768px) 100vw, 50vw"
              alt="Fitness portrait of Shreejan Shrestha in a gym"
              className="about-photo"
            />
          ) : (
            <>
              <span className="visual-label">
                A STRONGER BODY. A STRONGER MIND.
              </span>
              <div className="about-manifesto">
                DISCIPLINE.
                <br />
                CONSISTENCY.
                <br />
                <em>PURPOSE.</em>
              </div>
              <div className="visual-bottom">THE FOUNDATIONS NEVER CHANGE.</div>
            </>
          )}
        </div>
        <div>
          <h2>LET’S TAKE THE GUESSWORK OUT.</h2>
          <p>
            It’s frustrating to put in effort without knowing whether you’re on
            the right track. My job is to give you a clear plan and help you
            understand the choices behind it.
          </p>
          <p>
            I coach people who want to lose fat, gain weight, build muscle or
            prepare for natural bodybuilding. Your plan starts with your current
            level, the time you have and the support you need.
          </p>
          <h2>FITNESS IS A MINDSET.</h2>
          <p>
            Consistency is easier when you know what to do. We’ll focus on
            planned training, practical food choices and recovery, with habits
            you can keep following when life gets busy.
          </p>
        </div>
      </section>
      <section className="section included-section">
        <div className="container">
          <SectionHeading
            label="HOW I COACH"
            title="A PLAN FOR YOUR BODY.\nRESPECT FOR YOUR LIFE."
          />
          <div className="text-grid">
            <div>
              <h3>My approach</h3>
              <p className="form-info">
                We’ll talk about what you’ve tried, what gets in the way and
                what you want to achieve. Start with a free workout and diet
                plan. If you choose ongoing coaching, weekly check-ins help us
                keep it useful.
              </p>
              <h3 style={{ marginTop: 30 }}>My mission & vision</h3>
              <p className="form-info">
                I want you to feel confident about training and food, with the
                knowledge to make good choices for yourself over time.
              </p>
            </div>
            <div className="subtle-panel">
              <h3>Why work with me?</h3>
              <ul className="check-list">
                {[
                  "Coaching that starts with your goals",
                  "Training and food choices tailored to your life",
                  "Direct support and honest feedback",
                  "Weekly check-ins with ongoing coaching",
                  "A responsible, drug-free approach to bodybuilding",
                ].map((t) => (
                  <li key={t}>
                    <Check size={16} />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>
      {(site.achievements.length > 0 || site.certifications.length > 0) && (
        <section className="section container">
          <SectionHeading
            label="PROFESSIONAL BACKGROUND"
            title="ACHIEVEMENTS & CERTIFICATIONS"
          />
          {[...site.achievements, ...site.certifications].map((x) => (
            <p key={x}>{x}</p>
          ))}
        </section>
      )}
      {site.gallery.length > 0 && (
        <section className="section container">
          <SectionHeading
            label="THE WORK BEHIND THE WORDS"
            title="IN MY ELEMENT."
          />
          <div className="gallery-grid">
            {site.gallery.map((i) => (
              <div className="gallery-image" key={i.src}>
                <Image
                  src={i.src}
                  alt={i.alt}
                  fill
                  sizes="(max-width:640px) 100vw,33vw"
                />
              </div>
            ))}
          </div>
        </section>
      )}
      <ConsultationCTA />
    </>
  );
}
