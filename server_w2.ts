/**
 * World 2 ("Build Your Own Robot") API routes.
 *   POST /api/w2/rate-prompt  { prompt: string } -> { stars, parts, tip, praise, source: 'ai' }
 * The client has its own offline rater and uses it whenever this route fails.
 *
 * Lesson 1.8 "Ship It!" (kids publish their own project, see docs/WORLD2_PLAN.md 12.4):
 *   POST /api/w2/publish                       (logged in) create / update own project
 *   GET  /p/:slug                              the kid's page (full HTML)
 *   GET  /p/:slug/manifest.json, /p/:slug/icon.svg   Add to Home Screen
 *   GET  /api/w2/showcase?sort=new|popular&template=quiz
 *   GET|POST /api/w2/like/:slug
 *   GET  /api/admin/w2/projects?status=pending  (admin)
 *   POST /api/admin/w2/projects/:slug/status    (admin) { status }
 * Table public.w2_projects has RLS on and no policies: only this server (service role) reads/writes it.
 */
import type express from "express";
import crypto from "crypto";
import { GoogleGenAI, Type } from "@google/genai";
import { createAiRateLimiter } from "./src/lib/aiRateLimit";
import { redis } from "./src/lib/redis";
import {
  TEMPLATES,
  sanitizeProject,
  projectPersonalInfo,
  projectProblem,
  renderProjectHtml,
  themeOf,
  type W2ProjectData,
} from "./src/features/world2/projectKit";

type RateLimit = (req: express.Request, res: express.Response, maxRequests?: number) => Promise<boolean>;

export interface W2RouteDeps {
  /** Service-role Supabase client (null when the DB is not configured). */
  getSupabase: () => any;
  /** Same check as the /api/admin middleware (profiles.is_admin). */
  isAdmin: (req: express.Request) => Promise<boolean>;
  /** HMAC hash of the caller's IP (never the raw IP). */
  ipHash: (req: express.Request) => string;
}

const PART_KEYS = ["goal", "audience", "style", "content", "rules"] as const;

export function registerW2Routes(app: express.Express, checkAiRateLimit: RateLimit, deps?: W2RouteDeps) {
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

  if (deps) registerW2ProjectRoutes(app, deps);
}

// ─────────────────────────────────────────────────────────────────────────────
// Lesson 1.8 "Ship It!": published kid projects
// ─────────────────────────────────────────────────────────────────────────────

const STATUSES = ["private", "pending", "approved", "rejected", "removed"] as const;
type W2Status = (typeof STATUSES)[number];
const SLUG_ALPHABET = "abcdefghjkmnpqrstuvwxyz23456789"; // no 0/o, 1/l/i
const SLUG_RE = /^[a-z0-9]{4,16}$/;
const MAX_DATA_CHARS = 60_000;

// Page served at /p/:slug: kid content is escaped by projectKit; this CSP blocks every external load anyway.
const PAGE_CSP = [
  "default-src 'none'",
  "script-src 'unsafe-inline'",
  "style-src 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src data:",
  "media-src data: blob:",
  "connect-src 'self'",
  "manifest-src 'self'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'self'",
].join("; ");

function newSlug(): string {
  const bytes = crypto.randomBytes(8);
  let out = "";
  for (let i = 0; i < 8; i++) out += SLUG_ALPHABET[bytes[i] % SLUG_ALPHABET.length];
  return out;
}

function escapeHtml(s: string): string {
  return String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
}

/** JSON with sorted keys (jsonb does not keep key order). */
function stableJson(v: any): string {
  if (Array.isArray(v)) return `[${v.map(stableJson).join(",")}]`;
  if (v && typeof v === "object") {
    return `{${Object.keys(v).sort().filter(k => v[k] !== undefined).map(k => `${JSON.stringify(k)}:${stableJson(v[k])}`).join(",")}}`;
  }
  return JSON.stringify(v ?? null);
}

function firstHeader(v: string | string[] | undefined): string {
  return String(Array.isArray(v) ? v[0] : v || "").split(",")[0].trim();
}

function publicBaseUrl(req: express.Request): string {
  const proto = firstHeader(req.headers["x-forwarded-proto"]) || req.protocol || "https";
  const host = firstHeader(req.headers["x-forwarded-host"]) || req.get("host") || "mrchikoo.com";
  return `${proto}://${host}`;
}

