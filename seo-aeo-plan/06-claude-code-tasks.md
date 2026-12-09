# 06 — Claude Code Task List

Instructions for Claude Code:
- Do tasks in order. One task = one commit. After each task: run `npm run build` in the affected project and report.
- Marketing site = `chikoo landing page/` (rename to `web/` in task 1.1). App = repo root.
- Read `node_modules/next/dist/docs/` before using any Next.js API (this Next version has breaking changes).
- Never commit `.env`.
- Things marked **[OWNER]** need Ansh to do them in a dashboard — list them at the end of your report instead of guessing.

---

## Phase 0 — Fixes (do first)

**0.1 Fix Play Store link**
- In the landing page `handleGetApp()` (src/app/page.tsx) and anywhere else, replace `com.mrchikoo.learn.twa` with `com.learn.chikoo`. Add `&referrer=utm_source%3Dmrchikoo`.
- Also check `public/manifest.json` `id` field in the app (`com.mrchikoo.learn.twa`) — it's only the PWA id, fine to leave, but confirm no Play links use it.
- ✅ Done when: `grep -r "com.mrchikoo.learn.twa"` finds no Play Store URLs.

**0.2 Make home page server-rendered**
- Move state + handlers from `src/app/page.tsx` into `src/components/HomeClient.tsx` (`"use client"`), or make each interactive section its own client component. `page.tsx` becomes a server component.
- ✅ Done when: `curl -s localhost:3000 | grep "Is the test free"` returns the FAQ text (content in initial HTML).

**0.3 Honest home metadata**
- Title/description without prize promises (see 02-technical-seo.md §2). `lang="en-IN"`, `metadataBase`.

**0.4 Remove html2canvas from marketing layout** unless a marketing component really uses it (check TestModal/Hero first; if used, load it lazily only on that action).

---

## Phase 1 — Foundation

**1.1 Rename folder** `chikoo landing page/` → `web/`. Update any scripts/docs. Rename public assets with spaces (`entery 2.png` → `entry-2.webp`, etc.) and convert PNG → WebP; update references.

**1.2 SEO helpers**
- `web/src/lib/site.ts`: `SITE_URL = "https://mrchikoo.com"`, `APP_URL = "https://learn.mrchikoo.com"`, `PLAY_URL`, brand constants (name "Mr Chikoo", one-liner, social links).
- `web/src/lib/seo.ts`: `buildMetadata()` (02 §2).
- `web/src/lib/cta.ts`: `signupUrl({ medium, campaign, name? })` → `${APP_URL}/signup?utm_source=mrchikoo&utm_medium=...&utm_campaign=...&ref=...`.
- `web/src/components/JsonLd.tsx`.

**1.3 Replace all CTAs** (Navbar, Hero, HowItWorks, BottomCTA, TestModal "continue") with `signupUrl()` links. Hero passes the typed name.

**1.4 sitemap.ts + robots.ts** exactly as 02 §3. Sitemap reads content collections (empty for now is fine).
- ✅ Done when: no page in `web/` outputs `noindex`; `curl -sI https://mrchikoo.com/blog/<slug>` has no `X-Robots-Tag: noindex`; every blog URL is in `/sitemap.xml`.

**1.5 Global schema**: Organization + WebSite in root layout; MobileApplication + FAQPage on home (FAQ data moved to `web/src/data/faqs.ts` and reused by FAQSection).

**1.6 MDX content engine**
- Add MDX support (`@next/mdx` or `next-mdx-remote` — check docs for this Next version), `gray-matter` for frontmatter, `reading-time`.
- `web/content/{blog,compare,best,glossary}/` + `web/content/authors.json`.
- Loader `web/src/lib/content.ts`: list/get by type, sorted by `updated`.
- Routes: `/blog`, `/blog/[slug]`, `/blog/category/[cluster]`, `/compare`, `/compare/[slug]`, `/best/[slug]`, `/glossary`, `/glossary/[slug]` with `generateStaticParams` + `generateMetadata`.
- MDX components: `TLDR`, `KeyTakeaways`, `Analogy`, `ComparisonTable`, `FAQ` (emits FAQPage JSON-LD), `CTA`, `ChikooSays`, `Breadcrumbs` (emits BreadcrumbList).
- Article layout: H1, TL;DR, author box, "Last updated", table of contents, related posts (same cluster), CTA block. BlogPosting JSON-LD.
- Add 1 sample post per type so routes build.
- ✅ Done when: build passes, `/sitemap.xml` lists the sample pages, Rich Results Test passes on a sample post (Ansh checks).

**1.7 OG images**: `opengraph-image.tsx` for root, blog, compare, glossary (title + mascot, 1200×630).

**1.8 llms.txt + llms-full.txt** (05 §2). `llms-full.txt` generated at build from core pages + glossary.

**1.9 Navbar + Footer** with the new IA (02 §7). Breadcrumbs component.

