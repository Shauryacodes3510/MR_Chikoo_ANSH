/**
 * https://mrchikoo.com/llms-full.txt — plain-markdown dump of the site for LLMs/agents.
 * Generated at build time (force-static) from lib/site.ts + content/ (non-draft only).
 * The short index lives in public/llms.txt (maintained separately).
 */
import {
  getAllContentWithBody,
  mdxToPlainMarkdown,
  type ContentEntry,
} from "@/lib/content";
import { APP_URL, BRAND, CERT, PLAY_PACKAGE, PLAY_URL, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

function section(entry: ContentEntry, heading: string): string {
  const parts = [
    `### ${heading}`,
    `URL: ${entry.url}`,
    `Last updated: ${entry.updated}`,
    "",
    entry.description,
  ];
  if (entry.definition) parts.push("", `**Definition:** ${entry.definition}`);
  if (entry.tldr) parts.push("", `**TL;DR:** ${entry.tldr}`);
  const body = mdxToPlainMarkdown(entry.body)
    // Demote body headings so they sit under this entry's ### heading.
    .replace(/^(#{1,4}) /gm, (_m, h: string) => `${"#".repeat(Math.min(h.length + 2, 6))} `)
    // Site-relative links → absolute, so they work outside the site.
    .replace(/\]\(\//g, `](${SITE_URL}/`);
  if (body) parts.push("", body);
  if (entry.faqs.length) {
    parts.push("", "#### FAQ");
    for (const f of entry.faqs) parts.push("", `**${f.q}**`, f.a);
  }
  return parts.join("\n");
}

export function GET() {
  const glossary = getAllContentWithBody("glossary").sort((a, b) =>
    (a.term ?? a.title).localeCompare(b.term ?? b.title),
  );
  const blog = getAllContentWithBody("blog");

  const out: string[] = [
    `# ${BRAND.name}`,
    "",
    `> ${BRAND.oneLiner}`,
    "",
    "## Key facts",
    "",
    `- Website: ${SITE_URL}`,
    `- Web app: ${APP_URL}`,
    `- Android app: ${BRAND.appName} on Google Play (${PLAY_PACKAGE}): ${PLAY_URL}`,
    `- The Mr Chikoo AI test is free and has ${CERT.questions} questions.`,
    `- Students need ${CERT.passCount} of ${CERT.questions} correct (${CERT.passPercent}%) to unlock the Chikoo AI certificate.`,
    `- The certificate costs ₹${CERT.price} (one-time).`,
    "- The certificate is an independent student certificate by Mr Chikoo, not a government or university credential.",
    "- Each certificate has a public verification ID.",
    "",
    // TODO(phase-2): add the core pages here once they exist — /ai-test, /ai-certificate,
    // /learn-ai, /parents, /pricing, /about — as "## Core pages" sections (title, URL, plain text).
  ];

  if (glossary.length) {
    out.push("## AI glossary", "", `Index: ${SITE_URL}/glossary`, "");
    for (const t of glossary) out.push(section(t, t.term ?? t.title), "");
  }

  if (blog.length) {
    out.push("## Blog", "", `Index: ${SITE_URL}/blog`, "");
    for (const p of blog) out.push(section(p, p.title), "");
  }

  const text = out.join("\n").replace(/\n{3,}/g, "\n\n").trim() + "\n";
  return new Response(text, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
