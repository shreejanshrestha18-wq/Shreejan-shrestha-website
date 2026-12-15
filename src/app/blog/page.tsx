import { getPosts } from "@/lib/content";
import { BlogExplorer } from "@/components/blog-explorer";
import { PageHero, Breadcrumbs, ConsultationCTA } from "@/components/ui";
import { metadata as makeMetadata } from "@/lib/seo";
export const dynamic = "force-dynamic";
export const metadata = makeMetadata(
  "The Stronger You Journal — Fitness, Nutrition & Mindset",
  "Practical guides to training, nutrition, fat loss, muscle building and natural bodybuilding. Learn how to build sustainable habits.",
  "/blog",
);
export default async function Blog() {
  const posts = await getPosts();
  return (
    <>
      <div className="container">
        <Breadcrumbs items={[{ label: "Blog" }]} />
      </div>
      <PageHero
        eyebrow="LEARN. APPLY. GROW."
        title={"THE STRONGER\nYOU JOURNAL."}
        description="Straightforward guidance for a stronger body and a more confident mindset. No shortcuts. Just knowledge you can put to work."
      />
      <section className="container content-section blog-listing">
        <BlogExplorer posts={posts} />
      </section>
      <ConsultationCTA compact />
    </>
  );
}
