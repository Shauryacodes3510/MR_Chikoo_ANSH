# Content drafts (Track D) — copy only, `draft: true`

Drafts for the Phase 2 money pages on mrchikoo.com. MDX with frontmatter per `../04-content-plan.md`. Nothing here is published or wired into code. Move each file into `web/content/...` (or the page route) when the engine is ready, resolve its TODOs, set `published`/`updated`, then remove `draft: true`.

Every page follows the AEO rules in `../05-aeo-plan.md` §3: H1 = keyword/question, `<TLDR>` (40–60 words) right under it, question-style H2s answered in the first 1–2 sentences, tables/lists, full brand name "Mr Chikoo" in key sentences, 4–6 frontmatter FAQs rendered by `<FAQ />`, a "Last updated: TODO" line, and sources. HTML comments at the top of each file name the repo files the facts came from.

## Status (9 Dec 2026)

`about`, `ai-test`, `ai-certificate`, `learn-ai`, `parents`, `pricing` and `faq` are **published** as `web/content/pages/<slug>.mdx` (routes `/<slug>`). The files here now mirror the published copy; edit the published files. Remaining TODO(ansh) items live as `{/* TODO(ansh) */}` comments in those files. The compare / best-of drafts stay drafts.

## Drafts

| File | URL | Template | Primary keyword | CTA |
|---|---|---|---|---|
| `ai-test.mdx` | /ai-test | money page | free AI test for students | test |
| `ai-certificate.mdx` | /ai-certificate | money page | free AI certificate for students India | certificate |
| `learn-ai.mdx` | /learn-ai | hub | how to learn AI for beginners | app |
| `parents.mdx` | /parents | money page | is AI learning app safe for kids | test |
| `pricing.mdx` | /pricing | money page | Mr Chikoo price | test |
| `about.mdx` | /about | entity page | Mr Chikoo founder | app |
| `faq.mdx` | /faq | FAQ hub | Mr Chikoo FAQ | test |
| `compare-chikoo-vs-codingal.mdx` | /compare/chikoo-vs-codingal | B (comparison) | Chikoo vs Codingal | test |
| `compare-chikoo-vs-brightchamps.mdx` | /compare/chikoo-vs-brightchamps | B (comparison) | Chikoo vs BrightChamps | test |
| `best-ai-learning-apps-for-students-india.mdx` | /best/ai-learning-apps-for-students-india | C (best-of) | best AI learning app for students in India | test |

CTA links use `https://learn.mrchikoo.com/signup?utm_source=mrchikoo&utm_medium=landing&utm_campaign=<slug>&ref=<slug>` (written as an HTML comment next to each `<CTA />`).

Extra frontmatter used: `draft: true` on all; `lastChecked: 2026-12-09` on the 3 competitor pages (engine can show it as "Last checked").

## Where the facts came from

| Fact | Source in repo |
|---|---|
| 15 questions, ~7 min, unlimited retries, public verification ID (certificate at any score — see status note) | `web/src/components/HowItWorks.tsx`, `web/src/components/FAQSection.tsx` |
| 3 sample questions | `web/src/components/TestModal.tsx` (QUESTIONS[3], [5], [7]) |
| In-app test: 15 topics × 5 questions, 1 random per topic, shuffled options | `src/data/questionBank.ts`, `src/lib/buildTest.ts` |
| ₹9 one-time; Google Play in app, Razorpay on web | `src/lib/certificate.ts`, `server_payments.ts`, `src/lib/appPlatform.ts` |
| Certificate levels (Explorer / Maker / Master), "Issued by Mr Chikoo", PNG download, Insta story share | `src/lib/certificate.ts`, `src/components/certificate/*`, `src/lib/certificateExport.ts` |
| Verify page shows name, score, level, issue date — paid certs only | `src/components/certificate/VerifyCertificatePage.tsx`, `supabase/migrations/20261201_certificates_and_google_identity.sql` |
| 6 zones + XP | `web/src/components/ZonesSection.tsx` |
| App features (Battle Arena, Daily Quests, leagues, cookies, AI tutor) | `src/locales/index.ts`, `src/constants.ts`, `src/lib/seoRegistry.ts`, legal pages |
| Data collected, processors, no ads, no selling, deletion in 30 days | `src/components/legal/PrivacyPolicyPage.tsx` (v1.3) |
| Ages 10–18, under-18 parental consent, AI may make mistakes | `src/components/legal/TermsPage.tsx` |
| Refunds (7 days, 5–7 / 5–10 working days) | `src/components/legal/RefundPolicyPage.tsx` |
| Leap Startup former name, mission | `src/components/legal/AboutUsPage.tsx` |
| Brand, emails, support hours (legal name/address/phone empty) | `src/lib/businessInfo.ts` |
| Energy system | `src/constants.ts` (MAX_ENERGY 25), `src/lib/supabaseRewards.ts` |
| Rewards "coming soon" | `src/components/RewardsComingSoon.tsx` |
| Analogies: recipe vs chef; mango ice cream recommendations | `src/lib/seoRegistry.ts`; `src/components/LessonStudyHub.tsx` |
| Myth: "AI thinks/feels like a human"; narrow vs general AI | `src/lib/premiumChallengesGenerator.ts` (getAIMythFact), `src/lib/seoRegistry.ts` |

