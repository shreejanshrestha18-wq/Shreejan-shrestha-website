import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getAdmin } from "@/lib/auth";
import { serviceClient } from "@/lib/supabase/server";
import {
  postSchema,
  testimonialSchema,
  transformationSchema,
} from "@/lib/validation";
import { validOrigin, noStore } from "@/lib/security";
import { revalidatePath } from "next/cache";
export async function POST(req: NextRequest) {
  if (!validOrigin(req))
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  if (!(await getAdmin()))
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: noStore },
    );
  let raw;
  try {
    const text = await req.text();
    if (text.length > 100000)
      return NextResponse.json(
        { error: "Content is too large." },
        { status: 413 },
      );
    raw = JSON.parse(text);
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const base = z
    .object({
      kind: z.enum(["posts", "testimonials", "transformations"]),
      id: z.string().max(200).optional(),
      data: z.unknown(),
    })
    .safeParse(raw);
  if (!base.success)
    return NextResponse.json(
      { error: "Invalid content type." },
      { status: 422 },
    );
  const { kind, id } = base.data;
  const parsed = (
    kind === "posts"
      ? postSchema
      : kind === "testimonials"
        ? testimonialSchema
        : transformationSchema
  ).safeParse(base.data.data);
  if (!parsed.success)
    return NextResponse.json(
      {
        error: parsed.error.issues
          .map((i) => `${i.path.join(".")}: ${i.message}`)
          .join("; "),
      },
      { status: 422 },
    );
  const db = serviceClient();
  if (kind === "posts") {
    const post = postSchema.parse(parsed.data);
    if (id && id !== post.slug)
      return NextResponse.json(
        {
          error:
            "Keep the existing slug when editing. Create a new entry to use a different URL.",
        },
        { status: 422 },
      );
    const { error } = await db
      .from("posts")
      .upsert(post, { onConflict: "slug" });
    if (error)
      return NextResponse.json(
        { error: "Could not save article." },
        { status: 500 },
      );
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/blog/" + post.slug);
    return NextResponse.json({ id: post.slug }, { headers: noStore });
  }
  const entryId = id || crypto.randomUUID();
  if (!z.uuid().safeParse(entryId).success)
    return NextResponse.json({ error: "Invalid entry ID." }, { status: 422 });
  const data = { ...parsed.data, id: entryId };
  const { error } = await db
    .from("content")
    .upsert(
      { id: entryId, kind, data, published: data.published },
      { onConflict: "id" },
    );
  if (error)
    return NextResponse.json(
      { error: "Could not save content." },
      { status: 500 },
    );
  revalidatePath("/");
  return NextResponse.json({ id: entryId }, { headers: noStore });
}
export async function DELETE(req: NextRequest) {
  if (!validOrigin(req))
    return NextResponse.json({ error: "Invalid origin." }, { status: 403 });
  if (!(await getAdmin()))
    return NextResponse.json(
      { error: "Unauthorized." },
      { status: 401, headers: noStore },
    );
  let raw;
  try {
    raw = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const parsed = z
    .object({
      kind: z.enum(["posts", "testimonials", "transformations"]),
      id: z.string().min(1).max(200),
    })
    .safeParse(raw);
  if (!parsed.success)
    return NextResponse.json(
      { error: "Choose an existing entry." },
      { status: 422 },
    );
  const { kind, id } = parsed.data;
  const db = serviceClient();
  if (kind !== "posts" && !z.uuid().safeParse(id).success)
    return NextResponse.json({ error: "Invalid entry ID." }, { status: 422 });
  const { error } =
    kind === "posts"
      ? await db.from("posts").delete().eq("slug", id)
      : await db.from("content").delete().eq("id", id).eq("kind", kind);
  if (error)
    return NextResponse.json(
      { error: "Could not delete entry." },
      { status: 500 },
    );
  revalidatePath("/");
  revalidatePath("/blog");
  if (kind === "posts") revalidatePath("/blog/" + id);
  return NextResponse.json({ ok: true }, { headers: noStore });
}