/** Accent colour for the home-screen icon / manifest (customColor is already a safe CSS colour). */
function themeColor(p: W2ProjectData): string {
  return p.customColor || themeOf(p.theme).accent;
}

/** Small friendly page for resting / missing apps. */
function simplePage(emoji: string, title: string, body: string): string {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>${escapeHtml(title)}</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;background:#FFF7EC;color:#3b2a1a;text-align:center;padding:24px;box-sizing:border-box}
.c{max-width:360px}.e{font-size:72px;line-height:1}h1{font-size:24px;margin:16px 0 8px}p{font-size:16px;opacity:.8;margin:0 0 20px}
a{display:inline-block;background:#FF7A1A;color:#fff;text-decoration:none;font-weight:700;padding:12px 20px;border-radius:999px}
@media (prefers-color-scheme:dark){body{background:#1b1410;color:#f5e9dc}}</style></head>
<body><div class="c"><div class="e">${emoji}</div><h1>${escapeHtml(title)}</h1><p>${escapeHtml(body)}</p><a href="/showcase">See more apps by Chikoo kids 🦦</a></div></body></html>`;
}

function sendPageHeaders(res: express.Response) {
  res.setHeader("Content-Security-Policy", PAGE_CSP);
  res.setHeader("X-Robots-Tag", "noindex");
  res.setHeader("Referrer-Policy", "no-referrer");
  // Short cache: a kid who ships v2 should see it on the same link within seconds.
  res.setHeader("Cache-Control", "public, max-age=0, s-maxage=5, must-revalidate");
}

function registerW2ProjectRoutes(app: express.Express, deps: W2RouteDeps) {
  const { getSupabase, isAdmin, ipHash } = deps;
  const templateIds = new Set<string>(TEMPLATES.map(t => t.id));

  // Own limiters (separate keys from the AI limiter so likes never eat a kid's AI budget).
  const perMinute = createAiRateLimiter({ getRedis: () => redis as any, windowSeconds: 60 });
  const perDay = createAiRateLimiter({ getRedis: () => redis as any, windowSeconds: 86_400 });
  const perHour = createAiRateLimiter({ getRedis: () => redis as any, windowSeconds: 3_600 });

  async function limited(res: express.Response, checks: Promise<{ allowed: boolean }>[], msg: string): Promise<boolean> {
    const results = await Promise.all(checks);
    if (results.every(r => r.allowed)) return false;
    res.status(429).json({ error: "rate_limited", message: msg });
    return true;
  }

  async function getUserId(req: express.Request): Promise<string | null> {
    const auth = req.headers.authorization || "";
    if (!auth.startsWith("Bearer ")) return null;
    const token = auth.replace(/^Bearer\s+/i, "").trim();
    const sb = getSupabase();
    if (!sb || !token) return null;
    try {
      const { data, error } = await sb.auth.getUser(token);
      return !error && data?.user?.id ? data.user.id : null;
    } catch {
      return null;
    }
  }

  function readProject(row: any): W2ProjectData | null {
    try {
      return sanitizeProject(row?.data);
    } catch {
      return null;
    }
  }

  // ── POST /api/w2/publish ────────────────────────────────────────────────
  // body: { project: W2ProjectData, slug?: string, showcase?: boolean }
  // -> { slug, url, version, status }
  app.post("/api/w2/publish", async (req, res) => {
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: "db_unavailable", message: "Chikoo's server is napping. Try again soon! 🦦" });
    const userId = await getUserId(req);
    if (!userId) return res.status(401).json({ error: "login_required", message: "Log in first to ship your app! 🔐" });

    if (await limited(res, [
      perMinute.check(`w2pub:${userId}`, 6),
      perDay.check(`w2pub:${userId}`, 60),
    ], "Whoa, lots of launches! Wait a minute and try again. ⏳")) return;

    const body = req.body || {};
    const project: W2ProjectData = sanitizeProject(body.project ?? body); // never throws
    // Same filter as the client (projectKit): the reason is already kid-friendly.
    const pii = projectPersonalInfo(project);
    if (pii) return res.status(400).json({ error: "personal_info", message: pii });
    const problem = projectProblem(project);
    if (problem) return res.status(400).json({ error: "not_ready", message: problem });
    const dataJson = JSON.stringify(project);
    if (dataJson.length > MAX_DATA_CHARS) {
      return res.status(400).json({ error: "too_big", message: "Your app is a bit too big. Make some text shorter! ✂️" });
    }
    const showcase = body.showcase === true;
    const now = new Date().toISOString();
    const reqSlug = typeof body.slug === "string" ? body.slug.trim().toLowerCase() : "";

    try {
      if (reqSlug && SLUG_RE.test(reqSlug)) {
        const { data: row, error } = await sb
          .from("w2_projects")
          .select("id, user_id, status, version, data")
          .eq("slug", reqSlug)
          .maybeSingle();
        if (error) throw error;
        if (row) {
          if (row.user_id !== userId) {
            return res.status(403).json({ error: "not_owner", message: "This link belongs to someone else's app. 🙅" });
          }
          const cur = row.status as W2Status;
          const unchanged = stableJson(row.data) === stableJson(project);
          let status: W2Status;
          if (cur === "removed") status = "removed"; // taken down by an admin: stays down
          else if (showcase) status = cur === "approved" && unchanged ? "approved" : "pending"; // edits are checked again
          else status = cur === "rejected" ? "rejected" : "private";
          const version = (Number(row.version) || 1) + 1;
          const { error: upErr } = await sb
            .from("w2_projects")
            .update({ template: project.template, title: project.title, data: project, status, version, updated_at: now })
            .eq("id", row.id);
          if (upErr) throw upErr;
          return res.json({ slug: reqSlug, url: `${publicBaseUrl(req)}/p/${reqSlug}`, version, status });
        }
        // Unknown slug (e.g. a stale draft): fall through and create a new project.
      }

      const status: W2Status = showcase ? "pending" : "private";
      for (let attempt = 0; attempt < 5; attempt++) {
        const slug = newSlug();
        const { error: insErr } = await sb.from("w2_projects").insert({
          slug,
          user_id: userId,
          template: project.template,
          title: project.title,
          data: project,
          status,
          version: 1,
          created_at: now,
          updated_at: now,
        });
        if (!insErr) return res.json({ slug, url: `${publicBaseUrl(req)}/p/${slug}`, version: 1, status });
        if (insErr.code !== "23505") throw insErr; // 23505 = slug collision, try another
      }
      throw new Error("could not find a free slug");
    } catch (err: any) {
      console.error("[w2] publish failed:", err?.message || err);
      return res.status(500).json({ error: "publish_failed", message: "The rocket hit a cloud ☁️. Try again in a moment!" });
    }
  });

  // ── GET /p/:slug ────────────────────────────────────────────────────────
  app.get("/p/:slug", async (req, res) => {
    sendPageHeaders(res);
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    const slug = String(req.params.slug || "").toLowerCase();
    const notFound = () =>
      res.status(404).send(simplePage("🔍", "App not found", "This link doesn't go to any app. Check that you copied the full link!"));
    if (!SLUG_RE.test(slug)) return notFound();
    const sb = getSupabase();
    if (!sb) return res.status(503).send(simplePage("🦦", "Chikoo is napping", "Try again in a minute!"));
    try {
      const { data: row, error } = await sb
        .from("w2_projects")
        .select("status, version, likes, data")
        .eq("slug", slug)
        .maybeSingle();
      if (error) throw error;
      if (!row) return notFound();
      if (row.status === "removed" || row.status === "rejected") {
        res.setHeader("Cache-Control", "no-store");
        return res.status(410).send(simplePage("💤", "This app is resting 💤", "Its maker is working on something new. Come back later!"));
      }
      const project = readProject(row);
      if (!project) return notFound();
      const html = renderProjectHtml(project, {
        slug,
        version: Number(row.version) || 1,
        likes: Number(row.likes) || 0,
        likesUrl: `/api/w2/like/${slug}`,
        manifestUrl: `/p/${slug}/manifest.json`,
      });
      return res.status(200).send(html);
    } catch (err: any) {
      console.error("[w2] page failed:", err?.message || err);
      res.setHeader("Cache-Control", "no-store");
      return res.status(500).send(simplePage("🛠️", "Oops!", "Something went wrong. Try again in a minute."));
    }
  });

  // ── GET /p/:slug/manifest.json (Add to Home Screen) ─────────────────────
  app.get("/p/:slug/manifest.json", async (req, res) => {
    const slug = String(req.params.slug || "").toLowerCase();
    const sb = getSupabase();
    if (!SLUG_RE.test(slug) || !sb) return res.status(404).json({});
    try {
      const { data: row } = await sb.from("w2_projects").select("status, data").eq("slug", slug).maybeSingle();
      if (!row || row.status === "removed" || row.status === "rejected") return res.status(404).json({});
      const p = readProject(row);
      if (!p) return res.status(404).json({});
      const name = p.title || "My Chikoo App";
      const color = themeColor(p);
      res.setHeader("Cache-Control", "public, max-age=60");
      res.type("application/manifest+json").send(JSON.stringify({
        name,
        short_name: Array.from(name).slice(0, 12).join(""),
        start_url: `/p/${slug}`,
        scope: `/p/${slug}`,
        display: "standalone",
        background_color: themeOf(p.theme).bg,
        theme_color: color,
        icons: [{ src: `/p/${slug}/icon.svg`, sizes: "any", type: "image/svg+xml", purpose: "any" }],
      }));
    } catch {
      res.status(500).json({});
    }
  });

  // ── GET /p/:slug/icon.svg (home-screen icon: sticker on the theme colour) ─
  app.get("/p/:slug/icon.svg", async (req, res) => {
    const slug = String(req.params.slug || "").toLowerCase();
    const sb = getSupabase();
    let sticker = "🦦";
    let color = "#FF7A1A";
    if (SLUG_RE.test(slug) && sb) {
      try {
        const { data: row } = await sb.from("w2_projects").select("data").eq("slug", slug).maybeSingle();
        const p = row ? readProject(row) : null;
        if (p) {
          color = themeColor(p);
          if (p.sticker) sticker = String(p.sticker).slice(0, 8);
        }
      } catch { /* default icon */ }
    }
    res.setHeader("Content-Security-Policy", "default-src 'none'; style-src 'unsafe-inline'");
    res.setHeader("Cache-Control", "public, max-age=300");
    res.type("image/svg+xml").send(
      `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="112" fill="${color}"/>` +
      `<text x="256" y="330" font-size="260" text-anchor="middle">${escapeHtml(sticker)}</text></svg>`,
    );
  });

  // ── GET /api/w2/showcase?sort=new|popular&template=quiz&limit=60 ────────
  // -> { total, projects: [{ slug, template, title, maker: { name, age }, likes, version, created_at,
  //                          theme, customColor, font, sticker }] }
  app.get("/api/w2/showcase", async (req, res) => {
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: "db_unavailable" });
    const sort = req.query.sort === "popular" ? "popular" : "new";
    const template = String(req.query.template || "");
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 60));
    try {
      let q = sb
        .from("w2_projects")
        .select("slug, template, title, likes, version, created_at, data")
        .eq("status", "approved");
      if (templateIds.has(template)) q = q.eq("template", template);
      q = sort === "popular"
        ? q.order("likes", { ascending: false }).order("created_at", { ascending: false })
        : q.order("created_at", { ascending: false });
      const [{ data: rows, error }, { count, error: cErr }] = await Promise.all([
        q.limit(limit),
        sb.from("w2_projects").select("id", { count: "exact", head: true }).neq("status", "removed"),
      ]);
      if (error) throw error;
      if (cErr) throw cErr;
      const projects = (rows || []).map((r: any) => {
        const d = r.data || {};
        const m = d.maker || {};
        return {
          slug: r.slug,
          template: r.template,
          title: r.title,
          maker: { name: String(m.name || "").slice(0, 30), age: String(m.age ?? "").slice(0, 3) },
          likes: Number(r.likes) || 0,
          version: Number(r.version) || 1,
          created_at: r.created_at,
          theme: typeof d.theme === "string" ? d.theme : null,
          customColor: typeof d.customColor === "string" ? d.customColor : null,
          font: typeof d.font === "string" ? d.font : null,
          sticker: typeof d.sticker === "string" ? d.sticker : null,
        };
      });
      res.setHeader("Cache-Control", "public, max-age=0, s-maxage=30, stale-while-revalidate=60");
      res.json({ total: count || 0, projects });
    } catch (err: any) {
      console.error("[w2] showcase failed:", err?.message || err);
      res.status(500).json({ error: "showcase_failed" });
    }
  });

  // ── GET /api/w2/like/:slug -> { likes } ──────────────────────────────────
  app.get("/api/w2/like/:slug", async (req, res) => {
    const slug = String(req.params.slug || "").toLowerCase();
    const sb = getSupabase();
    if (!SLUG_RE.test(slug) || !sb) return res.status(404).json({ error: "not_found" });
    const { data: row } = await sb.from("w2_projects").select("likes, status").eq("slug", slug).maybeSingle();
    if (!row || row.status === "removed" || row.status === "rejected") return res.status(404).json({ error: "not_found" });
    res.setHeader("Cache-Control", "no-store");
    res.json({ likes: Number(row.likes) || 0 });
  });

  // ── POST /api/w2/like/:slug -> { likes } (per-IP limits, no login) ─────────
  app.post("/api/w2/like/:slug", async (req, res) => {
    const slug = String(req.params.slug || "").toLowerCase();
    const sb = getSupabase();
    if (!SLUG_RE.test(slug)) return res.status(404).json({ error: "not_found" });
    if (!sb) return res.status(503).json({ error: "db_unavailable" });
    const ip = ipHash(req);
    // A whole class can share one school IP, so the per-app limit is not 1.
    if (await limited(res, [
      perMinute.check(`w2like:${ip}`, 30),
      perHour.check(`w2like:${ip}:${slug}`, 20),
    ], "So much love! ❤️ Take a little break.")) return;
    try {
      const { data, error } = await sb.rpc("w2_project_like", { p_slug: slug });
      if (error) throw error;
      if (data === null || data === undefined) return res.status(404).json({ error: "not_found" });
      res.setHeader("Cache-Control", "no-store");
      res.json({ likes: Number(data) || 0 });
    } catch (err: any) {
      console.error("[w2] like failed:", err?.message || err);
      res.status(500).json({ error: "like_failed" });
    }
  });

  // ── Admin review (registered before the /api/admin middleware, so check here too) ──
  async function requireAdmin(req: express.Request, res: express.Response): Promise<boolean> {
    if (await isAdmin(req)) return true;
    res.status(403).json({ success: false, error: "Unauthorized: Admin access required" });
    return false;
  }

  // GET /api/admin/w2/projects?status=pending|approved|...|all
  // -> { projects: [{ slug, template, title, status, likes, version, created_at, updated_at, user_id, maker }] }
  app.get("/api/admin/w2/projects", async (req, res) => {
    if (!(await requireAdmin(req, res))) return;
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: "db_unavailable" });
    const status = String(req.query.status || "pending");
    try {
      let q = sb
        .from("w2_projects")
        .select("slug, template, title, status, likes, version, created_at, updated_at, user_id, data")
        .order("updated_at", { ascending: status === "pending" }) // oldest pending first
        .limit(200);
      if ((STATUSES as readonly string[]).includes(status)) q = q.eq("status", status);
      const { data: rows, error } = await q;
      if (error) throw error;
      res.setHeader("Cache-Control", "no-store");
      res.json({
        projects: (rows || []).map((r: any) => ({
          slug: r.slug,
          template: r.template,
          title: r.title,
          status: r.status,
          likes: r.likes,
          version: r.version,
          created_at: r.created_at,
          updated_at: r.updated_at,
          user_id: r.user_id,
          maker: r.data?.maker || null,
        })),
      });
    } catch (err: any) {
      console.error("[w2] admin list failed:", err?.message || err);
      res.status(500).json({ error: "list_failed" });
    }
  });

  // POST /api/admin/w2/projects/:slug/status { status } -> { slug, status }
  app.post("/api/admin/w2/projects/:slug/status", async (req, res) => {
    if (!(await requireAdmin(req, res))) return;
    const sb = getSupabase();
    if (!sb) return res.status(503).json({ error: "db_unavailable" });
    const slug = String(req.params.slug || "").toLowerCase();
    const status = String(req.body?.status || "");
    if (!SLUG_RE.test(slug)) return res.status(400).json({ error: "bad_slug" });
    if (!(STATUSES as readonly string[]).includes(status)) return res.status(400).json({ error: "bad_status" });
    try {
      const { data, error } = await sb
        .from("w2_projects")
        .update({ status, updated_at: new Date().toISOString() })
        .eq("slug", slug)
        .select("slug, status")
        .maybeSingle();
      if (error) throw error;
      if (!data) return res.status(404).json({ error: "not_found" });
      res.json(data);
    } catch (err: any) {
      console.error("[w2] admin status failed:", err?.message || err);
      res.status(500).json({ error: "status_failed" });
    }
  });
}
