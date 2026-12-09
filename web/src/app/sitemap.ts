import type { MetadataRoute } from "next";
import { getAllContentUrls } from "@/lib/content";
import { absoluteUrl } from "@/lib/seo";

/**
 * Static (non-content) routes on mrchikoo.com.
 * Phase 2: add each page here as it ships —
 *   "/ai-test", "/ai-certificate", "/learn-ai", "/learn-ai/for-kids",
 *   "/learn-ai/for-teens", "/learn-ai/for-college-students", "/parents",
 *   "/pricing", "/about", "/faq", "/certificate-verification",
 *   "/privacy", "/terms", "/refund-policy", "/contact".
 * Hub pages (/blog, /compare, /glossary …) and every post come from getAllContentUrls().
 */
const STATIC_ROUTES: { path: string; lastModified: string }[] = [
  // Update the date when the page really changes.
  { path: "/", lastModified: "2026-12-09" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const staticEntries = STATIC_ROUTES.map((r) => ({
    url: absoluteUrl(r.path),
    lastModified: new Date(r.lastModified),
  }));

  return [...staticEntries, ...getAllContentUrls()];
}
