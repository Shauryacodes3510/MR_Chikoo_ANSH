# Prompt to paste into Claude Code

Copy everything inside the box below into Claude Code (opened in the MR_Chikoo repo).

```
You are implementing the SEO + AEO plan for Mr Chikoo. The full plan is in the folder `seo-aeo-plan/`.

## Step 1 — Read first (do not write code yet)
Read ALL of these files completely before doing anything:
- seo-aeo-plan/README.md
- seo-aeo-plan/01-domain-split-architecture.md
- seo-aeo-plan/02-technical-seo.md
- seo-aeo-plan/03-keywords-and-page-map.md
- seo-aeo-plan/04-content-plan.md
- seo-aeo-plan/05-aeo-plan.md
- seo-aeo-plan/06-claude-code-tasks.md   ← this is the task list you execute

Also read `chikoo landing page/AGENTS.md` and the Next.js docs in `chikoo landing page/node_modules/next/dist/docs/` (this Next version has breaking changes — check Metadata API, sitemap.ts, robots.ts, opengraph-image, MDX before using them).

Then reply with a short summary of what you understood and your execution plan (which subagent does what). Wait for my "go".

## Scope for this run
Phase 0 + Phase 1 only (tasks 0.1 → 1.11 in 06-claude-code-tasks.md). Phase 2 pages: only DRAFT content (see Track D). Do NOT do Phase 3 or 4.

## Key rules (from the plan — never break these)
- Two hosts: `web/` (currently "chikoo landing page/") = mrchikoo.com = marketing + blog, MUST be fully indexable. Repo root = learn.mrchikoo.com = the app, noindex except /signup. /verify/* stays noindex.
- NEVER put noindex / X-Robots-Tag / Disallow on anything in `web/`.
- Play Store package is `com.learn.chikoo` (NOT com.mrchikoo.learn.twa).
- Do not change the Android project (`Webview_Chikoo/`), login flow, Play Billing, payments or lesson logic.
- Do not change how the landing page looks.
- Honesty rules in README.md: no prize promises, certificate is an independent Chikoo certificate (not government), no fake reviews/ratings/user numbers, competitor facts marked TODO(verify).
- Put `TODO(ansh):` wherever real facts are needed (founder name, company name, city, social links, GA ID).
- Never commit `.env`. Never push. Never deploy. Never run SQL against Supabase — only write migration files and show them to me.

## How to use subagents (work in parallel, but safely)
Work on a new git branch `seo-setup`.

**Stage A — main agent alone, sequential (everything else depends on it):**
- 0.1 Play Store link fix
- 0.2 Make home page.tsx a server component (client wrapper for state)
- 0.3 + 0.4 Honest metadata, remove html2canvas from marketing layout
- 1.1 Rename "chikoo landing page" → "web", rename/convert images
- 1.2 Create web/src/lib/site.ts, seo.ts, cta.ts and web/src/components/JsonLd.tsx
Run `npm run build` in web/. Commit. Then start Stage B.

**Stage B — launch these 4 subagents IN PARALLEL. Each one owns its own files only; it must not edit files owned by another track.**

- **Track A — "web-seo-plumbing"** (tasks 1.3, 1.4, 1.5, 1.7, 1.8, 1.9, 1.10)
  Owns: web/src/app/layout.tsx, web/src/app/page.tsx, web/src/app/sitemap.ts, web/src/app/robots.ts, web/src/app/opengraph-image.*, web/public/llms.txt, web/src/components/Navbar.tsx, Footer.tsx, Hero.tsx, HowItWorks.tsx, BottomCTA.tsx, TestModal.tsx, FAQSection.tsx, web/src/data/faqs.ts, analytics component.
  Sitemap must import a `getAllContentUrls()` function from web/src/lib/content.ts — if Track B hasn't created it yet, stub the import and note it.

- **Track B — "web-content-engine"** (task 1.6, plus llms-full.txt generator from 1.8)
  Owns: web/content/**, web/src/lib/content.ts, web/src/components/mdx/**, web/src/app/blog/**, web/src/app/compare/**, web/src/app/best/**, web/src/app/glossary/**, their opengraph-image files, web/scripts/**, MDX config in next.config.ts and package.json deps.
  Must export `getAllContentUrls()` from content.ts. 1 sample file per content type.

- **Track C — "app-side"** (task 1.11) — works ONLY in the repo root app, never in web/.
  Owns: src/** (app), index.html, vercel.json (root), public/robots.txt (root), supabase/migrations/** (new file only, do not run).
  Must re-test that the Android flow (`?source=android`, `chikoo_app_source`, Play Billing bridge) still works logically after the UTM changes.

- **Track D — "content-drafts"** (Phase 2 copy only, NO code)
  Writes drafts as MDX/markdown into `seo-aeo-plan/drafts/` for: /ai-test, /ai-certificate, /learn-ai, /parents, /pricing, /about, /faq, /compare/chikoo-vs-codingal, /compare/chikoo-vs-brightchamps, /best/ai-learning-apps-for-students-india.
  Follow templates in 04-content-plan.md and AEO rules in 05-aeo-plan.md (TL;DR first 40–60 words, question H2s, FAQ). Use real app content from src/ (lessons, analogies, FAQ) for facts about Chikoo. Mark every competitor fact `TODO(verify)` with the source URL to check. Mark missing facts `TODO(ansh)`.

**Stage C — main agent, after all 4 finish:**
1. Merge/resolve, wire Track A's sitemap to Track B's getAllContentUrls().
2. Run `npm run build` in web/ AND in repo root. Fix errors.
3. Run checks:
   - `grep -rn "com.mrchikoo.learn.twa"` → no Play Store links
   - `grep -rni "noindex" web/` → nothing (except comments)
   - server HTML of / contains the FAQ text (view-source / curl the built page)
   - /robots.txt, /sitemap.xml, /llms.txt, /blog, one sample post, /glossary, /compare load locally
4. One commit per task where possible (message = task number).
5. Final report to me in simple points:
   - what changed, file by file group
   - anything you could NOT do and why
   - all TODO(ansh) and TODO(verify) items in one list
   - the [OWNER] checklist from task 1.12 as step-by-step instructions (Vercel, DNS, Supabase Auth URLs, Google OAuth, payment URLs, Search Console, Bing, Vercel Firewall) — remind me: update Supabase + Google OAuth BEFORE deploying.
   - the Supabase migration SQL for me to review

Then STOP and wait for me to check everything before any Phase 2 page building.
```
