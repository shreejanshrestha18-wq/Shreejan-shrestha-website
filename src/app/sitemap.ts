import type { MetadataRoute } from "next";
import { site, services } from "@/config/site";
import { getPosts } from "@/lib/content";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = await getPosts();
  return [
    ...[
      "",
      "/about",
      "/services",
      "/blog",
      "/contact",
      "/book-consultation",
      "/privacy",
      "/terms",
      "/disclaimer",
    ].map((path) => ({
      url: site.url + path,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.7,
    })),
    ...services.map((s) => ({
      url: `${site.url}/services/${s.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...posts.map((p) => ({
      url: `${site.url}/blog/${p.slug}`,
      lastModified: new Date(p.date),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
  ];
}