Lesson content (AnalogyCard / MythBuster / FunFact) is generated or loaded from the DB at runtime, so there is no static lesson bank in the repo to quote from beyond the files above.

## Consolidated TODO list

### TODO(ansh) — decisions / facts only you can give

**Cross-cutting (affect several pages — decide once):**
1. ~~**Certificate rule conflict.**~~ **RESOLVED (owner, Dec 2026):** free test; every score can get the ₹9 certificate; levels 80%+ AI Master, 50–79% AI Maker, below 50% AI Explorer; no pass mark; buy later from the profile; verify at learn.mrchikoo.com/verify/<id> (mrchikoo.com/verify/<id> redirects). All drafts updated. Old note: App (`src/lib/certificate.ts`) offers a certificate at every score with a level: <50% AI Explorer, 50–79% AI Maker, 80%+ AI Master. Landing (`web/src/components/TestModal.tsx`, FAQSection) says you need 12/15 to unlock. Drafts say "80% to earn the certificate". → ai-test, ai-certificate, faq, pricing, learn-ai, parents.
2. **Which test is "the" test?** Landing TestModal has a fixed 15-Q set (neural nets, RAG, RLHF…); app uses `questionBank.ts` (15 beginner topics). Topic table + sample questions must match the test students get after signup. → ai-test.
3. **Verify URL.** Code uses `https://mrchikoo.com/verify/<code>` (`CERTIFICATE_VERIFY_BASE`); brief says `learn.mrchikoo.com/verify/<id>`. Pick final + redirect old. → ai-certificate, faq.
4. **Age range.** Legal pages: 10–18. SEO plan: 13–24. → ai-test, parents, faq, both compare pages.
5. **Brand/legal name.** Repo mixes "Mr Chikoo", "Mr. Chikoo", "Chikoo", "Chikoo AI Learning Labs", "Chikoo AI Learning Platform". Pick one brand + one legal name. → about (also fix FAQSection issuer text).
6. **Public support / corrections email.** Code has `shauryatalks25@gmail.com` and `support@chikoo.ai`. → parents, about, faq, both compare pages, best-of.
7. **Languages actually live.** About page: Hinglish + Marathi; `languages.ts` lists 17 UI languages. → learn-ai, compare-codingal.
8. **iOS app?** → faq, best-of (Mr Chikoo cons).
9. Old landing copy in `src/components/landing/FAQSection.tsx` / `WhatsTheDeal.tsx` says "100% free… no pay to unlock certificate traps" — contradicts ₹9. Not used in drafts; fix or delete that copy. (Also landing share text says "win gifts" and GiftsMarquee shows MacBook/iPad — conflicts with honesty rule 2.)

