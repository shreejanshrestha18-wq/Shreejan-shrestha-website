import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Post } from "@/types";
export function BlogCards({
  posts,
  featured = false,
}: {
  posts: Post[];
  featured?: boolean;
}) {
  return (
    <div className="blog-grid">
      {posts.map((p, i) => (
        <Link
          href={`/blog/${p.slug}`}
          className={
            "blog-card " + (featured && i === 0 ? "featured-post" : "")
          }
          key={p.slug}
        >
          <div className="blog-image">
            {featured && i === 0 && (
              <span className="featured-label">FEATURED ARTICLE</span>
            )}
            <Image
              src={p.image}
              alt={p.imageAlt || `${p.category} editorial illustration`}
              fill
              sizes="(max-width: 640px) 100vw, 33vw"
            />
          </div>
          <div className="blog-card-meta">
            <span>{p.category}</span>
            <span>{p.readingTime} MIN READ</span>
          </div>
          <h3>{p.title}</h3>
          <p>{p.description}</p>
          <span className="text-link">
            Read the article <ArrowUpRight size={15} />
          </span>
        </Link>
      ))}
    </div>
  );
}