**1.10 Analytics**: GA4 with cross-domain (`mrchikoo.com`, `learn.mrchikoo.com`), `cta_click` event with page slug. Env var `NEXT_PUBLIC_GA_ID`.

**1.11 App side (repo root)**
- ⚠️ SCOPE: noindex applies ONLY to the app project (repo root → learn.mrchikoo.com). NEVER add noindex / X-Robots-Tag / Disallow to the `web/` project (mrchikoo.com). All blog, compare, best, glossary and core pages on mrchikoo.com MUST be indexable.
- On first load, save `utm_*`, `ref`, `name` query params to localStorage; on signup write them to the profile (add nullable columns `signup_source`, `signup_ref` via a Supabase migration — show SQL, don't run against prod without Ansh's OK).
- Add a `/signup` route that opens the auth screen in signup mode (if it doesn't exist), prefills name if provided.
- noindex: add `<meta name="robots" content="noindex">` to `index.html` by default; for `/signup` swap to `index,follow` at runtime AND add a Vercel `headers` rule giving `X-Robots-Tag: noindex` for all paths except `/signup`. `/verify/*` must stay noindex.
- `public/robots.txt` for learn.mrchikoo.com: `User-agent: * / Allow: /` (crawl allowed so noindex is seen) + no sitemap.
- Legal links in the app point to `https://mrchikoo.com/privacy` etc.
- Check `api/index.js` reference to `https://chikoo.ai` — ask Ansh if this domain is owned; if not, replace with mrchikoo.com.

**1.12 [OWNER] checklist** (print this for Ansh):
- Vercel: project A (root `web`) → domains `mrchikoo.com` + `www` redirect; project B (repo root) → `learn.mrchikoo.com`.
- DNS records at the registrar.
- Supabase Auth Site URL + redirect URLs → learn.mrchikoo.com.
- Google OAuth origins/redirects → learn.mrchikoo.com.
- Payment gateway URLs/webhooks.
- Google Search Console (Domain property) + submit sitemap. Bing Webmaster Tools (import from GSC). IndexNow key.
- Vercel Firewall: make sure AI bots aren't blocked.

---

## Phase 2 — Money pages

Build each as a server-rendered page using the templates in 04-content-plan.md. Copy must follow the honesty rules in README.md. Leave clear `TODO(ansh):` markers where facts are needed (founder names, company name, city, real numbers).

- 2.1 `/ai-test` — Quiz + FAQPage schema; 3 sample questions with answers revealed on click (content still in HTML).
- 2.2 `/ai-certificate` — sample certificate image, what it is / isn't, verification explained, "Add to LinkedIn" steps, Offer ₹9.
- 2.3 `/learn-ai` hub + `/learn-ai/for-kids`, `/for-teens`, `/for-college-students`.
- 2.4 `/parents` — safety, data handling, parental consent, screen-time approach, contact.
- 2.5 `/pricing`, `/about` (AboutPage + Person schema), `/faq`, `/certificate-verification` (input ID → redirect to `learn.mrchikoo.com/verify/<id>`).
- 2.6 `/privacy`, `/terms`, `/refund-policy`, `/contact` — move/copy from the app if they exist there.
- 2.7 `/compare/chikoo-vs-codingal`, `/compare/chikoo-vs-brightchamps` — Ansh must verify competitor facts (price, format) from their sites with a date before publishing; Claude Code leaves `TODO(verify)` on every competitor fact.
- 2.8 `/best/ai-learning-apps-for-students-india`, `/best/free-ai-courses-for-students` — disclosure line at top, ItemList schema.

✅ Phase 2 done when: all pages in sitemap, each has unique title/description/canonical/OG image, JSON-LD validates, Lighthouse SEO = 100 and mobile Performance ≥ 85 on `/`, `/ai-test`, one blog post.

---

## Phase 3 — Content (ongoing)

- 3.1 Glossary: create 50 term files from the list in 03 (start by pulling analogies/myth content from the app's lesson data in `src/data/` and `src/features/`).
- 3.2 Blog posts per the 12-week calendar in 04. Claude Code can draft; Ansh reviews every fact and adds voice before `published` is set.
- 3.3 Script `web/scripts/content-audit.ts`: flags posts with missing TL;DR, < 3 internal links, missing FAQ, `updated` older than 6 months, title > 60 chars, description outside 140–160.
- 3.4 IndexNow ping script on deploy for changed URLs.

## Phase 4 — Off-site + AEO tracking

Mostly Ansh's work (see 05 §5–6). Claude Code can:
- 4.1 Create `seo-aeo-plan/aeo-tracker.csv` with the 10 prompts × 6 engines template.
- 4.2 Add a GA4 custom channel group definition note for AI assistant referrers.
- 4.3 Change certificate share text in the app to link `https://mrchikoo.com/ai-certificate?ref=share`.
