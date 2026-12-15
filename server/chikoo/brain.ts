// Chikoo Talk — P1: brain loader + validator + compiler.
// Zero runtime dependencies (no gray-matter). Windows-safe (CRLF / BOM handled).
import { createHash } from 'node:crypto';
import { readFile, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

export interface BrainConfig {
  models: { turn: string; tts: string; ttsFallback: string };
  limits: {
    maxWords: number;
    maxReexplains: number;
    dailyTurnCap: number;
    maxBrainTokens: number;
  };
}

export const DEFAULT_BRAIN_CONFIG: BrainConfig = {
  models: {
    turn: 'gemini-3.5-flash-lite',
    tts: 'gemini-3.8-flash-lite-tts',
    ttsFallback: 'gemini-3.8-flash-tts',
  },
  limits: { maxWords: 45, maxReexplains: 2, dailyTurnCap: 200, maxBrainTokens: 30000 },
};

export type FrontmatterValue = string | number | string[];

export interface KnowledgeNote {
  path: string;
  topic: string;
  unit: number;
  lesson: number;
  keywords: string[];
  tokens: number;
}

export interface BrainFileInfo {
  path: string;
  kind: 'core' | 'example' | 'knowledge';
  tokens: number;
}

export interface CompiledBrain {
  ok: boolean;
  prefix: string; // stable text sent as the cached prefix
  hash: string; // short sha256 of prefix
  tokenEstimate: number;
  files: BrainFileInfo[];
  notes: KnowledgeNote[];
  warnings: string[];
  errors: string[];
  config: BrainConfig;
}

const CORE_FILES = ['persona.md', 'teaching-loop.md', 'safety.md'] as const;
const REQUIRED_SECTIONS = ['## Simple definition', '## Examples', '## Check questions'];

/** Rough token estimate. Hinglish tokenizes worse than English, so be conservative (~3 chars/token). */
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 3);
}

function normalize(raw: string): string {
  return raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
}

