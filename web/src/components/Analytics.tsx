"use client";

import { useEffect } from "react";
import Script from "next/script";

/**
 * GA4 for mrchikoo.com. Loads only when NEXT_PUBLIC_GA_ID is set (see .env.example).
 * Uses the same GA4 property as learn.mrchikoo.com with cross-domain linking, so a
 * session continues from a blog post to signup (seo-aeo-plan/01 "Analytics").
 *
 * Sends `cta_click` { page_slug, cta_medium, link_url } for every click on a link to
 * the app (learn.mrchikoo.com) or Google Play.
 */

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;
const LINKER_DOMAINS = ["mrchikoo.com", "learn.mrchikoo.com"];
const TRACKED_PREFIXES = [
  "https://mrchikoo.com/signup",
  "https://mrchikoo.com/app",
  "https://learn.mrchikoo.com",
  "https://play.google.com",
];

type Gtag = (...args: unknown[]) => void;

/** "/" -> "home", "/blog/how-does-chatgpt-work" -> "how-does-chatgpt-work". */
function pageSlug(pathname: string): string {
  const parts = pathname.split("/").filter(Boolean);
  return parts.length ? parts[parts.length - 1] : "home";
}

/** utm_medium from a signup link, or from the Play Store `referrer` param. */
function ctaMedium(href: string): string {
  try {
    const url = new URL(href);
    const direct = url.searchParams.get("utm_medium");
    if (direct) return direct;
    const referrer = url.searchParams.get("referrer");
    if (referrer) {
      const medium = new URLSearchParams(referrer).get("utm_medium");
      if (medium) return medium;
    }
  } catch {
    // not a valid absolute URL
  }
  return "unknown";
}

export default function Analytics() {
  useEffect(() => {
    if (!GA_ID) return;

    const onClick = (event: MouseEvent) => {
      const target = event.target as Element | null;
      const link = target?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;
      const href = link.href;
      if (!TRACKED_PREFIXES.some((p) => href.startsWith(p))) return;

      const gtag = (window as unknown as { gtag?: Gtag }).gtag;
      if (typeof gtag !== "function") return;
      gtag("event", "cta_click", {
        page_slug: pageSlug(window.location.pathname),
        cta_medium: ctaMedium(href),
        link_url: href,
        transport_type: "beacon",
      });
    };

    document.addEventListener("click", onClick, { capture: true });
    return () =>
      document.removeEventListener("click", onClick, { capture: true });
  }, []);

  if (!GA_ID) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_ID)}`}
        strategy="afterInteractive"
      />
      <Script id="ga4-init" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
window.gtag = gtag;
gtag('js', new Date());
gtag('config', ${JSON.stringify(GA_ID)}, { linker: { domains: ${JSON.stringify(LINKER_DOMAINS)} } });`}
      </Script>
    </>
  );
}
