# Mr Chikoo — SEO + AEO Plan

Plan date: 9 Dec 2026. Written for Claude Code to implement, file by file.

## The big idea

Split the product into two hosts:

| Host | What lives there | Search engines |
|---|---|---|
| **mrchikoo.com** | Marketing site: landing page, blog, comparison pages, "best of" pages, glossary, about, parents, pricing, FAQ | **Index everything.** This is where all SEO + AEO traffic lands. |
| **learn.mrchikoo.com** | The app (current Vite SPA): signup/login, onboarding, test, lessons, certificate, payments | **Noindex** (except the signup page). Users come here only from CTAs, the Android app, or shared links. |

Every page on mrchikoo.com has one job: answer the searcher's question well, then push them to
`https://learn.mrchikoo.com/signup?utm_source=...` (free AI test → score → ₹9 certificate).

## Files in this folder (read in order)

| File | What it covers |
|---|---|
| `01-domain-split-architecture.md` | How to split the two hosts, DNS/Vercel, redirects, signup hand-off, things that will break |
| `02-technical-seo.md` | Metadata, sitemap, robots, schema (JSON-LD), Core Web Vitals, OG images, Search Console |
| `03-keywords-and-page-map.md` | Keyword clusters + every URL to build on mrchikoo.com |
| `04-content-plan.md` | Blog, comparison, "best of", glossary templates + 12-week publishing calendar |
| `05-aeo-plan.md` | Getting cited by ChatGPT, Gemini/AI Overviews, Perplexity, Claude: format, llms.txt, AI crawlers, off-site mentions, tracking |
| `06-claude-code-tasks.md` | **Ordered task list with acceptance criteria — hand this to Claude Code** |

## How to use with Claude Code

Open the repo in Claude Code and say:

> Read `seo-aeo-plan/README.md` and `seo-aeo-plan/06-claude-code-tasks.md`. Do Phase 0 and Phase 1 tasks one at a time. After each task, show me what changed and run the build.

Do phases in order. Phase 0 is fixes that are hurting you today.

## Roadmap at a glance

| Phase | When | Outcome |
|---|---|---|
| 0 — Fixes | Day 1–2 | Play Store link fixed, landing page indexable with real metadata |
| 1 — Foundation | Week 1 | Domain split live, sitemap/robots/schema, Search Console + Bing verified, blog engine ready |
| 2 — Money pages | Week 2–3 | /ai-test, /ai-certificate, /learn-ai, /parents, /about, /pricing, 2 comparison pages, 2 "best of" pages |
| 3 — Content engine | Week 3–12 | 2–3 posts/week, glossary (50 terms), more comparisons, monthly refresh |
| 4 — Off-site + AEO | Week 4 onward | YouTube Shorts / Reels with links, Reddit/Quora answers, listicle outreach, press, monthly AI-answer tracking |

## Honesty rules (apply to every page)

These matter for Google (E-E-A-T), for AI answer engines (they cross-check claims), and for parents' trust:

1. The certificate is an **independent student certificate by Chikoo**, not a government or university credential. Never imply Google / Ministry of Education endorsement unless there is a written partnership you can link to.
2. Rewards/prizes are **"coming soon"** until the reward rules are final. Do not promise MacBooks/iPads in SEO pages or schema.
3. Competitor facts (price, features, age range) must come from the competitor's own site, with the date checked, and be fair. No fake reviews, no fake ratings, no fake "students trained" numbers.
4. Never put `AggregateRating` / `Review` schema unless the reviews are real and shown on the page.
