"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ChevronDown, ArrowUpRight } from "lucide-react";
import { services } from "@/config/site";
export function Navigation() {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  return (
    <header className="site-header">
      <div className="container nav-inner">
        <Link href="/" className="brand" onClick={() => setOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            S<span>S</span>
          </span>
          <span>
            SHREEJAN
            <span>
              SHRESTHA <i> / COACH</i>
            </span>
          </span>
        </Link>
        <nav
          aria-label="Main navigation"
          className={open ? "main-nav is-open" : "main-nav"}
        >
          {[
            ["Home", "/"],
            ["About Me", "/about"],
            ["Services", "/services"],
            ["Blog", "/blog"],
            ["Contact", "/contact"],
          ].map(([name, href]) =>
            name === "Services" ? (
              <div className="nav-dropdown" key={href}>
                <Link
                  href={href}
                  aria-current={path.startsWith(href) ? "page" : undefined}
                  onClick={() => setOpen(false)}
                >
                  Services <ChevronDown size={12} />
                </Link>
                <button
                  className="dropdown-toggle"
                  aria-label="Toggle service menu"
                  onClick={(e) =>
                    e.currentTarget.parentElement?.classList.toggle("expanded")
                  }
                >
                  <ChevronDown size={13} />
                </button>
                <div className="dropdown-menu">
                  {services.map((s) => (
                    <Link
                      key={s.slug}
                      href={`/services/${s.slug}`}
                      onClick={() => setOpen(false)}
                    >
                      {s.title}
                      <ArrowUpRight size={13} />
                    </Link>
                  ))}
                </div>
              </div>
            ) : (
              <Link
                key={href}
                href={href}
                aria-current={path === href ? "page" : undefined}
                onClick={() => setOpen(false)}
              >
                {name}
              </Link>
            ),
          )}
          <Link
            className="mobile-nav-cta"
            href="/book-consultation"
            onClick={() => setOpen(false)}
          >
            Book a Free Consultation Call <ArrowUpRight size={15} />
          </Link>
        </nav>
        <Link
          href="/book-consultation"
          className="nav-cta"
          data-track="consultation_cta_click"
        >
          Book a Free Consultation Call
          <ArrowUpRight size={15} />
        </Link>
        <button
          className="menu-button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
    </header>
  );
}
