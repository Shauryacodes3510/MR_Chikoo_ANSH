# 02 — Technical SEO (mrchikoo.com, Next.js)

> Note for Claude Code: the landing project's AGENTS.md says this Next.js version has breaking changes. Read `node_modules/next/dist/docs/` for Metadata API, `sitemap.ts`, `robots.ts`, `opengraph-image` before writing code.

## 1. Rendering

- `src/app/page.tsx` is `"use client"` for the whole page. Move state (test modal, preview name) into a small client wrapper component and make `page.tsx` a **server component**, so all text is in the HTML on first load. Same rule for every new page: content = server-rendered, interactivity = small client islands.
- framer-motion entrance animations must not hide text from the initial HTML (no `opacity: 0` content that only appears after JS for main copy, or at least make sure text exists in the DOM).
- Blog/compare/glossary pages: static generation (`generateStaticParams`).

## 2. Metadata (every page)

Create `src/lib/seo.ts` with a `buildMetadata({ title, description, path, image?, type? })` helper that returns:

- `title` — 50–60 chars, keyword first, brand last: `Free AI Test for Students (15 Questions) | Mr Chikoo`
- `description` — 140–160 chars, has the answer + a reason to click.
- `alternates.canonical` — absolute `https://mrchikoo.com{path}`.
- `openGraph` (title, description, url, siteName "Mr Chikoo", locale `en_IN`, type, images 1200×630).
- `twitter` card `summary_large_image`.
- `metadataBase: new URL("https://mrchikoo.com")` in root layout.
- Root layout: `<html lang="en-IN">`.

Fix current home metadata: it promises prizes. Change to something like
`Mr Chikoo — Learn AI with Games, Take a Free AI Test & Get Certified` (keep prizes out until rules are final).

## 3. Sitemap + robots

`src/app/sitemap.ts` — generated from: static routes + all blog posts + compare + best + glossary, with real `lastModified` (from frontmatter `updated`).

`src/app/robots.ts` (mrchikoo.com):

```
User-agent: *
Allow: /

# AI search / answer engines — allow (we WANT to be cited)
User-agent: OAI-SearchBot
Allow: /
User-agent: ChatGPT-User
Allow: /
User-agent: GPTBot
Allow: /
User-agent: Claude-SearchBot
Allow: /
User-agent: Claude-User
Allow: /
User-agent: ClaudeBot
Allow: /
User-agent: PerplexityBot
Allow: /
User-agent: Perplexity-User
Allow: /
User-agent: Google-Extended
Allow: /
User-agent: Applebot-Extended
Allow: /

Sitemap: https://mrchikoo.com/sitemap.xml
```

Decision: we allow training bots too (GPTBot, ClaudeBot, Google-Extended). For a young brand, being "known" by models is a plus. Change later if needed.

Also check Vercel Firewall / any bot-protection setting is not blocking these user agents. Test: `curl -A "OAI-SearchBot/1.0" -I https://mrchikoo.com/` → 200.

## 4. Structured data (JSON-LD)

Make a `<JsonLd data={...} />` server component. Add per page:

| Page | Schema |
|---|---|
| Root layout | `Organization` (name "Mr Chikoo", url, logo, `sameAs`: Play Store, Instagram, YouTube, LinkedIn, X) + `WebSite` |
| Home | `MobileApplication` (name "Mr.Chikoo - Learn AI", operatingSystem ANDROID, applicationCategory EducationalApplication, offers price 0 INR), `FAQPage` from existing FAQ |
| /ai-certificate | `Course` or `EducationalOccupationalCredential` + `Offer` (₹9) + `FAQPage` |
| /ai-test | `Quiz` (educationalLevel, about) + `FAQPage` |
| Blog post | `BlogPosting` (author Person with url to /about#team, datePublished, dateModified, image) + `BreadcrumbList` |
| Compare / Best | `Article` + `BreadcrumbList` + `FAQPage`; `ItemList` on best-of pages |
| Glossary term | `DefinedTerm` inside `DefinedTermSet` + `BreadcrumbList` |
| About | `AboutPage` + `Organization` + `Person` (founders) |

No `AggregateRating` until there are real reviews on the page. Validate with Google Rich Results Test + schema.org validator.

## 5. Performance (Core Web Vitals)

- Hero image: `next/image` with `priority`, correct `sizes`, WebP/AVIF. The `public/` PNGs (`main.png`, `phone1.png`, `CHIKOO LANDING PAGE.png` …) → convert to WebP, rename without spaces.
- Remove `html2canvas` script from the marketing layout (only the app needs it). Load it only where certificate download happens.
- Fonts: 3 Google fonts now (Inter, Quicksand, Dancing Script) → keep, but `display: "swap"` and only needed weights.
- Targets on mobile (PageSpeed Insights): LCP < 2.5s, INP < 200ms, CLS < 0.1.

## 6. OG images

- `opengraph-image.tsx` per route group (blog, compare, glossary) generating a branded 1200×630 card with the page title + Chikoo mascot. WhatsApp/Instagram/LinkedIn shares are a big channel for students.

## 7. Internal linking rules

- Navbar: Learn AI · AI Test · Certificate · Blog · For Parents · Get the App · **Start free (CTA)**.
- Footer: all hubs + legal + compare hub + glossary.
- Each blog post: 3+ links to other posts in the same cluster, 1 link to the money page of that cluster, 1 CTA block.
- Breadcrumbs on all deep pages.

## 8. Search Console, Bing, IndexNow

- Google Search Console: add Domain property `mrchikoo.com` (DNS TXT). Submit sitemap.
- Bing Webmaster Tools: import from GSC. **Important for AEO** — ChatGPT search and Copilot lean on Bing's index.
- IndexNow: add a key file + ping on deploy for new/updated URLs (Bing, Yandex, etc. use it).

## 9. i18n (later, Phase 3+)

- Many Indian students search in Hinglish/Hindi ("AI kaise seekhe"). Start by writing Hinglish-friendly English and adding Hindi FAQs inside English pages. A full `/hi/` section with `hreflang` (`en-IN`, `hi-IN`) only after English pages rank.
