/**
 * MDX content loader for mrchikoo.com (server-only: uses `fs`).
 *
 * Content lives in web/content/{blog,compare,best,glossary}/<slug>.mdx with YAML
 * frontmatter (see seo-aeo-plan/04-content-plan.md). Everything here runs at build
 * time; routes are statically generated from these lists.
 *
 * Drafts (`draft: true`) are visible in `next dev` but excluded from lists,
 * static params, the sitemap and llms-full.txt in production builds.
 */
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";
import GithubSlugger from "github-slugger";
import { SITE_URL } from "./site";
import authorsJson from "../../content/authors.json";

export const CONTENT_TYPES = ["blog", "compare", "best", "glossary"] as const;
export type ContentType = (typeof CONTENT_TYPES)[number];

export const CLUSTERS = {
  "ai-basics": {
    label: "AI Basics",
    description:
      "Simple explanations of how AI, ChatGPT and machine learning work, written for students.",
  },
  school: {
    label: "AI for School",
    description:
      "AI in the school syllabus, projects and using AI for homework the right way.",
  },
  careers: {
    label: "AI Careers",
    description: "AI careers, skills and what to learn after school.",
  },
  parents: {
    label: "For Parents",
    description: "Guides for parents on AI safety, screen time and learning AI at home.",
  },
  "test-cert": {
    label: "AI Test & Certificate",
    description:
      "How the free Mr Chikoo AI test works, scoring, and the ₹9 Chikoo AI certificate.",
  },
} as const;
export type Cluster = keyof typeof CLUSTERS;

export type CtaVariant = "test" | "certificate" | "app";

export interface Faq {
  q: string;
  a: string;
}

export interface Source {
  title: string;
  url: string;
}

/** One row of a /best/* list → used for the ItemList schema. */
export interface BestItem {
  name: string;
  url?: string;
  bestFor?: string;
}

export interface ContentMeta {
  type: ContentType;
  slug: string;
  /** H1. Also used as page title (+ " | Mr Chikoo") unless `seoTitle` is set. */
  title: string;
  /** Optional <title> override, 50–60 chars, keyword first, brand last. */
  seoTitle?: string;
  /** Meta description, 140–160 chars. */
  description: string;
  cluster: Cluster;
  primaryKeyword: string;
  /** Key into content/authors.json. */
  author: string;
  /** YYYY-MM-DD */
  published: string;
  /** YYYY-MM-DD */
  updated: string;
  reviewedBy: string;
  faqs: Faq[];
  cta: CtaVariant;
  draft: boolean;
  /** 40–60 word direct answer shown under the H1 (quick verdict on compare pages). */
  tldr?: string;
  /** Glossary only: the term name, e.g. "Large Language Model (LLM)". */
  term?: string;
  /** Glossary only: one-sentence definition (shown bold, used in DefinedTerm). */
  definition?: string;
  /** Glossary only: slugs of related glossary terms. */
  related: string[];
  /** Primary sources, shown at the end of the article. */
  sources: Source[];
  /** Compare only: date competitor facts were last checked (YYYY-MM-DD). */
  lastChecked?: string;
  /** Best only: products in the list (ItemList schema). */
  items: BestItem[];
  readingMinutes: number;
  /** Site path, e.g. /blog/what-is-an-ai-hallucination */
  path: string;
  /** Absolute URL. */
  url: string;
}

export interface ContentEntry extends ContentMeta {
  /** Raw MDX body (frontmatter removed). */
  body: string;
}

export interface Heading {
  depth: number;
  text: string;
  id: string;
}

export interface Author {
  key: string;
  name: string;
  role: string;
  bio: string;
  image?: string;
  links: { label: string; url: string }[];
  /** False while the authors.json entry still has TODO placeholders. */
  isComplete: boolean;
}

const CONTENT_ROOT = path.join(process.cwd(), "content");
const IS_PROD = process.env.NODE_ENV === "production";

/** URL prefix for each content type. */
export const TYPE_BASE: Record<ContentType, string> = {
  blog: "/blog",
  compare: "/compare",
  best: "/best",
  glossary: "/glossary",
};

// ---------------------------------------------------------------------------
// Parsing + validation
// ---------------------------------------------------------------------------

function toDateString(value: unknown, field: string, file: string): string {
  if (value instanceof Date && !Number.isNaN(value.getTime())) {
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value.trim())) {
    return value.trim();
  }
  throw new Error(`[content] ${file}: "${field}" must be a date like 2026-12-15`);
}

function requireString(data: Record<string, unknown>, field: string, file: string): string {
  const v = data[field];
  if (typeof v !== "string" || !v.trim()) {
    throw new Error(`[content] ${file}: missing required frontmatter "${field}"`);
  }
  return v.trim();
}

function optionalString(v: unknown): string | undefined {
  return typeof v === "string" && v.trim() ? v.trim() : undefined;
}

