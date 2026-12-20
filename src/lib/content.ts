import "server-only";
import fs from "node:fs/promises";
import path from "node:path";
import matter from "gray-matter";
import { cache } from "react";
import type { Post, Testimonial, Transformation } from "@/types";
import { site } from "@/config/site";
import { serviceClient, isConfigured } from "@/lib/supabase/server";
export const getPosts = cache(async (): Promise<Post[]> => {
  const dir = path.join(process.cwd(), "content/blog");
  const files = await fs.readdir(dir);
  const local = await Promise.all(
    files
      .filter((f) => f.endsWith(".md"))
      .map(async (file) => {
        const { data, content } = matter(
          await fs.readFile(path.join(dir, file), "utf8"),
        );
        return {
          slug: file.replace(/\.md$/, ""),
          title: String(data.title),
          description: String(data.description),
          category: String(data.category),
          date: String(data.date),
          image: String(data.image || "/images/journal-training.svg"),
          imageAlt: data.imageAlt ? String(data.imageAlt) : undefined,
          imageCaption: data.imageCaption ? String(data.imageCaption) : undefined,
          published: data.published !== false,
          content,
          readingTime: Math.max(
            1,
            Math.ceil(content.split(/\s+/).length / 200),
          ),
        } as Post;
      }),
  );
  if (isConfigured()) {
    const { data, error } = await serviceClient()
      .from("posts")
      .select("slug,title,description,category,date,image,content,published");
    if (!error && data) {
      for (const p of data) {
        const post = {
          ...p,
          readingTime: Math.max(
            1,
            Math.ceil(p.content.split(/\s+/).length / 200),
          ),
        } as Post;
        const index = local.findIndex((l) => l.slug === p.slug);
        if (index >= 0) local[index] = post;
        else local.push(post);
      }
    }
  }
  return local
    .filter((p) => p.published)
    .sort((a, b) => b.date.localeCompare(a.date));
});
export const getProof = cache(async () => {
  let testimonials = site.testimonials;
  let transformations = site.transformations;
  if (isConfigured()) {
    const [t, r] = await Promise.all([
      serviceClient()
        .from("content")
        .select("data")
        .eq("kind", "testimonials")
        .eq("published", true),
      serviceClient()
        .from("content")
        .select("data")
        .eq("kind", "transformations")
        .eq("published", true),
    ]);
    if (t.data)
      testimonials = [
        ...testimonials,
        ...t.data.map((x) => x.data as Testimonial),
      ];
    if (r.data)
      transformations = [
        ...transformations,
        ...r.data.map((x) => x.data as Transformation),
      ];
  }
  return {
    testimonials: testimonials.filter((t) => t.published),
    transformations: transformations.filter((t) => t.published),
  };
});
export function headingId(text: string) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
