import type { MetadataRoute } from "next";
import { getAllContentUrls, getPage } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

/**
 * Static (non-content) routes on mrchikoo.com.
 * Still to come: "/learn-ai/for-kids", "/learn-ai/for-teens",
 * "/learn-ai/for-college-students", "/certificate-verification".
 * Hub pages (/blog, /compare, /glossary …) and every post come from getAllContentUrls().
 * Pages driven by content/pages/*.mdx (/about, /ai-test, /privacy …) take their
 * lastModified from the frontmatter `updated` date.
 */
const STATIC_ROUTES: { path: string; lastModified: string }[] = [
  // Update the date when the page really changes.
  { path: "/", lastModified: "2026-12-09" },
];

/** content/pages slugs in sitemap order (money pages first). */
const PAGE_ORDER = [
  "ai-test",
  "ai-certificate",
  "learn-ai",
  "parents",
  "pricing",
  "about",
  "faq",
  "contact",
  "privacy",
  "terms",
  "refund-policy",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries = STATIC_ROUTES.map((r) => ({
    url: absoluteUrl(r.path),
    lastModified: new Date(r.lastModified),
  }));

  const pageEntries = PAGE_ORDER.map((slug) => {
    const page = getPage(slug);
    return { url: page.url, lastModified: new Date(`${page.updated}T00:00:00Z`) };
  });

  return [...staticEntries, ...pageEntries, ...getAllContentUrls()];
}
