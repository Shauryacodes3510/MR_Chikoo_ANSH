# 04 — Content Plan

## Content engine (code)

- Content lives in the repo as MDX: `web/content/blog/*.mdx`, `web/content/compare/*.mdx`, `web/content/best/*.mdx`, `web/content/glossary/*.mdx`.
- Frontmatter (all types):

```yaml
title: "How Does ChatGPT Work? Explained for Students"
description: "ChatGPT predicts the next word using a large language model..."  # 140–160 chars
slug: how-does-chatgpt-work
cluster: ai-basics            # ai-basics | school | careers | parents | test-cert
primaryKeyword: how does chatgpt work
author: ansh                  # key into web/content/authors.json
published: 2026-12-15
updated: 2026-12-15
reviewedBy: ""               # optional: teacher / expert reviewer
faqs:
  - q: "Is ChatGPT safe for students?"
    a: "..."
cta: test                     # test | certificate | app
```

- Shared MDX components: `<TLDR>`, `<KeyTakeaways>`, `<Analogy>`, `<ComparisonTable>`, `<FAQ>` (auto JSON-LD), `<CTA variant="test" />`, `<ChikooSays>` (mascot callout — brand voice).
- Authors file with name, role, photo, bio, links (LinkedIn) → shown on every post + `/about#team`.

## Templates

### A. Blog / explainer (Cluster D/E/F)
1. **H1** = the question (`How Does ChatGPT Work?`)
2. **TL;DR box** — 40–60 words, a complete direct answer. (This is the line answer engines quote.)
3. Key takeaways — 3–5 bullets
4. Body — H2s phrased as the follow-up questions people ask (`Does ChatGPT think like a human?`), each H2 opens with a 1–2 sentence answer, then detail
5. An analogy box (Chikoo style)
6. A small table or diagram where it fits
7. "Try it yourself" mini-activity → CTA to the free AI test
8. FAQ (4–6 Qs) → FAQPage schema
9. Sources (link to primary sources: OpenAI/Google docs, CBSE, research)
10. Author box + "Last updated" date

Length: as long as needed to answer fully, usually 900–1,800 words. No filler intros.

### B. Comparison page (`/compare/chikoo-vs-x`)
1. H1: `Mr Chikoo vs Codingal: Which Is Better for Learning AI in 2026?`
2. **Quick verdict** (50–80 words): who should pick which. Be fair — e.g. "Pick Codingal if you want live teacher-led coding classes; pick Chikoo if you want to start free, learn on your phone in 5-minute games, and get a quick AI certificate."
3. Comparison table: format (live vs self-paced), age, price (with "checked on <date>" and source link), time commitment, certificate, languages, free option, app availability
4. Sections: Teaching style · Price · Certificate · Who it's best for
5. FAQ
6. CTA
7. "Last checked" date, and a line inviting the competitor to send corrections (contact email).

Rules: only facts from the competitor's public site; no logos without permission; never disparage. Refresh quarterly.

### C. Best-of / listicle (`/best/*`)
- H1 with year: `7 Best AI Learning Apps for Students in India (2026)`
- Intro states selection criteria (free option, age fit, gamified, certificate, Indian pricing)
- Summary table first (Name · Best for · Price · Free?)
- One section per product with: best for, pros, cons, price, link
- Chikoo can be listed — disclose "We make Mr Chikoo" at the top. Rank honestly; listing Chikoo as "Best for: quick free start + certificate" is more believable than "#1 overall".
- ItemList + FAQPage schema.

### D. Glossary term
- H1: `What Is a Large Language Model (LLM)?`
- One-sentence definition (bold) → simple explanation → Chikoo analogy → example → "Related terms" links → CTA. 150–400 words.

## 12-week calendar (2–3 pieces/week)

| Week | Pieces |
|---|---|
| 1 | (Phase 1 setup — no content) |
| 2 | /ai-test · /ai-certificate · /about |
| 3 | /learn-ai hub · /parents · /compare/chikoo-vs-codingal |
| 4 | Blog: How to learn AI as a student (step-by-step roadmap) · /best/ai-learning-apps-for-students-india · Glossary batch 1 (10 terms) |
| 5 | Blog: How does ChatGPT work? · Blog: What is prompt engineering (with 10 student prompts) · /compare/chikoo-vs-brightchamps |
| 6 | Blog: AI vs ML vs Deep Learning · Blog: 10 AI myths students believe · Glossary batch 2 (10) |
| 7 | Blog: CBSE AI subject 417 explained (Class 9–10) · Blog: Is AI safe for kids? A parent's guide · /best/free-ai-courses-for-students |
| 8 | Blog: 15 everyday things that use AI · Blog: How to add an AI certificate to LinkedIn · Glossary batch 3 (10) |
| 9 | Blog: AI project ideas for school students · Blog: What is AI hallucination (and how to catch it) · /alternatives/codingal-alternatives |
| 10 | Blog: Using AI for homework the right way · Blog: AI careers after 12th · Glossary batch 4 (10) |
| 11 | Blog: CBSE AI 843 explained (Class 11–12) · /best/ai-courses-for-kids · Glossary batch 5 (10) |
| 12 | **Refresh week:** update top 10 pages with Search Console queries, add FAQs for queries you're showing for but not answering |

## Quality bar (every piece)

- Written or edited by a real person; AI drafts are fine but must be checked for facts and given Chikoo's voice (fun, a bit savage, never mean).
- One original element per piece: a Chikoo analogy, an in-app stat (e.g. "students who took our test most often miss the question on X" — only real data), a screenshot, a mini activity.
- Every fact that can change (prices, syllabus, policies) has a source link and a checked date.
- No keyword stuffing; primary keyword in H1, URL, title, first 100 words — that's enough.

## Distribution (each piece)

- Turn each blog post into: 1 Reel/Short (the reels pipeline in `reels/` can do this), 1 LinkedIn carousel, 1 WhatsApp-forwardable image. Link back to the post.
- Answer 1–2 matching Quora / Reddit (r/Indian_Academia, r/JEENEETards-type subs only where allowed) questions with a genuinely useful answer + link only when relevant.
