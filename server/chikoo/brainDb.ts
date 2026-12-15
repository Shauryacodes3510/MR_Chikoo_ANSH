// Chikoo Talk — P8: DB-backed brain storage, caching, publish, and rollback.
import type { SupabaseClient } from '@supabase/supabase-js';
import { readFile, readdir } from 'node:fs/promises';
import { join } from 'node:path';
import {
  compileBrainFromMap,
  defaultBrainDir,
  getCompiledBrain,
  type CompiledBrain,
} from './brain';

export type BrainFileMap = Record<string, string>;

export interface BrainVersionSummary {
  version: number;
  summary: string | null;
  created_at: string;
}

export interface AdminBrainState {
  source: 'db' | 'disk';
  publishedVersion: number;
  files: BrainFileMap;
  compiled: {
    ok: boolean;
    tokenEstimate: number;
    warnings: string[];
    errors: string[];
  };
  versions: BrainVersionSummary[];
}

export type BrainMutationResult =
  | {
      ok: true;
      version: number;
      compiled: AdminBrainState['compiled'];
    }
  | {
      ok: false;
      status: number;
      error: string;
      errors?: string[];
    };

const BRAIN_ROW_ID = 'default';
const DEFAULT_DB_CACHE_TTL_MS = 60_000;

let dbCache: { at: number; brain: CompiledBrain } | null = null;

/** Clears the in-memory DB brain cache (called on publish/rollback). */
export function invalidateBrainCache(): void {
  dbCache = null;
}

function normalizeBrainFiles(raw: unknown): BrainFileMap | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return null;
  const out: BrainFileMap = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (typeof v !== 'string') return null;
    const key = k.replace(/\\/g, '/').replace(/^\/+/, '').trim();
    if (!key) continue;
    out[key] = v.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  }
  return Object.keys(out).length > 0 ? out : null;
}

function summarizeCompiled(b: CompiledBrain): AdminBrainState['compiled'] {
  return {
    ok: b.ok,
    tokenEstimate: b.tokenEstimate,
    warnings: b.warnings,
    errors: b.errors,
  };
}

/** Reads all brain files from `chikoo-brain/` on disk into a relative-path map. */
export async function loadDiskBrainFiles(dir: string = defaultBrainDir()): Promise<BrainFileMap> {
  const out: BrainFileMap = {};

  async function walk(currentDir: string, prefix: string): Promise<void> {
    let entries;
    try {
      entries = await readdir(currentDir, { withFileTypes: true });
    } catch (e: any) {
      if (e?.code === 'ENOENT') return;
      throw e;
    }
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      if (entry.name.startsWith('.')) continue;
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      const full = join(currentDir, entry.name);
      if (entry.isDirectory()) {
        await walk(full, rel);
      } else if (entry.isFile() && /\.(md|json)$/i.test(entry.name)) {
        const raw = await readFile(full, 'utf8');
        out[rel] = raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
      }
    }
  }

  await walk(dir, '');
  return out;
}

/** Validates and compiles an in-memory BrainFileMap. */
export function compileBrainFromFiles(files: BrainFileMap): CompiledBrain {
  return compileBrainFromMap(files);
}

/**
 * Returns the active compiled brain: checks in-memory cache first, then `chikoo_brain`
 * row `'default'` in Supabase, falling back to disk if DB has no row or fails.
 */
export async function getEffectiveCompiledBrain(
  supabase: SupabaseClient | null,
  opts: { dir?: string; ttlMs?: number } = {},
): Promise<CompiledBrain> {
  const ttl = opts.ttlMs ?? DEFAULT_DB_CACHE_TTL_MS;
  if (dbCache && Date.now() - dbCache.at < ttl) {
    return dbCache.brain;
  }

  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('chikoo_brain')
        .select('files')
        .eq('id', BRAIN_ROW_ID)
        .maybeSingle();

      if (!error && data) {
        const files = normalizeBrainFiles(data.files);
        if (files) {
          const compiled = compileBrainFromFiles(files);
          if (compiled.ok) {
            dbCache = { at: Date.now(), brain: compiled };
            return compiled;
          }
          console.warn('[chikoo/brainDb] DB brain failed validation, falling back to disk:', compiled.errors);
        }
      }
    } catch (err) {
      console.warn('[chikoo/brainDb] Failed to load DB brain, falling back to disk:', err);
    }
  }

  return getCompiledBrain(opts);
}

