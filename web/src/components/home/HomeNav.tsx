"use client";

import { useState } from "react";
import Link from "next/link";
import { signupUrl } from "@/lib/cta";
import { ui } from "./ui";

const LINKS = [
  { href: "#learn", label: "Learn" },
  { href: "/ai-test", label: "AI Test" },
  { href: "#certificate", label: "Certificate" },
  { href: "#rewards", label: "Rewards" },
  { href: "#faqs", label: "FAQs" },
  { href: "/blog", label: "Blog" },
];

/** Home page header: logo + tagline, section links, "Give the Test". */
export default function HomeNav() {
  const [open, setOpen] = useState(false);
  const testHref = signupUrl({ medium: "nav", campaign: "home" });

  return (
    <header className="a-nav sticky top-0 z-50 px-3 pt-2 sm:px-4 sm:pt-3">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 rounded-2xl border border-white bg-white/90 px-3 py-2 shadow-[0_8px_24px_-12px_rgba(30,64,175,0.35)] backdrop-blur-md sm:px-5">
        <Link href="/" className="flex min-w-0 items-center gap-2.5" aria-label="Mr Chikoo home">
          <img
            src="/assets/mr-chikoo-logo.webp"
            alt="Mr Chikoo logo"
            width={40}
            height={40}
            className="h-10 w-10 shrink-0 rounded-[11px]"
          />
          <span className="min-w-0 leading-tight">
            <span className="block font-heading text-lg font-extrabold text-[#0F1E4A]">Mr Chikoo</span>
            <span className="block truncate text-[11px] font-semibold text-slate-500">
              Chikoo AI Learning Adventure
            </span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 lg:flex">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="text-sm font-bold text-slate-600 transition-colors hover:text-[#1D4ED8]"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a href={testHref} className={`${ui.btnPrimary} shrink-0 whitespace-nowrap !px-4 !py-2.5 !text-sm`}>
            <span className="hidden sm:inline">🚀</span> Give the Test
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="home-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="flex h-10 w-10 items-center justify-center rounded-xl text-[#0F1E4A] hover:bg-slate-100 lg:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>

      {open ? (
        <nav
          id="home-menu"
          aria-label="Main"
          className="mx-auto mt-2 max-w-6xl rounded-2xl border border-white bg-white p-2 shadow-xl lg:hidden"
        >
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-xl px-4 py-3 text-[15px] font-bold text-slate-700 hover:bg-[#EEF5FF]"
            >
              {l.label}
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
