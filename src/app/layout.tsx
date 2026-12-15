import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import { Navigation } from "@/components/navigation";
import { Footer } from "@/components/footer";
import { Enhancements, Analytics } from "@/components/enhancements";
import { site } from "@/config/site";
import { JsonLd } from "@/lib/seo";
import "./globals.css";
import localFont from "next/font/local";
const inter = localFont({
  src: "../../public/fonts/inter-variable.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
  preload: true,
});
const oswald = localFont({
  src: "../../public/fonts/oswald-variable.woff2",
  variable: "--font-oswald",
  weight: "200 700",
  display: "swap",
  preload: true,
});
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "Shreejan Shrestha | Online Fitness & Natural Bodybuilding Coach",
    template: "%s | Shreejan Shrestha",
  },
  description: site.description,
  alternates: { canonical: "/" },
  openGraph: {
    title: site.name,
    description: site.description,
    type: "website",
    locale: "en_US",
    images: ["/opengraph-image"],
  },
  twitter: { card: "summary_large_image" },
  verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#080808" };
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={inter.variable + " " + oswald.variable}>
      <body
        style={
          {
            "--bg": site.colors.background,
            "--surface": site.colors.surface,
            "--accent": site.colors.accent,
            "--text": site.colors.text,
            "--muted": site.colors.muted,
          } as CSSProperties
        }
      >
        <a href="#main-content" className="skip-link">
          Skip to content
        </a>
        <Navigation />
        <main id="main-content">{children}</main>
        <Footer />
        <Enhancements />
        <Analytics />
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "Person",
            name: site.name,
            jobTitle: site.title,
            url: site.url,
            description: site.description,
            sameAs: Object.values(site.socials).filter(Boolean),
          }}
        />
      </body>
    </html>
  );
}