**Per file:**
- `ai-test.mdx`: (1) certificate rule for the score table; (2) which test → topic table; (3) swap sample questions if app bank differs; (4) age range.
- `ai-certificate.mdx`: (level titles + verify URL resolved) official certificate title for LinkedIn "Name" field (landing calls the test "Chikoo AI Mastery Test").
- `learn-ai.mdx`: confirm 6 zones match in-app worlds/units (curriculum is in DB); languages live; links to /glossary and /learn-ai/for-kids|for-teens|for-college-students once they exist.
- `parents.mdx`: age range; is there a parental consent / age check at signup (only found in school free-test form) — check DPDP Act 2023 with a lawyer; describe Gemini safety settings only if real; confirm "~5 minutes per lesson" and whether any parent dashboard / screen-time limit exists (none found → don't promise); keep gifts out; support email; final host for /delete-account.
- `pricing.mdx`: confirm nothing else is paid (refund policy mentions "paid plans"); confirm the "price of one samosa" reason wording; confirm no real-money purchase of cookies/gems.
- `about.mdx`: founder name(s), role, bio, LinkedIn, photo; team; founding year; city/state; registered legal name; founder story (3–5 sentences); mascot animal (About says otter, AI tutor greeting says 🐶); email; phone; address; social profile URLs (Organization `sameAs`). FAQ "Who made Mr Chikoo?" has founder/city TODO inside frontmatter.
- `faq.mdx`: iOS; age range; support email; decide whether `<FAQ />` on /faq should emit all Q&As as schema (engine).
- `compare-chikoo-vs-codingal.mdx`: age range; languages; corrections email.
- `compare-chikoo-vs-brightchamps.mdx`: age range; corrections email.
- `best-ai-learning-apps-for-students-india.mdx`: iOS (Mr Chikoo cons); corrections email.

### TODO(verify) — check on the provider's own site before publishing (all looked up 2026-12-09)

Found via web search on 9 Dec 2026; **none of these facts were confirmed by opening the page**. Open each URL, confirm or fix the fact, and replace the TODO with "checked <date>".

**`ai-certificate.mdx`**
- LinkedIn "Add licenses & certifications" menu names → https://www.linkedin.com/help/linkedin (search "Add licenses and certifications") (2 places: steps + Sources)

**`compare-chikoo-vs-codingal.mdx`** (15 markers)
- Live classes, 1:1/group format; teaching style; programme lengths (multi-month) → https://www.codingal.com/courses/
- AI & ML course focus → https://codingal.com/courses/ai-and-machine-learning
- Age range; free trial class; languages; app availability → https://www.codingal.com/ (+ Google Play)
- Pricing per session, varies by plan (add INR only if published) → https://www.codingal.com/pdfs/pricing-policy-document.pdf
- "STEM.org accredited AI & ML certificates" → https://www.codingal.com/courses/ai-code-101-for-kids/
- Whether Codingal certificates are non-degree (only state if their site says so)
- FAQ answer in frontmatter about Codingal per-session pricing (same URL as pricing)

**`compare-chikoo-vs-brightchamps.mdx`** (13 markers)
- Live classes, 1:1 + group; Gen AI focus; overall course list → https://brightchamps.com/courses/gen-ai-for-kids
- Intro course ages 8–12, 60-minute live sessions, creative AI projects → https://brightchamps.com/courses/gen-ai-for-kids/gen-ai-introduction
- India pricing (quote INR only if shown) → https://brightchamps.com/en-in/courses/gen-ai-for-kids
- Free trial class; teaching style → https://brightchamps.com/
- Certificate included with some packages → https://brightchamps.com/en-us/courses/gen-ai-for-kids/gen-ai-fundamentals-group
- App availability
- Frontmatter FAQs ("cheaper", "younger kids") restate these facts — keep in sync after verifying

**`best-ai-learning-apps-for-students-india.mdx`** (42 markers)
- Codingal: price model, free trial, live teacher, multi-month programmes, STEM.org certificates, cons → URLs as in Codingal list above
- BrightChamps: paid packages, free trial, 1:1/group, creative projects, cons → URLs as in BrightChamps list above
- Elements of AI: free, University of Helsinki + MinnaLearn, no coding, certificate, ~25+ hours → https://www.elementsofai.com/
- YUVA AI for ALL: free, IndiaAI Mission / MeitY, FutureSkills Prime enrolment, government certificate, age eligibility → https://www.futureskillsprime.in/course/yuva-ai-for-all/ and https://indiaai.gov.in/article/yuvaai-for-all-course
- AI For All (Intel + CBSE): free, launched 2021, ~4 hours, digital badges, Indian languages, **site may no longer be live** → https://ai-for-all.in/
- Code.org AI lessons: free, classroom-oriented, global audience — **nothing confirmed** → https://code.org/ai
- Frontmatter FAQs naming free courses/certificates — keep in sync after verifying
