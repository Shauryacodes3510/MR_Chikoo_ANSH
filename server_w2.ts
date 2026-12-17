/**
 * World 2 ("Build Your Own Robot") API routes.
 *   POST /api/w2/rate-prompt  { prompt: string } -> { stars, parts, tip, praise, source: 'ai' }
 * The client has its own offline rater and uses it whenever this route fails.
 */
import type express from "express";
import { GoogleGenAI, Type } from "@google/genai";

type RateLimit = (req: express.Request, res: express.Response, maxRequests?: number) => Promise<boolean>;

const PART_KEYS = ["goal", "audience", "style", "content", "rules"] as const;

export function registerW2Routes(app: express.Express, checkAiRateLimit: RateLimit) {
  app.post("/api/w2/rate-prompt", async (req, res) => {
    // A kid taps "Rate my prompt" a few times at most: keep the limit low.
    if (!(await checkAiRateLimit(req, res, 10))) return;
    const prompt = String(req.body?.prompt ?? "").trim().slice(0, 600);
    if (prompt.length < 3) return res.status(400).json({ error: "Prompt is empty" });

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return res.status(503).json({ error: "AI is not configured" });

    try {
      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `A student (age 10-14) wrote this prompt asking an AI to build a web page:\n"""${prompt}"""\n\nRate it.`,
        config: {
          systemInstruction:
            "You are Chikoo, a friendly otter coach who teaches kids to write prompts for AI website builders. " +
            "A great builder prompt has 5 parts: goal (what page it is), audience (who it is for), style (colours, look, mood), " +
            "content (what goes on the page), rules (must-haves, e.g. works on phones). " +
            "Mark a part true only if the prompt clearly says it. Be fair to kids: audience can be any group of people (guests, customers, fans, kids aged 10...); " +
            "rules include must/should/needs to, or a goal like 'so guests can scan a QR code and order'. " +
            "Give 1-5 stars (about 1 star per clear part, never 0). " +
            "praise: one short happy sentence about what is good (max 12 words). " +
            "tip: one short, concrete next step naming ONE missing or vague part with an example (max 16 words). " +
            "Use very simple English a 10-year-old understands. No markdown. " +
            "If the text is rude, unsafe or not a page request, give 1 star and a tip to describe a web page.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              stars: { type: Type.INTEGER },
              parts: {
                type: Type.OBJECT,
                properties: Object.fromEntries(PART_KEYS.map(k => [k, { type: Type.BOOLEAN }])),
                required: [...PART_KEYS],
              },
              praise: { type: Type.STRING },
              tip: { type: Type.STRING },
            },
            required: ["stars", "parts", "praise", "tip"],
          },
        },
      });
      const r = JSON.parse(response.text || "{}");
      const parts = Object.fromEntries(PART_KEYS.map(k => [k, !!r?.parts?.[k]]));
      res.json({
        stars: Math.min(5, Math.max(1, Math.round(Number(r.stars) || 1))),
        parts,
        praise: String(r.praise || "").slice(0, 120),
        tip: String(r.tip || "").slice(0, 160),
        source: "ai",
      });
    } catch (err: any) {
      console.error("[w2] rate-prompt failed:", err?.message || err);
      res.status(502).json({ error: "AI rating failed" });
    }
  });
}
