import { requireAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/supabase/server";
import { AdminNav } from "@/components/admin-nav";
import { ContentEditor } from "@/components/admin-controls";
export default async function Content({
  searchParams,
}: {
  searchParams: Promise<{ kind?: string }>;
}) {
  await requireAdmin();
  const q = await searchParams;
  const kind = ["posts", "testimonials", "transformations"].includes(
    q.kind || "",
  )
    ? q.kind!
    : "posts";
  const db = serviceClient();
  const { data, error } =
    kind === "posts"
      ? await db.from("posts").select("*").order("date", { ascending: false })
      : await db
          .from("content")
          .select("*")
          .eq("kind", kind)
          .order("created_at", { ascending: false });
  const items = (data || []).map((row) => ({
    id: kind === "posts" ? row.slug : row.id,
    label: kind === "posts" ? row.title : row.data.name,
    data:
      kind === "posts"
        ? {
            slug: row.slug,
            title: row.title,
            description: row.description,
            category: row.category,
            date: row.date,
            image: row.image,
            content: row.content,
            published: row.published,
          }
        : row.data,
  }));
  return (
    <div className="container admin-wrap">
      <AdminNav active={kind} />
      {error ? (
        <p className="form-error">
          Could not load content. Check the database connection and migrations.
        </p>
      ) : (
        <ContentEditor key={kind} kind={kind} items={items} />
      )}
    </div>
  );
}