function parseValue(v: string): FrontmatterValue {
  const s = v.trim();
  if (s.startsWith('[') && s.endsWith(']')) {
    return s
      .slice(1, -1)
      .split(',')
      .map((x) => x.trim().replace(/^["']|["']$/g, ''))
      .filter(Boolean);
  }
  if (/^-?\d+$/.test(s)) return Number(s);
  return s.replace(/^["']|["']$/g, '');
}

export function parseFrontmatter(raw: string): {
  data: Record<string, FrontmatterValue>;
  body: string;
  hasFrontmatter: boolean;
} {
  const text = normalize(raw);
  if (!text.startsWith('---\n')) return { data: {}, body: text, hasFrontmatter: false };
  const end = text.indexOf('\n---', 4);
  if (end === -1) return { data: {}, body: text, hasFrontmatter: false };
  const data: Record<string, FrontmatterValue> = {};
  for (const line of text.slice(4, end).split('\n')) {
    const i = line.indexOf(':');
    if (i <= 0 || line.trimStart().startsWith('#')) continue;
    data[line.slice(0, i).trim()] = parseValue(line.slice(i + 1));
  }
  const body = text.slice(end + 4).replace(/^\n/, '');
  return { data, body, hasFrontmatter: true };
}

async function readIfExists(path: string): Promise<string | null> {
  try {
    return normalize(await readFile(path, 'utf8'));
  } catch (e: any) {
    if (e?.code === 'ENOENT') return null;
    throw e;
  }
}

async function listMd(dir: string): Promise<string[]> {
  try {
    const names = await readdir(dir);
    return names.filter((n) => n.toLowerCase().endsWith('.md')).sort();
  } catch (e: any) {
    if (e?.code === 'ENOENT') return [];
    throw e;
  }
}

function isPosInt(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n > 0;
}

function parseConfig(raw: string | undefined, errors: string[]): BrainConfig {
  if (raw === undefined) return DEFAULT_BRAIN_CONFIG;
  try {
    const j = JSON.parse(raw);
    const cfg: BrainConfig = {
      models: { ...DEFAULT_BRAIN_CONFIG.models, ...(j.models ?? {}) },
      limits: { ...DEFAULT_BRAIN_CONFIG.limits, ...(j.limits ?? {}) },
    };
    for (const [k, v] of Object.entries(cfg.limits)) {
      if (!isPosInt(v)) errors.push(`brain.config.json: limits.${k} positive integer hona chahiye`);
    }
    return cfg;
  } catch {
    errors.push('brain.config.json: valid JSON nahi hai');
    return DEFAULT_BRAIN_CONFIG;
  }
}

export function defaultBrainDir(): string {
  return resolve(process.env.CHIKOO_BRAIN_DIR || join(process.cwd(), 'chikoo-brain'));
}

/** Pure brain compiler operating on an in-memory map of relative path -> file content. */
export function compileBrainFromMap(rawFiles: Record<string, string>): CompiledBrain {
  const errors: string[] = [];
  const warnings: string[] = [];
  const files: BrainFileInfo[] = [];
  const notes: KnowledgeNote[] = [];
  const parts: string[] = [];

  const normalized = new Map<string, string>();
  for (const [k, v] of Object.entries(rawFiles)) {
    if (typeof v === 'string') {
      normalized.set(k.replace(/\\/g, '/').replace(/^\/+/, ''), normalize(v));
    }
  }

  const config = parseConfig(normalized.get('brain.config.json'), errors);

  const add = (rel: string, kind: BrainFileInfo['kind'], body: string) => {
    parts.push(`=== FILE: ${rel} ===\n${body.trim()}\n`);
    files.push({ path: rel, kind, tokens: estimateTokens(body) });
  };

  // 1. Core files (fixed order => stable cache prefix)
  for (const name of CORE_FILES) {
    const txt = normalized.get(name);
    if (txt === undefined) errors.push(`${name}: file missing`);
    else if (!txt.trim()) errors.push(`${name}: file khaali hai`);
    else add(name, 'core', txt);
  }

  // 2. Example bank
  const exampleKeys = [...normalized.keys()]
    .filter((k) => /^examples\/[^/]+\.md$/i.test(k))
    .sort();
  for (const rel of exampleKeys) {
    const txt = normalized.get(rel) ?? '';
    if (!txt.trim()) warnings.push(`${rel}: khaali hai, skip kiya`);
    else add(rel, 'example', txt);
  }

  // 3. Knowledge notes
  const seenTopics = new Map<string, string>();
  const knowledgeKeys = [...normalized.keys()]
    .filter((k) => /^knowledge\/[^/]+\.md$/i.test(k))
    .sort();
  if (knowledgeKeys.length === 0) warnings.push('knowledge/ mein koi note nahi mila');
  for (const rel of knowledgeKeys) {
    const raw = normalized.get(rel) ?? '';
    const { data, body, hasFrontmatter } = parseFrontmatter(raw);
    if (!hasFrontmatter) {
      errors.push(`${rel}: frontmatter (--- ... ---) missing`);
      continue;
    }
    const topic = typeof data.topic === 'string' ? data.topic : '';
    if (!/^[a-z0-9][a-z0-9-]*$/.test(topic)) {
      errors.push(`${rel}: 'topic' lowercase-kebab-case hona chahiye (e.g. what-is-ai)`);
      continue;
    }
    if (!isPosInt(data.unit)) errors.push(`${rel}: 'unit' positive number hona chahiye`);
    if (!isPosInt(data.lesson)) errors.push(`${rel}: 'lesson' positive number hona chahiye`);
    const keywords = Array.isArray(data.keywords) ? data.keywords : [];
    if (keywords.length === 0) warnings.push(`${rel}: 'keywords' khaali/missing`);
    if (seenTopics.has(topic)) {
      errors.push(`${rel}: topic '${topic}' pehle se ${seenTopics.get(topic)} mein hai (duplicate)`);
      continue;
    }
    seenTopics.set(topic, rel);
    for (const sec of REQUIRED_SECTIONS) {
      if (!body.includes(sec)) warnings.push(`${rel}: section '${sec}' nahi mila`);
    }
    if (!body.trim()) {
      errors.push(`${rel}: body khaali hai`);
      continue;
    }
    add(rel, 'knowledge', raw);
    notes.push({
      path: rel,
      topic,
      unit: isPosInt(data.unit) ? data.unit : 0,
      lesson: isPosInt(data.lesson) ? data.lesson : 0,
      keywords,
      tokens: estimateTokens(raw),
    });
  }

  const prefix = parts.join('\n');
  const tokenEstimate = estimateTokens(prefix);
  const max = config.limits.maxBrainTokens;
  if (tokenEstimate > max) {
    warnings.push(
      `Brain ~${tokenEstimate} tokens hai, limit ${max}. Retrieval (v2) ka time aa gaya, ya notes chhote karo.`,
    );
  } else if (tokenEstimate > max * 0.8) {
    warnings.push(`Brain limit ke 80% ke paas hai (~${tokenEstimate}/${max} tokens).`);
  }

  const hash = createHash('sha256').update(prefix).digest('hex').slice(0, 12);
  return { ok: errors.length === 0, prefix, hash, tokenEstimate, files, notes, warnings, errors, config };
}

export async function compileBrain(dir: string = defaultBrainDir()): Promise<CompiledBrain> {
  const fileMap: Record<string, string> = {};

  const cfg = await readIfExists(join(dir, 'brain.config.json'));
  if (cfg !== null) fileMap['brain.config.json'] = cfg;

  for (const name of CORE_FILES) {
    const txt = await readIfExists(join(dir, name));
    if (txt !== null) fileMap[name] = txt;
  }

  for (const name of await listMd(join(dir, 'examples'))) {
    const txt = await readIfExists(join(dir, 'examples', name));
    if (txt !== null) fileMap[`examples/${name}`] = txt;
  }

  for (const name of await listMd(join(dir, 'knowledge'))) {
    const txt = await readIfExists(join(dir, 'knowledge', name));
    if (txt !== null) fileMap[`knowledge/${name}`] = txt;
  }

  return compileBrainFromMap(fileMap);
}

/** Payload for GET /api/chikoo/brain/status (admin only). Prefix text is intentionally NOT included. */
export async function getBrainStatus(dir?: string) {
  const b = await compileBrain(dir);
  return {
    ok: b.ok,
    hash: b.hash,
    tokenEstimate: b.tokenEstimate,
    maxBrainTokens: b.config.limits.maxBrainTokens,
    files: b.files,
    notes: b.notes.map(({ topic, unit, lesson, path, tokens }) => ({ topic, unit, lesson, path, tokens })),
    warnings: b.warnings,
    errors: b.errors,
  };
}

// Simple in-memory cache so the turn endpoint (P2) does not hit disk every request.
let cached: { dir: string; at: number; brain: CompiledBrain } | null = null;
export async function getCompiledBrain(opts: { dir?: string; ttlMs?: number } = {}): Promise<CompiledBrain> {
  const dir = opts.dir ?? defaultBrainDir();
  const ttl = opts.ttlMs ?? (process.env.NODE_ENV === 'production' ? 60_000 : 0); // dev = hot reload
  if (cached && cached.dir === dir && Date.now() - cached.at < ttl) return cached.brain;
  const brain = await compileBrain(dir);
  cached = { dir, at: Date.now(), brain };
  return brain;
}