/** Loads the current admin editor state (DB if present, else disk) plus version history. */
export async function getAdminBrainState(
  supabase: SupabaseClient | null,
  dir?: string,
): Promise<AdminBrainState> {
  let source: 'db' | 'disk' = 'disk';
  let publishedVersion = 0;
  let files: BrainFileMap | null = null;
  let versions: BrainVersionSummary[] = [];

  if (supabase) {
    const [brainRes, versionsRes] = await Promise.all([
      supabase
        .from('chikoo_brain')
        .select('files, published_version')
        .eq('id', BRAIN_ROW_ID)
        .maybeSingle(),
      supabase
        .from('chikoo_brain_versions')
        .select('version, summary, created_at')
        .order('version', { ascending: false })
        .limit(25),
    ]);

    if (!brainRes.error && brainRes.data) {
      const dbFiles = normalizeBrainFiles(brainRes.data.files);
      if (dbFiles) {
        source = 'db';
        publishedVersion = typeof brainRes.data.published_version === 'number'
          ? brainRes.data.published_version
          : 0;
        files = dbFiles;
      }
    }

    if (!versionsRes.error && Array.isArray(versionsRes.data)) {
      versions = versionsRes.data.map((v: any) => ({
        version: Number(v.version),
        summary: typeof v.summary === 'string' ? v.summary : null,
        created_at: String(v.created_at),
      }));
    }
  }

  if (!files) {
    files = await loadDiskBrainFiles(dir);
  }

  const compiled = compileBrainFromFiles(files);
  return {
    source,
    publishedVersion,
    files,
    compiled: summarizeCompiled(compiled),
    versions,
  };
}

/** Validates, versions, and publishes a new brain snapshot to Supabase. */
export async function publishAdminBrain(
  supabase: SupabaseClient | null,
  rawFiles: unknown,
  summary: unknown,
  userId: string | null,
): Promise<BrainMutationResult> {
  if (!supabase) {
    return { ok: false, status: 503, error: 'Database not configured' };
  }

  const files = normalizeBrainFiles(rawFiles);
  if (!files) {
    return { ok: false, status: 400, error: 'files must be a non-empty map of path -> string' };
  }

  const compiled = compileBrainFromFiles(files);
  if (!compiled.ok) {
    return {
      ok: false,
      status: 400,
      error: compiled.errors[0] || 'Brain validation failed',
      errors: compiled.errors,
    };
  }

  const [latestVerRes, currentBrainRes] = await Promise.all([
    supabase
      .from('chikoo_brain_versions')
      .select('version')
      .order('version', { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from('chikoo_brain')
      .select('published_version')
      .eq('id', BRAIN_ROW_ID)
      .maybeSingle(),
  ]);

  if (latestVerRes.error) {
    return { ok: false, status: 500, error: latestVerRes.error.message };
  }

  const maxVer = Math.max(
    typeof latestVerRes.data?.version === 'number' ? latestVerRes.data.version : 0,
    typeof currentBrainRes.data?.published_version === 'number' ? currentBrainRes.data.published_version : 0,
  );
  const nextVersion = maxVer + 1;
  const cleanSummary = typeof summary === 'string' && summary.trim() ? summary.trim().slice(0, 200) : null;

  const { error: verErr } = await supabase
    .from('chikoo_brain_versions')
    .insert({
      version: nextVersion,
      files,
      summary: cleanSummary,
      published_by: userId,
    });

  if (verErr) {
    return { ok: false, status: 500, error: verErr.message };
  }

  const { error: upsertErr } = await supabase
    .from('chikoo_brain')
    .upsert(
      {
        id: BRAIN_ROW_ID,
        files,
        published_version: nextVersion,
        updated_by: userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' },
    );

  if (upsertErr) {
    return { ok: false, status: 500, error: upsertErr.message };
  }

  invalidateBrainCache();
  return { ok: true, version: nextVersion, compiled: summarizeCompiled(compiled) };
}

/** Rolls back the active `chikoo_brain` row to a previously published version. */
export async function rollbackAdminBrain(
  supabase: SupabaseClient | null,
  version: number,
  userId: string | null,
): Promise<BrainMutationResult> {
  if (!supabase) {
    return { ok: false, status: 503, error: 'Database not configured' };
  }

  if (!Number.isInteger(version) || version <= 0) {
    return { ok: false, status: 400, error: 'version must be a positive integer' };
  }

  const { data: row, error: fetchErr } = await supabase
    .from('chikoo_brain_versions')
    .select('version, files')
    .eq('version', version)
    .maybeSingle();

  if (fetchErr) {
    return { ok: false, status: 500, error: fetchErr.message };
  }
  if (!row) {
    return { ok: false, status: 404, error: `Version ${version} not found` };
  }

  const files = normalizeBrainFiles(row.files);
  if (!files) {
    return { ok: false, status: 500, error: `Stored files for version ${version} are invalid` };
  }

  const compiled = compileBrainFromFiles(files);
  if (!compiled.ok) {
    return {
      ok: false,
      status: 400,
      error: compiled.errors[0] || `Version ${version} failed validation`,
      errors: compiled.errors,
    };
  }

  const { error: upsertErr } = await supabase
    .from('chikoo_brain')
    .upsert(
      {
        id: BRAIN_ROW_ID,
        files,
        published_version: version,
        updated_by: userId,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'id' },
    );

  if (upsertErr) {
    return { ok: false, status: 500, error: upsertErr.message };
  }

  invalidateBrainCache();
  return { ok: true, version, compiled: summarizeCompiled(compiled) };
}
