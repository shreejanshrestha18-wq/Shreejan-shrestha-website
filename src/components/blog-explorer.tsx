"use client";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import { BlogCards } from "./blog";
import { categories } from "@/config/site";
import type { Post } from "@/types";
export function BlogExplorer({ posts }: { posts: Post[] }) {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Articles");
  const filtered = useMemo(
    () =>
      posts.filter(
        (p) =>
          (category === "All Articles" || p.category === category) &&
          `${p.title} ${p.description} ${p.content}`
            .toLowerCase()
            .includes(search.toLowerCase()),
      ),
    [posts, category, search],
  );
  return (
    <>
      <div className="blog-controls">
        <div className="search-field">
          <label className="sr-only" htmlFor="blog-search">
            Search articles
          </label>
          <Search size={17} />
          <input
            id="blog-search"
            type="search"
            placeholder="Find your next step forward…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="category-list" aria-label="Filter articles by category">
          {["All Articles", ...categories].map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
      </div>
      <p className="blog-results-count" aria-live="polite">
        {filtered.length} {filtered.length === 1 ? "article" : "articles"} to
        help you train smarter.
      </p>
      {filtered.length ? (
        <BlogCards
          posts={filtered}
          featured={category === "All Articles" && !search}
        />
      ) : (
        <div className="empty-state">
          <h2>NO ARTICLES FOUND.</h2>
          <p>Try a different search or choose another category.</p>
        </div>
      )}
    </>
  );
}
