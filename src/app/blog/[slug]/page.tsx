import { notFound } from "next/navigation";
import Image from "next/image";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getPosts, headingId } from "@/lib/content";
import { metadata as makeMetadata, JsonLd } from "@/lib/seo";
import { site } from "@/config/site";
import {
  PageHero,
  Breadcrumbs,
  ConsultationCTA,
  SectionHeading,
} from "@/components/ui";
import { BlogCards } from "@/components/blog";
import { Share } from "@/components/share";
export const dynamic = "force-dynamic";
export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const p = (await getPosts()).find((p) => p.slug === slug);
  return p
    ? {
        ...makeMetadata(p.title, p.description, `/blog/${slug}`),
        openGraph: {
          type: "article" as const,
          title: p.title,
          description: p.description,
          publishedTime: p.date,
          authors: [site.name],
          images: [p.image],
        },
      }
    : {};
}
export default async function Article({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const posts = await getPosts();
  const p = posts.find((p) => p.slug === slug);
  if (!p) notFound();
  const headings = [...p.content.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: p.title,
          description: p.description,
          datePublished: p.date,
          author: {
            "@type": "Person",
            name: site.name,
            url: site.url + "/about",
          },
          image: site.url + p.image,
          mainEntityOfPage: site.url + "/blog/" + p.slug,
        }}
      />
      <div className="container">
        <Breadcrumbs
          items={[{ label: "Blog", href: "/blog" }, { label: p.title }]}
        />
      </div>
      <PageHero
        eyebrow={p.category.toUpperCase()}
        title={p.title.toUpperCase()}
        description={p.description}
      >
        <div className="article-meta">
          <span>By {site.name}</span>
          <time dateTime={p.date}>
            {new Date(p.date + "T00:00:00Z").toLocaleDateString("en-US", {
              month: "long",
              day: "numeric",
              year: "numeric",
              timeZone: "UTC",
            })}
          </time>
          <span>{p.readingTime} min read</span>
        </div>
      </PageHero>
      <div className="container article-wrap">
        <article className="article">
          <div className="article-cover">
            <Image
              src={p.image}
              fill
              priority
              sizes="(max-width:640px) 100vw,70vw"
              alt={p.imageAlt || `${p.category} editorial artwork`}
            />
          </div>
          {p.imageCaption && (
            <p className="article-image-caption">{p.imageCaption}</p>
          )}
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h2: ({ children }) => (
                <h2 id={headingId(String(children))}>{children}</h2>
              ),
              a: ({ href, children }) => (
                <a
                  href={href}
                  target={href?.startsWith("http") ? "_blank" : undefined}
                  rel={
                    href?.startsWith("http") ? "noopener noreferrer" : undefined
                  }
                >
                  {children}
                </a>
              ),
            }}
          >
            {p.content}
          </ReactMarkdown>
          <Share title={p.title} url={site.url + "/blog/" + p.slug} />
          <p className="form-info">
            Educational content. Individual needs and results vary. Coaching is
            not a substitute for professional medical advice.
          </p>
        </article>
        <aside className="article-toc">
          <h2>IN THIS ARTICLE</h2>
          {headings.map((h) => (
            <a key={h} href={"#" + headingId(h)}>
              {h}
            </a>
          ))}
        </aside>
      </div>
      <ConsultationCTA />
      <section className="section container">
        <SectionHeading label="KEEP LEARNING" title="YOUR NEXT GOOD READ." />
        <BlogCards posts={posts.filter((x) => x.slug !== p.slug).slice(0, 3)} />
      </section>
    </>
  );
}
