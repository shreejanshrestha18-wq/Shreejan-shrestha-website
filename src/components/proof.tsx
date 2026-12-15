import Image from "next/image";
import { getProof } from "@/lib/content";
import { SectionHeading } from "./ui";
import { TransformationGallery } from "./transformation-gallery";
export async function Proof() {
  const { testimonials, transformations } = await getProof();
  if (!testimonials.length && !transformations.length) return null;
  return (
    <>
      {transformations.length > 0 && (
        <section
          className="section container"
          id="transformations"
          aria-label="Client transformations"
        >
          <SectionHeading
            label="CLIENT TRANSFORMATIONS"
            title="EVERY JOURNEY\nSTARTS SOMEWHERE."
            description="A look at the before-and-after comparisons shared by Shreejan. Find your own starting point with a free customised workout and diet plan."
          />
          <TransformationGallery entries={transformations} />
          <p className="form-info">
            Individual results vary. Dates and weights are the labels supplied
            with the original photos, not a promise of what someone else will
            achieve.
          </p>
        </section>
      )}
      {testimonials.length > 0 && (
        <section className="section container">
          <SectionHeading
            label="IN THEIR OWN WORDS"
            title="REAL PEOPLE. REAL JOURNEYS."
          />
          <div className="proof-grid">
            {testimonials.map((t) => (
              <article key={t.id} className="proof-card">
                <div style={{ position: "relative", height: 75, width: 75 }}>
                  <Image src={t.image} alt={t.name} fill sizes="75px" />
                </div>
                <h3>{t.name}</h3>
                <span>
                  {t.goal} · {t.experience}
                </span>
                <p>“{t.quote}”</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
