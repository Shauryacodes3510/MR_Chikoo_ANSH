"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { playUrl } from "@/lib/site";
import { signupUrl } from "@/lib/cta";

/**
 * Site-wide IA (seo-aeo-plan/02-technical-seo.md §7).
 * Pending (Phase 2, not built yet): /learn-ai, /ai-test, /ai-certificate, /parents.
 * /blog is built by the content engine (Phase 1, task 1.6).
 */
const NAV_LINKS = [
  { href: "/learn-ai", label: "Learn AI" },
  { href: "/ai-test", label: "AI Test" },
  { href: "/ai-certificate", label: "Certificate" },
  { href: "/blog", label: "Blog" },
  { href: "/parents", label: "For Parents" },
];

interface NavbarProps {
  /** Page slug for UTM `utm_campaign` / `ref` on the signup CTA. */
  campaign?: string;
}

export default function Navbar({ campaign = "home" }: NavbarProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const startHref = signupUrl({ medium: "nav", campaign });
  const appHref = playUrl("nav");

  return (
    <header className="a-nav fixed top-0 left-0 right-0 z-50 py-4 px-6 md:px-12 bg-white/85 backdrop-blur-md border-b border-slate-100 transition-all">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 relative">
            <Image
              src="/assets/chikoo-logo.svg"
              alt="Mr Chikoo logo"
              width={40}
              height={40}
              className="w-10 h-10 object-contain transition-transform group-hover:scale-105"
            />
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900">
            Mr <span className="text-blue-600">Chikoo</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="text-sm font-bold text-slate-600 hover:text-blue-600 transition-colors"
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <a
            href={startHref}
            className="cursor-pointer bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-extrabold text-sm px-4 md:px-5 py-2.5 rounded-2xl shadow-lg shadow-blue-500/25 transition-all active:scale-95 flex items-center gap-2"
          >
            <svg className="ico w-4 h-4 text-amber-300">
              <use href="#i-award" />
            </svg>
            <span>Start free</span>
          </a>

          <a
            href={appHref}
            target="_blank"
            rel="noopener"
            className="cursor-pointer bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm px-4 md:px-5 py-2.5 rounded-2xl shadow-md transition-all active:scale-95 hidden sm:inline-flex"
          >
            Get the App
          </a>

          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            className="md:hidden cursor-pointer w-10 h-10 rounded-xl border border-slate-200 bg-white flex items-center justify-center text-slate-700"
          >
            <svg
              className="w-5 h-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.5}
              strokeLinecap="round"
              aria-hidden="true"
            >
              {menuOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile menu: links stay in the HTML (hidden when closed). */}
      <nav
        id="mobile-menu"
        aria-label="Mobile"
        hidden={!menuOpen}
        className="md:hidden max-w-7xl mx-auto pt-4"
      >
        <ul className="flex flex-col gap-1">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                onClick={() => setMenuOpen(false)}
                className="block py-2 text-base font-bold text-slate-700 hover:text-blue-600 transition-colors"
              >
                {l.label}
              </Link>
            </li>
          ))}
          <li>
            <a
              href={appHref}
              target="_blank"
              rel="noopener"
              className="block py-2 text-base font-bold text-slate-700 hover:text-blue-600 transition-colors"
            >
              Get the App
            </a>
          </li>
        </ul>
      </nav>
    </header>
  );
}