function parseFile(type: ContentType, file: string): ContentEntry {
  const full = path.join(CONTENT_ROOT, type, file);
  const raw = fs.readFileSync(full, "utf8");
  const { data, content } = matter(raw);
  const rel = `content/${type}/${file}`;

  const fileSlug = file.replace(/\.mdx?$/, "");
  const slug = optionalString(data.slug) ?? fileSlug;
  if (slug !== fileSlug) {
    throw new Error(`[content] ${rel}: slug "${slug}" must match the file name "${fileSlug}"`);
  }
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`[content] ${rel}: slug must be lowercase-kebab-case`);
  }

  const cluster = requireString(data, "cluster", rel);
  if (!(cluster in CLUSTERS)) {
    throw new Error(
      `[content] ${rel}: unknown cluster "${cluster}" (use one of ${Object.keys(CLUSTERS).join(", ")})`,
    );
  }

  const cta = (optionalString(data.cta) ?? "test") as CtaVariant;
  if (!["test", "certificate", "app"].includes(cta)) {
    throw new Error(`[content] ${rel}: cta must be test | certificate | app`);
  }

  const author = requireString(data, "author", rel);
  if (!(author in authorsJson)) {
    throw new Error(`[content] ${rel}: author "${author}" is not in content/authors.json`);
  }

  const faqs: Faq[] = Array.isArray(data.faqs)
    ? data.faqs.map((f: unknown, i: number) => {
        const item = f as Record<string, unknown>;
        if (typeof item?.q !== "string" || typeof item?.a !== "string") {
          throw new Error(`[content] ${rel}: faqs[${i}] needs "q" and "a" strings`);
        }
        return { q: item.q.trim(), a: item.a.trim() };
      })
    : [];

  const sources: Source[] = Array.isArray(data.sources)
    ? data.sources.filter(
        (s: unknown): s is Source =>
          typeof (s as Source)?.title === "string" && typeof (s as Source)?.url === "string",
      )
    : [];

  const items: BestItem[] = Array.isArray(data.items)
    ? data.items
        .filter((s: unknown) => typeof (s as BestItem)?.name === "string")
        .map((s: BestItem) => ({ name: s.name, url: s.url, bestFor: s.bestFor }))
    : [];

  const related: string[] = Array.isArray(data.related)
    ? data.related.filter((s: unknown): s is string => typeof s === "string")
    : [];

  const published = toDateString(data.published, "published", rel);
  const updated = data.updated ? toDateString(data.updated, "updated", rel) : published;

  if (type === "glossary") {
    requireString(data, "term", rel);
    requireString(data, "definition", rel);
  }

  const p = `${TYPE_BASE[type]}/${slug}`;
  return {
    type,
    slug,
    title: requireString(data, "title", rel),
    seoTitle: optionalString(data.seoTitle),
    description: requireString(data, "description", rel),
    cluster: cluster as Cluster,
    primaryKeyword: optionalString(data.primaryKeyword) ?? "",
    author,
    published,
    updated,
    reviewedBy: optionalString(data.reviewedBy) ?? "",
    faqs,
    cta,
    draft: data.draft === true,
    tldr: optionalString(data.tldr),
    term: optionalString(data.term),
    definition: optionalString(data.definition),
    related,
    sources,
    lastChecked: data.lastChecked ? toDateString(data.lastChecked, "lastChecked", rel) : undefined,
    items,
    readingMinutes: Math.max(1, Math.round(readingTime(content).minutes)),
    path: p,
    url: `${SITE_URL}${p}`,
    body: content,
  };
}

// ---------------------------------------------------------------------------
// Loading (memoised in production; re-read on every call in dev)
// ---------------------------------------------------------------------------

const cache = new Map<ContentType, ContentEntry[]>();

function loadType(type: ContentType): ContentEntry[] {
  if (IS_PROD && cache.has(type)) return cache.get(type)!;
  const dir = path.join(CONTENT_ROOT, type);
  const files = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => /\.mdx?$/.test(f) && !f.startsWith("_"))
    : [];
  const entries = files
    .map((f) => parseFile(type, f))
    .filter((e) => !(IS_PROD && e.draft))
    .sort((a, b) => b.updated.localeCompare(a.updated) || a.title.localeCompare(b.title));
  if (IS_PROD) cache.set(type, entries);
  return entries;
}

function stripBody(entry: ContentEntry): ContentMeta {
  const meta: Partial<ContentEntry> = { ...entry };
  delete meta.body;
  return meta as ContentMeta;
}

/** All (published, in production) entries of a type, newest `updated` first. Without body. */
export function getAllContent(type: ContentType): ContentMeta[] {
  return loadType(type).map(stripBody);
}

/** All entries with the MDX body (for llms-full.txt etc.). */
export function getAllContentWithBody(type: ContentType): ContentEntry[] {
  return loadType(type);
}

