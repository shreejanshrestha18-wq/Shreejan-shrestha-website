"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { leadStatuses } from "@/types";
export function LoginForm({ configured }: { configured: boolean }) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <form
      className="form-panel admin-login"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError("");
        const form = new FormData(e.currentTarget);
        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(Object.fromEntries(form)),
          });
          const data = await res.json();
          if (!res.ok) {
            setError(data.error);
            return;
          }
          router.push("/admin");
          router.refresh();
        } catch {
          setError("Could not connect. Please try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h1>COACH’S CORNER.</h1>
      <p className="form-info mb-6">
        Secure access for authorized coaching administrators.
      </p>
      {!configured && (
        <div className="dev-notice">
          Development mode: connect Supabase and assign your account an admin
          role to enable secure sign-in. There is no public demo access to lead
          data.
        </div>
      )}
      <div className="field">
        <label htmlFor="admin-email">Email address</label>
        <input
          name="email"
          id="admin-email"
          type="email"
          autoComplete="username"
          required
        />
      </div>
      <div className="field">
        <label htmlFor="admin-password">Password</label>
        <input
          name="password"
          id="admin-password"
          type="password"
          autoComplete="current-password"
          minLength={8}
          maxLength={200}
          required
        />
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <button className="button" type="submit" disabled={busy}>
        {busy ? "Signing in…" : "Sign In Securely"}
      </button>
    </form>
  );
}
export function Logout() {
  const router = useRouter();
  return (
    <button
      className="button button-secondary"
      onClick={async () => {
        const r = await fetch("/api/auth/logout", { method: "POST" });
        if (r.ok) {
          router.replace("/admin/login");
          router.refresh();
        }
      }}
    >
      Sign Out
    </button>
  );
}
export function LeadEditor({
  id,
  status,
  notes,
}: {
  id: string;
  status: string;
  notes: string;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const router = useRouter();
  return (
    <form
      className="form-panel"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setMessage("");
        const data = Object.fromEntries(new FormData(e.currentTarget));
        try {
          const res = await fetch(`/api/admin/leads/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data),
          });
          const result = await res.json();
          setMessage(res.ok ? "Lead updated." : result.error);
          if (res.ok) router.refresh();
        } catch {
          setMessage("Could not save. Please try again.");
        } finally {
          setBusy(false);
        }
      }}
    >
      <h2>PRIVATE FOLLOW-UP</h2>
      <div className="field">
        <label htmlFor="status">Lead status</label>
        <select name="status" id="status" defaultValue={status}>
          {leadStatuses.map((s) => (
            <option key={s}>{s}</option>
          ))}
        </select>
      </div>
      <div className="field mt-6">
        <label htmlFor="notes">Private notes</label>
        <textarea
          name="notes"
          id="notes"
          defaultValue={notes}
          maxLength={10000}
        />
      </div>
      <button className="button mt-6" disabled={busy}>
        {busy ? "Saving…" : "Save Changes"}
      </button>
      <p role="status" className="form-info">
        {message}
      </p>
    </form>
  );
}
export function ContentEditor({
  kind,
  items,
}: {
  kind: string;
  items: { id: string; label: string; data: Record<string, unknown> }[];
}) {
  const templates: Record<string, Record<string, unknown>> = {
    posts: {
      slug: "",
      title: "",
      description: "",
      category: "Fitness",
      date: new Date().toISOString().slice(0, 10),
      image: "/images/journal-training.svg",
      content: "",
      published: false,
    },
    testimonials: {
      name: "",
      image: "",
      goal: "",
      experience: "",
      quote: "",
      published: false,
    },
    transformations: {
      name: "",
      before: "",
      after: "",
      goal: "",
      duration: "",
      story: "",
      verification: "",
      published: false,
    },
  };
  const [selected, setSelected] = useState("new");
  const [draft, setDraft] = useState(templates[kind]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [deletePending, setDeletePending] = useState(false);
  const router = useRouter();
  const labels: Record<string, string> = {
    slug: "Article URL slug",
    title: "Article title",
    description: "Short description",
    category: "Category",
    date: "Publication date",
    image: "Photo or featured image path",
    content: "Article body (Markdown)",
    name: "Client name",
    goal: "Fitness goal",
    experience: "Coaching experience",
    quote: "Client testimonial",
    before: "Before photograph path",
    after: "After photograph path",
    duration: "Transformation duration",
    story: "Client story",
    verification: "Verified progress information",
  };
  async function save(remove = false) {
    setBusy(true);
    setMessage("");
    try {
      const res = await fetch("/api/admin/content", {
        method: remove ? "DELETE" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          kind,
          id: selected === "new" ? undefined : selected,
          data: draft,
        }),
      });
      const result = await res.json();
      if (!res.ok) {
        setMessage(result.error);
        return;
      }
      setMessage(remove ? "Entry deleted." : "Entry saved.");
      if (remove) {
        setSelected("new");
        setDraft(templates[kind]);
        setDeletePending(false);
      } else if (result.id) setSelected(result.id);
      router.refresh();
    } catch {
      setMessage("Could not save. Please try again.");
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="content-editor">
      <p>
        {kind === "posts"
          ? "Write new articles, save drafts and publish when ready. The article body supports Markdown headings, lists and links. Starter articles also live in content/blog; use the same slug to create an editable override."
          : "Publish only genuine client content with the client’s permission. Keep unpublished entries as drafts until the details and photographs have been verified."}{" "}
        Photo paths refer to files added to public/images, for example
        /images/client.webp.
      </p>
      <div className="field mb-6">
        <label htmlFor="entry">Choose entry</label>
        <select
          id="entry"
          value={selected}
          onChange={(e) => {
            setSelected(e.target.value);
            setMessage("");
            setDeletePending(false);
            setDraft(
              items.find((x) => x.id === e.target.value)?.data ||
                templates[kind],
            );
          }}
        >
          <option value="new">Create new entry</option>
          {items.map((x) => (
            <option value={x.id} key={x.id}>
              {x.label}
            </option>
          ))}
        </select>
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void save();
        }}
      >
        <div className="form-grid">
          {Object.keys(templates[kind])
            .filter((key) => key !== "published")
            .map((key) => {
              const large = [
                "content",
                "quote",
                "story",
                "verification",
                "description",
              ].includes(key);
              const change = (value: string) =>
                setDraft((d) => ({ ...d, [key]: value }));
              return (
                <div
                  className={"field " + (large ? "field-full" : "")}
                  key={key}
                >
                  <label htmlFor={"edit-" + key}>{labels[key]}</label>
                  {key === "category" ? (
                    <select
                      id={"edit-" + key}
                      value={String(draft[key] || "")}
                      onChange={(e) => change(e.target.value)}
                    >
                      {[
                        "Fitness",
                        "Workout & Training",
                        "Nutrition",
                        "Weight Loss",
                        "Muscle Building",
                        "Natural Bodybuilding",
                        "Mindset & Discipline",
                        "Supplements",
                      ].map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  ) : large ? (
                    <textarea
                      id={"edit-" + key}
                      value={String(draft[key] || "")}
                      onChange={(e) => change(e.target.value)}
                      style={{ minHeight: key === "content" ? 400 : 110 }}
                      required
                    />
                  ) : (
                    <input
                      id={"edit-" + key}
                      type={key === "date" ? "date" : "text"}
                      value={String(draft[key] || "")}
                      onChange={(e) => change(e.target.value)}
                      readOnly={key === "slug" && selected !== "new"}
                      required
                    />
                  )}
                </div>
              );
            })}
        </div>
        <label className="checkbox-label mt-6">
          <input
            type="checkbox"
            checked={draft.published === true}
            onChange={(e) =>
              setDraft((d) => ({ ...d, published: e.target.checked }))
            }
          />
          Publish this entry on the public website
        </label>
        <div className="form-actions">
          <button className="button" type="submit" disabled={busy}>
            {busy ? "Saving…" : "Save Entry"}
          </button>
          {selected !== "new" && (
            <button
              className="button button-secondary"
              type="button"
              disabled={busy}
              onClick={() => setDeletePending(true)}
            >
              Delete Entry
            </button>
          )}
        </div>
        {deletePending && (
          <div className="subtle-panel mt-6">
            <p>
              Delete this entry permanently? Deleting a database override
              restores the local starter article, if one has the same slug.
            </p>
            <div className="flex flex-wrap gap-3 mt-4">
              <button
                className="button"
                type="button"
                disabled={busy}
                onClick={() => void save(true)}
              >
                Delete Permanently
              </button>
              <button
                className="button button-secondary"
                type="button"
                onClick={() => setDeletePending(false)}
              >
                Keep Entry
              </button>
            </div>
          </div>
        )}
        <p role="status" className="form-info">
          {message}
        </p>
      </form>
    </div>
  );
}
