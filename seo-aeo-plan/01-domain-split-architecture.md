# 01 — Domain Split Architecture

## Current state (checked 9 Dec 2026)

- Repo root = **app** (Vite + React SPA, `vercel.json` rewrites everything to `index.html`, API at `/api`).
- `chikoo landing page/` = **marketing site** (Next.js App Router, Tailwind, framer-motion). Single page, `page.tsx` is `"use client"`.
- `src/lib/appPlatform.ts`: the Android WebView already opens `https://learn.mrchikoo.com/?source=android`. So the app is **already meant to live on learn.mrchikoo.com**. Do not move it.
- Android `applicationId` = `com.learn.chikoo` (Webview_Chikoo/app/build.gradle.kts).
- **Bug:** landing page `handleGetApp()` links to `id=com.mrchikoo.learn.twa` → wrong package → Play Store "not found". Must be `com.learn.chikoo`.
- `dist/.well-known/assetlinks.json` targets `com.learn.chikoo` — keep it served from learn.mrchikoo.com.
- `api/index.js` has `BUSINESS_INFO.siteUrl = "https://mrchikoo.com"`, and one reference to `https://chikoo.ai` — check whether that domain is owned; if not, remove it.

## Target setup

```
mrchikoo.com            → Vercel project A  (Next.js, folder: "chikoo landing page/")
www.mrchikoo.com        → 308 redirect to mrchikoo.com
learn.mrchikoo.com      → Vercel project B  (Vite app, repo root)
```

Recommended: rename folder `chikoo landing page/` → `web/` (spaces in paths break scripts). Set Vercel project A "Root Directory" = `web`.

## What goes where

| Path | Host |
|---|---|
| `/`, `/ai-test`, `/ai-certificate`, `/learn-ai/*`, `/blog/*`, `/compare/*`, `/best/*`, `/glossary/*`, `/about`, `/parents`, `/pricing`, `/faq`, `/privacy`, `/terms`, `/refund-policy`, `/contact` | mrchikoo.com |
| `/signup`, `/login`, `/onboarding`, `/test`, lessons, `/cert/*`, `/verify/:id`, `/api/*`, payments | learn.mrchikoo.com |

If legal pages (privacy/terms/refund) currently exist inside the app, **move canonical copies to mrchikoo.com** (Play Store + payment gateway reviewers and Google all like them on the main domain) and make the app link to them.

## Signup hand-off (marketing → app)

All CTAs on mrchikoo.com point to:

```
https://learn.mrchikoo.com/signup?utm_source=mrchikoo&utm_medium=<page-type>&utm_campaign=<slug>&ref=<slug>
```

- `page-type` = `home | blog | compare | best | glossary | landing`.
- App stores `utm_*` + `ref` in localStorage on first load (same pattern as `chikoo_app_source`) and writes them to the user's profile row on signup → you can see which SEO page produced signups.
- The current `TestModal` on the landing page: keep the 3-question teaser if you like, but the "continue" button must go to the learn signup URL above (with `utm_medium=home-test`).
- The name-preview certificate in the Hero is a good hook. Pass the typed name: `&name=<encoded>` so signup can prefill.

## Android app

- Get-App button: `https://play.google.com/store/apps/details?id=com.learn.chikoo&referrer=utm_source%3Dmrchikoo%26utm_medium%3D<page>`
- On Android browsers, show a small "Open in app / Get the app" bar on mrchikoo.com.
- Do **not** change the WebView start URL. Keep `assetlinks.json` on learn.mrchikoo.com.

## Indexing rules per host

**learn.mrchikoo.com**
- `robots.txt`: allow `/signup` only; disallow everything else. Actually simpler + safer: serve `X-Robots-Tag: noindex` on every route except `/signup`, and allow crawling (so Google can see the noindex).
- `/verify/:id` pages: **noindex**. They show students' names (and maybe photos) — many users are minors. Shareable link still works; it just won't appear in Google.
- Every app page's `<link rel="canonical">` (if any) must not point to mrchikoo.com pages.

**mrchikoo.com**
- Index all public pages. One canonical per page (absolute URL, no trailing slash, no query string).

## Redirect + cookie checklist

- [ ] `www` → apex 308.
- [ ] Old landing URLs (if the landing was previously deployed at another URL, e.g. a `*.vercel.app` domain) → 308 to mrchikoo.com. Add `noindex` on `*.vercel.app` preview deployments (Vercel does this for previews by default; check production alias).
- [ ] Supabase Auth → URL config: add `https://learn.mrchikoo.com/**` to redirect URLs; Site URL = `https://learn.mrchikoo.com`.
- [ ] Google OAuth client: authorised JS origins + redirect URIs include learn.mrchikoo.com.
- [ ] Payment gateway (web) webhook + return URLs on learn.mrchikoo.com. Business website field = mrchikoo.com.
- [ ] CORS on `/api` allows both origins if the marketing site ever calls the API (e.g. live counters).
- [ ] If you want "logged in" state on mrchikoo.com (e.g. show "Open app" instead of "Sign up"), set a non-sensitive cookie on `.mrchikoo.com` like `chikoo_logged_in=1`. Never share auth tokens across hosts.

## Analytics

- Same GA4 property on both hosts with cross-domain measurement (`mrchikoo.com`, `learn.mrchikoo.com`) so the session continues from blog post → signup.
- Key events: `cta_click` (with page slug), `sign_up`, `test_start`, `test_complete`, `certificate_purchase`.
