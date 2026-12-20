import { ArrowUpRight } from "lucide-react";
import { site } from "@/config/site";

const platforms = [
  { key: "instagram", label: "Instagram" },
  { key: "facebook", label: "Facebook" },
  { key: "tiktok", label: "TikTok" },
  { key: "youtube", label: "YouTube" },
] as const;

// Tabler Icons, MIT. License: /licenses/tabler-icons.txt
const paths = {
  instagram: [
    "M3 7a4 4 0 0 1 4 -4h10a4 4 0 0 1 4 4v10a4 4 0 0 1 -4 4h-10a4 4 0 0 1 -4 -4l0 -10",
    "M8.5 12a3.5 3.5 0 1 0 7 0a3.5 3.5 0 0 0 -7 0",
    "M17 7v.01",
  ],
  facebook: [
    "M7 10v4h3v7h4v-7h3l1 -4h-4v-2a1 1 0 0 1 1 -1h3v-4h-3a5 5 0 0 0 -5 5v2h-3",
  ],
  tiktok: [
    "M21 7.917v4.034a9.948 9.948 0 0 1 -5 -1.951v4.5a6.5 6.5 0 1 1 -8 -6.326v4.326a2.5 2.5 0 1 0 4 2v-11.5h4.083a6.005 6.005 0 0 0 4.917 4.917",
  ],
  youtube: [
    "M2 8a4 4 0 0 1 4 -4h12a4 4 0 0 1 4 4v8a4 4 0 0 1 -4 4h-12a4 4 0 0 1 -4 -4v-8",
    "M10 9l5 3l-5 3l0 -6",
  ],
};

export function SocialLinks({ compact = false }: { compact?: boolean }) {
  return (
    <nav
      className={`social-links${compact ? "" : " social-links--details"}`}
      aria-label={compact ? "Social media" : "Find me on social media"}
    >
      {platforms.map(({ key, label }) => {
        const url = site.socials[key];
        if (!url) return null;
        const profile = new URL(url).pathname.replace(/^\/|\/$/g, "");
        const handle =
          key === "facebook" || profile.startsWith("@")
            ? profile
            : `@${profile}`;
        return (
          <a
            key={key}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="social-link"
            aria-label={`${label}: ${handle} (opens in a new tab)`}
            title={`${label} · ${handle}`}
          >
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              focusable="false"
            >
              {paths[key].map((path) => (
                <path key={path} d={path} />
              ))}
            </svg>
            {!compact && (
              <>
                <span>
                  <strong>{label}</strong>
                  <small>{handle}</small>
                </span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </>
            )}
          </a>
        );
      })}
    </nav>
  );
}
