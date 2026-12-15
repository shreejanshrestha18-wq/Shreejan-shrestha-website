"use client";
import { useEffect, useState, useSyncExternalStore } from "react";
import { ArrowUp, ArrowUpRight, MessageCircle } from "lucide-react";
import Link from "next/link";
import { LazyMotion, domAnimation, m, useReducedMotion } from "framer-motion";
import Script from "next/script";
import { site } from "@/config/site";
export function Reveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <LazyMotion features={domAnimation}>
      <m.div
        className={className}
        initial={{ opacity: 1, y: reduced ? 0 : 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.5 }}
      >
        {children}
      </m.div>
    </LazyMotion>
  );
}
export function track(event: string, params: Record<string, string> = {}) {
  if (localStorage.getItem("analytics-consent") !== "accepted") return;
  const win = window as unknown as {
    gtag?: (...args: unknown[]) => void;
    fbq?: (...args: unknown[]) => void;
  };
  win.gtag?.("event", event, params);
  win.fbq?.("trackCustom", event, params);
}
export function Enhancements() {
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const scroll = () => setVisible(window.scrollY > 700);
    window.addEventListener("scroll", scroll, { passive: true });
    const click = (e: MouseEvent) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>("[data-track]");
      if (el?.dataset.track) track(el.dataset.track);
    };
    document.addEventListener("click", click);
    return () => {
      window.removeEventListener("scroll", scroll);
      document.removeEventListener("click", click);
    };
  }, []);
  return (
    <>
      <Link
        href="/book-consultation"
        className="mobile-sticky-cta"
        data-track="consultation_cta_click"
      >
        Book a Free Consultation Call <ArrowUpRight size={17} />
      </Link>
      {site.whatsapp && (
        <a
          aria-label="Chat on WhatsApp"
          className="whatsapp-button"
          data-track="whatsapp_click"
          href={`https://wa.me/${site.whatsapp.replace(/\D/g, "")}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <MessageCircle />
        </a>
      )}
      {visible && (
        <button
          className="back-to-top"
          aria-label="Back to top"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
            })
          }
        >
          <ArrowUp size={19} />
        </button>
      )}
    </>
  );
}
const subscribeConsent = (callback: () => void) => {
  window.addEventListener("analytics-consent-change", callback);
  return () => window.removeEventListener("analytics-consent-change", callback);
};
const consentSnapshot = () =>
  localStorage.getItem("analytics-consent") || "unset";
export function Analytics() {
  const consent = useSyncExternalStore(
    subscribeConsent,
    consentSnapshot,
    () => null,
  );
  const ga = process.env.NEXT_PUBLIC_GA_ID;
  const pixel = process.env.NEXT_PUBLIC_META_PIXEL_ID;
  if (!ga && !pixel) return null;
  return (
    <>
      {consent === "unset" && (
        <div
          className="consent-banner"
          role="region"
          aria-label="Analytics preferences"
        >
          <p>
            Allow optional analytics to help improve this website?{" "}
            <Link href="/privacy">Privacy details</Link>
          </p>
          {["accepted", "declined"].map((v) => (
            <button
              key={v}
              onClick={() => {
                localStorage.setItem("analytics-consent", v);
                window.dispatchEvent(new Event("analytics-consent-change"));
              }}
            >
              {v === "accepted" ? "Allow analytics" : "Decline"}
            </button>
          ))}
        </div>
      )}
      {consent === "accepted" && (
        <>
          {ga && (
            <>
              <Script
                src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(ga)}`}
                strategy="afterInteractive"
              />
              <Script
                id="ga-init"
                strategy="afterInteractive"
              >{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config',${JSON.stringify(ga)});`}</Script>
            </>
          )}
          {pixel && /^\d+$/.test(pixel) && (
            <Script
              id="meta-pixel"
              strategy="afterInteractive"
            >{`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixel}');fbq('track','PageView');`}</Script>
          )}
        </>
      )}
    </>
  );
}
export function ServiceVisit({ slug }: { slug: string }) {
  useEffect(() => track("service_page_visit", { service: slug }), [slug]);
  return null;
}