export function getContent(type: ContentType, slug: string): ContentEntry | null {
  return loadType(type).find((e) => e.slug === slug) ?? null;
}

export function getSlugs(type: ContentType): string[] {
  return loadType(type).map((e) => e.slug);
}

export function getBlogPostsByCluster(cluster: Cluster): ContentMeta[] {
  return getAllContent("blog").filter((p) => p.cluster === cluster);
}

/** Clusters that have at least one blog post (for /blog/category/[cluster]). */
export function getClustersWithPosts(): Cluster[] {
  const used = new Set(getAllContent("blog").map((p) => p.cluster));
  return (Object.keys(CLUSTERS) as Cluster[]).filter((c) => used.has(c));
}

/** Other entries of the same type in the same cluster (newest first). */
export function getRelated(entry: ContentMeta, limit = 3): ContentMeta[] {
  return getAllContent(entry.type)
    .filter((e) => e.slug !== entry.slug && e.cluster === entry.cluster)
    .slice(0, limit);
}

export function getAuthor(key: string): Author {
  const a = (authorsJson as Record<string, Omit<Author, "key" | "isComplete">>)[key];
  if (!a) throw new Error(`[content] unknown author "${key}"`);
  const isComplete = !/TODO/.test(`${a.name} ${a.role} ${a.bio}`);
  return { key, ...a, links: (a.links ?? []).filter((l) => !/TODO/.test(l.url)), isComplete };
}

// ---------------------------------------------------------------------------
// Helpers for pages
// ---------------------------------------------------------------------------

/** Headings in the MDX body, with the same ids rehype-slug gives them. */
export function getHeadings(body: string, depths: number[] = [2]): Heading[] {
  const slugger = new GithubSlugger();
  const out: Heading[] = [];
  let inFence = false;
  for (const line of body.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) inFence = !inFence;
    if (inFence) continue;
    const m = /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!m) continue;
    const text = m[2]
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/`([^`]*)`/g, "$1")
      .replace(/(\*\*|__|\*|_)(.*?)\1/g, "$2")
      .replace(/<[^>]+>/g, "")
      .trim();
    const id = slugger.slug(text);
    if (depths.includes(m[1].length)) out.push({ depth: m[1].length, text, id });
  }
  return out;
}

/** Turn an MDX body into plain markdown (MDX components/comments/imports removed). */
export function mdxToPlainMarkdown(body: string): string {
  return body
    .replace(/\{\/\*[\s\S]*?\*\/\}/g, "") // {/* comments */}
    .replace(/^\s*(import|export)\s.*$/gm, "")
    .replace(/<\/?[A-Z][\w.]*(?:\s[^<>]*?)?\/?>/g, "") // <Component ...>, </Component>, <Component />
    .replace(/[ \t]+$/gm, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Format YYYY-MM-DD as "9 December 2026". */
export function formatDate(date: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** YYYY-MM-DD → ISO 8601 with IST offset, for schema.org dates. */
export function isoDate(date: string): string {
  return `${date}T00:00:00+05:30`;
}

/**
 * Every content URL for the sitemap (absolute), with lastModified from frontmatter `updated`.
 * Includes hubs (/blog, /compare, /glossary) and /blog/category/<cluster> for clusters with posts.
 * Drafts are excluded in production.
 */
export function getAllContentUrls(): { url: string; lastModified: Date }[] {
  const urls: { url: string; lastModified: Date }[] = [];
  const blog = getAllContent("blog");
  const compare = getAllContent("compare");
  const best = getAllContent("best");
  const glossary = getAllContent("glossary");

  // Newest `updated` in a list; empty hubs fall back to the newest content date overall (stable across builds).
  const newestOverall = [...blog, ...compare, ...best, ...glossary]
    .map((e) => e.updated)
    .sort()
    .pop();
  const latest = (entries: ContentMeta[]) => {
    const d = entries.length ? entries[0].updated : newestOverall;
    return d ? new Date(`${d}T00:00:00Z`) : new Date();
  };

  urls.push({ url: `${SITE_URL}/blog`, lastModified: latest(blog) });
  for (const cluster of getClustersWithPosts()) {
    urls.push({
      url: `${SITE_URL}/blog/category/${cluster}`,
      lastModified: latest(blog.filter((p) => p.cluster === cluster)),
    });
  }
  // Only list the compare hub once it has at least one published comparison
  // (an empty hub is a thin page).
  if (compare.length > 0) {
    urls.push({ url: `${SITE_URL}/compare`, lastModified: latest(compare) });
  }
  urls.push({ url: `${SITE_URL}/glossary`, lastModified: latest(glossary) });

  for (const e of [...blog, ...compare, ...best, ...glossary]) {
    urls.push({ url: e.url, lastModified: new Date(`${e.updated}T00:00:00Z`) });
  }
  return urls;
}
