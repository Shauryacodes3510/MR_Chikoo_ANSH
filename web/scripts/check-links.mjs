#!/usr/bin/env node
/**
 * Internal link checker for mrchikoo.com. Runs after `next build` (npm "postbuild").
 *
 * Reads the prerendered HTML in .next/server/app/**.html, collects every internal
 * href (starting with "/"), and fails (exit 1) when an href has no matching built
 * page, route handler / metadata route, or file in public/.
 *
 * Ignored: /_next/*, pure #anchors, protocol-relative //host links, and paths that
 * next.config.ts serves from the app via its fallback rewrite (/verify/*, /signup, /login, /test, /app, /delete-account).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP_DIR = path.join(ROOT, ".next", "server", "app");
const PUBLIC_DIR = path.join(ROOT, "public");

const IGNORE = [/^\/_next\//, /^\/verify\/[^/]+$/, /^\/signup$/, /^\/login$/, /^\/test$/, /^\/app(\/|$)/, /^\/delete-account$/];
const ALWAYS_OK = ["/opengraph-image", "/robots.txt", "/sitemap.xml", "/llms.txt", "/llms-full.txt", "/favicon.ico"];

if (!fs.existsSync(APP_DIR)) {
  console.error(`[check-links] ${path.relative(ROOT, APP_DIR)} not found. Run \`next build\` first.`);
  process.exit(1);
}

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(full));
    else out.push(full);
  }
  return out;
}

const toRoute = (rel) => {
  const r = "/" + rel.split(path.sep).join("/");
  return r === "/index" ? "/" : r.replace(/\/index$/, "");
};

// 1. Known routes: prerendered pages (.html), route handlers / metadata routes (.body),
//    the prerender manifest, and public/ files.
const known = new Set(ALWAYS_OK);
const appFiles = walk(APP_DIR);
const htmlFiles = [];
for (const f of appFiles) {
  const rel = path.relative(APP_DIR, f);
  if (f.endsWith(".html")) {
    htmlFiles.push(f);
    known.add(toRoute(rel.slice(0, -".html".length)));
  } else if (f.endsWith(".body")) {
    known.add(toRoute(rel.slice(0, -".body".length)));
  }
}
const manifestPath = path.join(ROOT, ".next", "prerender-manifest.json");
if (fs.existsSync(manifestPath)) {
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  for (const r of Object.keys(manifest.routes ?? {})) known.add(r);
}
if (fs.existsSync(PUBLIC_DIR)) {
  for (const f of walk(PUBLIC_DIR)) known.add("/" + path.relative(PUBLIC_DIR, f).split(path.sep).join("/"));
}
// Error pages are not link targets.
known.delete("/_not-found");
known.delete("/_global-error");

// 2. Collect internal hrefs from every prerendered page.
const decode = (s) =>
  s.replace(/&amp;/g, "&").replace(/&#x2F;/gi, "/").replace(/&#39;/g, "'").replace(/&quot;/g, '"');

const broken = new Map(); // href → Set(pages)
let checked = 0;
for (const file of htmlFiles) {
  const page = toRoute(path.relative(APP_DIR, file).slice(0, -".html".length));
  if (page === "/_not-found" || page === "/_global-error") continue;
  const html = fs.readFileSync(file, "utf8");
  for (const m of html.matchAll(/\shref=(?:"([^"]*)"|'([^']*)')/g)) {
    const raw = decode(m[1] ?? m[2] ?? "");
    if (!raw.startsWith("/") || raw.startsWith("//")) continue;
    let p = raw.split("#")[0].split("?")[0];
    if (!p) continue;
    try {
      p = decodeURI(p);
    } catch {
      /* keep as is */
    }
    if (p.length > 1) p = p.replace(/\/+$/, "");
    if (IGNORE.some((re) => re.test(p))) continue;
    checked++;
    if (known.has(p)) continue;
    if (!broken.has(p)) broken.set(p, new Set());
    broken.get(p).add(page);
  }
}

console.log(`[check-links] ${htmlFiles.length} pages, ${checked} internal links checked, ${known.size} known routes.`);
if (broken.size) {
  console.error(`[check-links] ${broken.size} broken internal link(s):`);
  for (const [href, pages] of [...broken].sort()) {
    console.error(`  ${href}  ←  ${[...pages].sort().join(", ")}`);
  }
  process.exit(1);
}
console.log("[check-links] 0 broken links.");
