"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { signupUrl } from "@/lib/cta";
import { playUrl } from "@/lib/site";

const SECTION_LINKS = [
  { href: "#how", label: "How it works" },
  { href: "#prizes", label: "Rewards" },
  { href: "#faq", label: "FAQ" },
];

/** Site pages: in the menu on phones and tablets (and always in the HTML, for search engines). */
const PAGE_LINKS = [
  { href: "/learn-ai", label: "Learn AI" },
  { href: "/ai-test", label: "AI Test" },
  { href: "/ai-certificate", label: "Certificate" },
  { href: "/blog", label: "Blog" },
  { href: "/glossary", label: "Glossary" },
  { href: "/parents", label: "For Parents" },
  { href: "/pricing", label: "Pricing" },
  { href: "/about", label: "About" },
];

/** Home page header. Other pages keep the site-wide Navbar. */
export default function LandingNav() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-white font-rounded text-[#040C3E] shadow-[0_1px_0_rgba(4,12,62,0.06)]">
      <div className="flex h-14 items-center justify-between px-[4.5%] md:h-20 md:px-[5%]">
        <Link href="/" className="flex items-center gap-2 md:gap-3" aria-label="Mr Chikoo home">
          <Image
            src="/landing/hero/chikoo-logo.webp"
            alt=""
            width={56}
            height={56}
            priority
            className="h-9 w-9 rounded-[10px] md:h-[52px] md:w-[52px] md:rounded-[14px]"
          />
          <span className="whitespace-nowrap text-lg font-extrabold tracking-[-0.03em] min-[360px]:text-xl md:text-[28px]">Mr Chikoo</span>
        </Link>

        <div className="flex items-center gap-2 min-[360px]:gap-4 md:gap-7 lg:gap-11">
          <nav aria-label="Main" className="hidden items-center gap-7 md:flex lg:gap-11">
            {SECTION_LINKS.map((l) => (
              <a key={l.href} href={l.href} className="text-base font-bold transition-colors hover:text-[#0030DF] lg:text-lg">
                {l.label}
              </a>
            ))}
          </nav>
          <a
            href={signupUrl({ medium: "nav", campaign: "home" })}
            className="flex h-10 items-center whitespace-nowrap rounded-full bg-[#0030DF] px-4 text-[14px] min-[360px]:px-5 min-[360px]:text-[15px] font-extrabold text-white transition-colors hover:bg-[#0026B3] md:h-[52px] md:px-8 md:text-lg"
          >
            <span data-cta-label>Play free</span>
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="landing-menu"
            aria-label={open ? "Close menu" : "Open menu"}
            className="-mr-2 flex h-11 w-11 cursor-pointer items-center justify-center md:hidden"
          >
            <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M5 5l14 14M19 5L5 19" /> : <path d="M3 5h18M3 12h18M3 19h18" />}
            </svg>
          </button>
        </div>
      </div>

      <nav
        id="landing-menu"
        aria-label="Mobile"
        hidden={!open}
        className="max-h-[calc(100svh-56px)] overflow-y-auto border-t border-slate-100 bg-white px-[4.5%] py-3 md:hidden"
      >
        {SECTION_LINKS.map((l) => (
          <a key={l.href} href={l.href} onClick={close} className="block py-2.5 text-lg font-bold">
            {l.label}
          </a>
        ))}
        <div className="my-2 border-t border-slate-100" />
        {PAGE_LINKS.map((l) => (
          <Link key={l.href} href={l.href} onClick={close} className="block py-2 text-base font-medium text-slate-600">
            {l.label}
          </Link>
        ))}
        <a href={playUrl("nav")} target="_blank" rel="noopener" className="block py-2 text-base font-medium text-slate-600">
          Get the App
        </a>
      </nav>
    </header>
  );
}
