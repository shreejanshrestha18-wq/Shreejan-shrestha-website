import Link from "next/link";
import { Logout } from "./admin-controls";
export function AdminNav({ active = "leads" }: { active?: string }) {
  return (
    <>
      <div className="admin-title">
        <h1>YOUR COACHING DASHBOARD.</h1>
        <Logout />
      </div>
      <nav className="admin-tabs" aria-label="Admin sections">
        {[
          ["Leads", "/admin", "leads"],
          ["Blog Posts", "/admin/content?kind=posts", "posts"],
          ["Testimonials", "/admin/content?kind=testimonials", "testimonials"],
          [
            "Transformations",
            "/admin/content?kind=transformations",
            "transformations",
          ],
        ].map(([title, href, id]) => (
          <Link
            key={id}
            href={href}
            aria-current={active === id ? "page" : undefined}
          >
            {title}
          </Link>
        ))}
      </nav>
    </>
  );
}
