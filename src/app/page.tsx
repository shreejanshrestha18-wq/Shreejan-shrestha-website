import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  ArrowDown,
  Flame,
  Dumbbell,
  ScanLine,
  Trophy,
  Target,
  Utensils,
  UserRound,
  ShieldCheck,
  Phone,
  ChartNoAxesCombined,
} from "lucide-react";
import { site, freeConsultation } from "@/config/site";
import {
  Button,
  Eyebrow,
  SectionHeading,
  ServiceCards,
  Process,
  FAQ,
  ConsultationCTA,
} from "@/components/ui";
import { Reveal } from "@/components/enhancements";
import { BlogCards } from "@/components/blog";
import { getPosts } from "@/lib/content";
import { Proof } from "@/components/proof";
export default async function Home() {
  const posts = await getPosts();
  return (
    <>
      <section className="hero">
        <div className="hero-grid container">
          <div className="hero-copy">
            <Eyebrow>PROFESSIONAL BODYBUILDER & FITNESS COACH</Eyebrow>
            <h1>
              BUILD YOUR
              <br />
              BODY.
              <br />
              <span>TRANSFORM</span>
              <br />
              <span>YOUR LIFE.</span>
            </h1>
            <p className="hero-description">
              Not sure what to train or what to eat? Tired of starting over?
              <br />
              Get a clear plan that fits your goals, your schedule and the food
              you enjoy.
            </p>
            <div className="hero-actions">
              <Button>Book a Free Consultation Call</Button>
              <Link href="/services" className="hero-secondary">
                Explore My Coaching Services <ArrowUpRight size={16} />
              </Link>
            </div>
            <div className="hero-promise">
              <ShieldCheck size={15} />
              <span>{freeConsultation.promise}</span>
            </div>
          </div>
          <div className={`hero-art${site.heroImage ? " has-comparison" : ""}`}>
            {site.heroImage ? (
              <Image
                src={site.heroImage}
                alt="Shreejan Shrestha’s personal before-and-after fitness transformation"
                fill
                priority
                sizes="(max-width: 768px) 100vw, 55vw"
                className="hero-photo"
              />
            ) : (
              <>
                <div className="art-topline">
                  <span>THE ONLY WAY IS THROUGH.</span>
                  <span>01 — SS</span>
                </div>
                <div className="art-word" aria-hidden="true">
                  DISCIPLINE
                </div>
                <Image
                  src="/images/barbell.svg"
                  alt="Sculptural black barbell artwork, representing strength and discipline"
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 55vw"
                  className="barbell-art"
                />
                <div className="art-coordinates" aria-hidden="true">
                  <span>COMMIT TO THE PROCESS.</span>
                  <span>STRENGTH IS EARNED.</span>
                </div>
              </>
            )}
            <div className="art-name">
              <span>
                SHREEJAN
                <br />
                SHRESTHA
              </span>
              <span className="art-name-role">
                BODYBUILDER.
                <br />
                COACH. YOUR PARTNER.
              </span>
            </div>
            <div className="hero-art-tag">
              <span className="live-dot" /> BUILT WITH DISCIPLINE
            </div>
          </div>
        </div>
        <div className="hero-bottom container">
          <a href="#goals">
            <ArrowDown size={15} /> DISCOVER YOUR POTENTIAL
          </a>
          <span>
            TRAIN WITH PURPOSE. <b>LIVE WITH CONFIDENCE.</b>
          </span>
          <span>01 / 05</span>
        </div>
      </section>
      <div className="marquee" aria-hidden="true">
        <div>
          {Array.from({ length: 4 }, (_, i) => (
            <span key={i}>
              STRONGER EVERY DAY <i>✳</i> BUILT, NOT GIVEN <i>✳</i> YOUR GOALS.
              OUR MISSION. <i>✳</i>
            </span>
          ))}
        </div>
      </div>
      <section id="goals" className="section container">
        <Reveal>
          <div className="heading-row">
            <SectionHeading
              label="THE GOAL IS PERSONAL"
              title="WHAT IS YOUR\nFITNESS GOAL?"
            />
            <p>
              Working hard but not seeing the progress you want?
              <br />
              Let’s find what’s missing and give you a clear next step.
            </p>
          </div>
          <div className="goal-grid">
            {[
              {
                icon: Flame,
                title: "Lose Weight &\nBurn Fat",
                text: "Tired of diets you cannot stick to? Start with food choices and workouts that fit your day.",
                slug: "diet-plan",
              },
              {
                icon: Dumbbell,
                title: "Gain Weight &\nBuild Muscle",
                text: "Training regularly but unsure how to gain? Get a clear workout plan and know how much to eat.",
                slug: "workout-plan",
              },
              {
                icon: ScanLine,
                title: "Transform\nYour Physique",
                text: "Keep starting and stopping? Bring training, food and weekly support together in one routine.",
                slug: "virtual-training",
              },
              {
                icon: Trophy,
                title: "Natural Bodybuilding\nCompetition Prep",
                text: "Unsure how to get ready for the stage? Plan your training, diet, posing and recovery with a coach.",
                slug: "bodybuilding-prep",
              },
            ].map((g, i) => (
              <Link
                className="goal-card"
                href={`/services/${g.slug}`}
                key={g.slug}
              >
                <div className="card-top">
                  <g.icon size={28} strokeWidth={1.3} />
                  <span>0{i + 1}</span>
                </div>
                <h3>{g.title}</h3>
                <p>{g.text}</p>
                <span className="goal-arrow">
                  <ArrowUpRight size={21} />
                </span>
              </Link>
            ))}
          </div>
        </Reveal>
      </section>
      <section className="section about-preview">
        <div className="container about-grid">
          <div className="about-visual">
            {site.aboutImage ? (
              <Image
                src={site.aboutImage}
                alt="Fitness portrait of Shreejan Shrestha in a gym"
                fill
                sizes="(max-width: 768px) 100vw, 45vw"
                className="about-photo"
              />
            ) : (
              <>
                <span className="visual-label">
                  THE MINDSET BEHIND THE MOVEMENT
                </span>
                <div className="about-manifesto">
                  SHOW UP.
                  <br />
                  PUT IN
                  <br />
                  THE WORK.
                  <br />
                  <em>REPEAT.</em>
                </div>
                <div className="visual-bottom">
                  <span>
                    NO SHORTCUTS.
                    <br />
                    JUST COMMITMENT.
                  </span>
                  <ArrowUpRight size={36} />
                </div>
              </>
            )}
            <div className="about-stamp">
              SS<span>COACHING</span>
            </div>
          </div>
          <Reveal className="about-copy">
            <Eyebrow>MEET YOUR COACH</Eyebrow>
            <h2>
              MORE THAN A COACH.
              <br />
              <span>YOUR TRANSFORMATION</span>
              <br />
              PARTNER.
            </h2>
            <p className="lead-text">
              I’m Shreejan Shrestha, a professional bodybuilder and fitness
              coach.
            </p>
            <p>
              Conflicting advice can make fitness feel harder than it needs to
              be. I’ll help you understand what to train, what to eat and how to
              stay consistent.
            </p>
            <p>
              Your plan starts with your life: the time you have, the food you
              enjoy and the equipment available. We’ll build from there.
            </p>
            <div className="signature">
              Shreejan Shrestha
              <span>PROFESSIONAL BODYBUILDER & FITNESS COACH</span>
            </div>
            <Button href="/about" secondary>
              More About Me
            </Button>
          </Reveal>
        </div>
      </section>
      <section className="section container">
        <Reveal>
          <div className="heading-row">
            <SectionHeading
              label="FIND THE HELP YOU NEED"
              title="COACHING BUILT\nAROUND YOU"
            />
            <Button href="/services" secondary>
              All Coaching Services
            </Button>
          </div>
          <ServiceCards />
        </Reveal>
      </section>
      <section className="section included-section">
        <div className="container">
          <SectionHeading
            label="OPTIONAL ONGOING COACHING"
            title="SUPPORT THAT HELPS\nYOU KEEP GOING."
            description="Your first plan is free. If you want help following it, ongoing coaching adds regular support and adjustments."
          />
          <div className="features-grid">
            {[
              [
                Dumbbell,
                "Customized Workout Plan",
                "Know your exercises, sets and reps before each workout.",
              ],
              [
                Utensils,
                "Personalized Nutrition Plan",
                "Follow meals and portions that suit your goal and preferences.",
              ],
              [
                UserRound,
                "One-on-One Coaching",
                "Ask questions and get advice for your own situation.",
              ],
              [
                ShieldCheck,
                "Personal Accountability",
                "Get help getting back on track when a week gets difficult.",
              ],
              [
                Phone,
                "Weekly Consultation Calls",
                "Talk through what went well and what needs to change.",
              ],
              [
                ChartNoAxesCombined,
                "Weekly Progress Tracking",
                "Review your workouts, habits and measurements, then adjust your plan.",
              ],
            ].map(([Icon, title, text]) => {
              const I = Icon as typeof Target;
              return (
                <div className="feature" key={String(title)}>
                  <I size={25} strokeWidth={1.5} />
                  <h3>{String(title)}</h3>
                  <p>{String(text)}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>
      <section className="section container">
        <SectionHeading
          label="A CLEAR PATH. EVERY STEP OF THE WAY."
          title="YOUR TRANSFORMATION\nSTARTS HERE"
        />
        <Process />
        <div className="center-action">
          <Button>Let’s Build Your Plan</Button>
        </div>
      </section>
      <Proof />
      <ConsultationCTA />
      <section className="section container">
        <div className="heading-row">
          <SectionHeading
            label="SIMPLE ADVICE YOU CAN USE"
            title="THE STRONGER\nYOU JOURNAL"
          />
          <Button href="/blog" secondary>
            View All Articles
          </Button>
        </div>
        <BlogCards posts={posts.slice(0, 3)} />
      </section>
      <section className="section faq-section">
        <div className="container faq-grid">
          <div>
            <SectionHeading
              label="LET’S CLEAR THINGS UP"
              title="GOOD QUESTIONS.\nSTRAIGHT ANSWERS."
            />
            <p>Still have something on your mind?</p>
            <Link href="/contact" className="text-link">
              Let’s talk <ArrowUpRight size={17} />
            </Link>
          </div>
          <FAQ />
        </div>
      </section>
      <ConsultationCTA compact />
    </>
  );
}
