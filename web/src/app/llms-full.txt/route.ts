/**
 * https://mrchikoo.com/llms-full.txt — plain-markdown dump of the site for LLMs/agents.
 * Generated at build time (force-static) from lib/site.ts + content/ (non-draft only).
 * The short index lives in public/llms.txt (maintained separately).
 */
import {
  getAllContentWithBody,
  getPage,
  mdxToPlainMarkdown,
  type ContentEntry,
  type PageEntry,
} from "@/lib/content";
import { getFaqHubGroups } from "@/components/page/faqGroups";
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

/** Core static pages (content/pages/*.mdx), most important first. */
const CORE_PAGES = [
  "about",
  "ai-test",
  "ai-certificate",
  "learn-ai",
  "parents",
  "pricing",
  "faq",
  "privacy",
  "terms",
  "refund-policy",
  "contact",
];

function pageSection(page: PageEntry): string {
  const parts = [`### ${page.title}`, `URL: ${page.url}`, `Last updated: ${page.updated}`, "", page.description];
  if (page.tldr) parts.push("", `**${page.tldrLabel ?? "TL;DR"}:** ${page.tldr}`);
  const body = mdxToPlainMarkdown(page.body.replace(/\r\n/g, "\n"))
    .replace(/[ \t]*<\/?[a-z][\w-]*(?:\s[^<>]*?)?\/?>/g, "") // raw HTML tags (details, summary, div …)
    .replace(/^(#{1,4}) /gm, (_m, h: string) => `${"#".repeat(Math.min(h.length + 2, 6))} `)
    .replace(/\]\(\//g, `](${SITE_URL}/`)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
  if (body) parts.push("", body);
  const groups =
    page.slug === "faq"
      ? getFaqHubGroups()
      : page.faqs.length
        ? [{ title: "FAQ", items: page.faqs }]
        : [];
  for (const g of groups) {
    parts.push("", `#### ${g.title}`);
    for (const f of g.items) parts.push("", `**${f.q}**`, f.a);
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
    `- Every score can get the Chikoo AI certificate for ₹${CERT.price} (one-time); there is no pass mark.`,
    `- The certificate shows a level based on the score: ${CERT.levels.map((l) => (l.minPercent > 0 ? `${l.minPercent}%+ ${l.name}` : `below ${CERT.levels[CERT.levels.length - 2].minPercent}% ${l.name}`)).join(", ")}.`,
    "- Students can use the app without buying and buy the certificate later from their profile.",
    "- The certificate is an independent student certificate by Mr Chikoo, not a government or university credential.",
    "- Each certificate has a public verification ID.",
    "",
    "## Core pages",
    "",
    ...CORE_PAGES.flatMap((slug) => [pageSection(getPage(slug)), ""]),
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
