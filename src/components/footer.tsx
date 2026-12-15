import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { site, services } from "@/config/site";
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link href="/" className="footer-logo">
              SHREEJAN<span>SHRESTHA.</span>
            </Link>
            <p>
              Build a stronger body.
              <br />
              Build a stronger you.
            </p>
            <span className="footer-tag">
              PERSONALIZED COACHING. REAL ACCOUNTABILITY.
            </span>
          </div>
          <div>
            <h3>EXPLORE</h3>
            {[
              ["Home", "/"],
              ["About Me", "/about"],
              ["Coaching Services", "/services"],
              ["The Journal", "/blog"],
              ["Contact", "/contact"],
            ].map(([n, h]) => (
              <Link href={h} key={h}>
                {n}
              </Link>
            ))}
          </div>
          <div>
            <h3>COACHING</h3>
            {services.map((s) => (
              <Link key={s.slug} href={`/services/${s.slug}`}>
                {s.title}
              </Link>
            ))}
          </div>
          <div>
            <h3>LET’S CONNECT</h3>
            {site.email && <a href={`mailto:${site.email}`}>{site.email}</a>}
            {site.phone && <a href={`tel:${site.phone}`}>{site.phone}</a>}
            {site.location && <p>{site.location}</p>}
            {Object.entries(site.socials)
              .filter(([, url]) => url)
              .map(([n, url]) => (
                <a key={n} href={url} target="_blank" rel="noopener noreferrer">
                  {n}
                  <ArrowUpRight size={12} />
                </a>
              ))}
            <Link href="/book-consultation" className="footer-consultation">
              Free call. Your own plan. <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <div className="footer-bottom">
          <span>
            © {new Date().getFullYear()} Shreejan Shrestha. All rights reserved.
          </span>
          <div>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms & Conditions</Link>
            <Link href="/disclaimer">Fitness Disclaimer</Link>
          </div>
          <span className="crafted">
            BUILT WITH DISCIPLINE <span>↗</span>
          </span>
        </div>
      </div>
    </footer>
  );
}
