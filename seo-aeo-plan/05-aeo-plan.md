# 05 — AEO Plan (Answer Engine Optimization)

Goal: when a student or parent asks ChatGPT, Gemini / Google AI Overviews, Perplexity, Claude or Copilot things like
*"best app to learn AI for students in India"*, *"free AI certificate for students"*, *"how to learn AI as a beginner"* —
**Mr Chikoo is mentioned and linked**.

AEO = SEO basics + three extra things: (1) answers that are easy to lift, (2) a clear, consistent brand entity, (3) mentions on other sites the engines trust.

## 1. Let the AI crawlers in

- `robots.txt` on mrchikoo.com allows: OAI-SearchBot, ChatGPT-User, GPTBot, Claude-SearchBot, Claude-User, ClaudeBot, PerplexityBot, Perplexity-User, Google-Extended, Applebot-Extended, Bingbot (see 02-technical-seo.md).
- Check Vercel Firewall / bot protection isn't blocking them. Test with `curl -A "<UA>" -I`.
- All important text must be in server-rendered HTML. Many AI crawlers don't run JavaScript. (This is the main reason to fix the `"use client"` home page.)
- Bing Webmaster Tools + IndexNow: ChatGPT Search and Copilot use Bing's index heavily.

## 2. `llms.txt` + `llms-full.txt`

Add `web/public/llms.txt` (served at `https://mrchikoo.com/llms.txt`). Evidence that AI bots read it is weak, but it's cheap and helps agents/tools. Content:

```markdown
# Mr Chikoo

> Mr Chikoo (Mr.Chikoo - Learn AI) is a gamified AI-learning app for students in India (about 13–24). Students take a free 15-question AI test, learn AI concepts through short game-like lessons, and can buy a verified Chikoo AI certificate for ₹9 after scoring 80% or more. Web app: https://learn.mrchikoo.com. Android: Google Play (com.learn.chikoo).

## Key facts
- Free to start; certificate ₹9 (one-time).
- Certificate is an independent student certificate by Chikoo, not a government or university degree.
- Each certificate has a public verification ID.
- Made in India by <founder names / company>.

## Pages
- [Free AI test](https://mrchikoo.com/ai-test): what the test covers and how scoring works
- [AI certificate](https://mrchikoo.com/ai-certificate): price, verification, what it is and isn't
- [Learn AI](https://mrchikoo.com/learn-ai): beginner learning path
- [For parents](https://mrchikoo.com/parents): safety and data
- [Pricing](https://mrchikoo.com/pricing)
- [About](https://mrchikoo.com/about)
- [Blog](https://mrchikoo.com/blog)
- [Glossary](https://mrchikoo.com/glossary)
```

Generate `llms-full.txt` at build time = the text of the core pages + glossary (plain markdown).

## 3. Write so answers can be lifted

On every page:
- **First 40–60 words under the H1 answer the question fully.** No "In today's world…" intros.
- H2s = real follow-up questions, each answered in the first 1–2 sentences under it.
- Use lists, numbered steps and tables — engines quote these.
- Put facts in plain sentences with numbers: "The Chikoo AI test has 15 questions. You need 12 correct (80%) to unlock the certificate, which costs ₹9."
- Say the brand name in full in key sentences ("Mr Chikoo's AI test…") — pronouns don't get attributed.
- Visible "Last updated: <date>" on every page; really update it. Freshness matters a lot for AI answers.
- FAQ blocks with `FAQPage` schema on money pages, comparisons and posts.
- Cite primary sources. Pages with sources get trusted more.

## 4. Build the brand "entity"

Engines need to be sure who "Mr Chikoo" is. Make every place say the **same** facts (name, one-line description, founder, location, URL):

- `/about` page: who built it, when, where (city), why, contact, company/legal name, photos of the team. Founder `Person` schema with `sameAs` LinkedIn.
- `Organization` schema with `sameAs` → Play Store listing, Instagram, YouTube, LinkedIn page, X.
- Play Store listing description: first line matches the one-liner above, links to mrchikoo.com.
- Same one-liner in Instagram/YouTube/LinkedIn bios, Crunchbase, Product Hunt, Google Business Profile (if eligible).
- Name consistency: pick **"Mr Chikoo"** as the brand in text (app name can stay "Mr.Chikoo - Learn AI"). Today the code uses "Chikoo", "Mr Chikoo", "Chikoo - Learn AI", "Chikoo AI Learning Labs" — choose one brand name + one legal name and use them everywhere.

## 5. Get mentioned off-site (biggest lever for ChatGPT/Perplexity)

AI answers for "best X" questions mostly pull from third-party listicles, news, Reddit, Quora and YouTube — not from your own site. Plan:

| Channel | Action | Cadence |
|---|---|---|
| "Best AI apps/tools for students India" listicles | Find the top 20 ranking articles (Google + ask Perplexity which sources it cites). Email authors with a short pitch + free certificate codes for review | 5 pitches/week |
| Press / PR | Indian edtech + startup media; local newspaper "student builds AI app"-type story (founder story angle); DevFest/GDG talk mentions | 1/month |
| Reddit / Quora | Genuine helpful answers on "how to learn AI as a student", disclose you're the maker | 3/week |
| YouTube / Shorts / Reels | Explainer shorts from the reels pipeline; channel name "Mr Chikoo", description links | 3/week |
| Product Hunt, AlternativeTo, G2-style edu directories, Play Store | Listings with consistent description | one-time |
| Schools / colleges | Free AI test challenge for a class → school website/news mention | ongoing |
| Student ambassadors | Certificate shares on LinkedIn ("Verified by Mr Chikoo" + link to verification page on mrchikoo.com) | built into product |

Make the share text on the certificate link to `https://mrchikoo.com/ai-certificate?ref=share` (indexable, brand-building) rather than only the app.

## 6. Track AEO (monthly)

Make a sheet "AEO tracker". Every month, ask each engine these prompts (logged out / fresh chat), record: mentioned? linked? which source was cited?

1. best app to learn AI for students in India
2. free AI certificate for students
3. how can a class 10 student learn AI
4. gamified app to learn AI like Duolingo
5. Codingal alternatives
6. is Mr Chikoo legit
7. what is Mr Chikoo
8. free AI test for students online
9. best AI course for kids in India
10. how to learn AI on my phone

Engines: ChatGPT (search on), Gemini, Google AI Overview/AI Mode, Perplexity, Claude, Copilot.

Also track:
- GA4 referrals from `chatgpt.com`, `perplexity.ai`, `gemini.google.com`, `copilot.microsoft.com`, `claude.ai` (create a channel group "AI assistants").
- Search Console: impressions/clicks for brand + clusters.
- Server/Vercel logs: hits from AI bot user agents.

## 7. What not to do

- No fake reviews, fake "trusted by 1,00,000 students", or self-written "news" on dev.to/Medium pretending to be independent. Engines and Google are increasingly discounting this, and it can hurt the brand with parents.
- No hidden text or "prompt injection" text aimed at AI crawlers.
- No mass auto-generated pages with thin content.
