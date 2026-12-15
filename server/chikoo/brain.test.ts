import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtemp, mkdir, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { compileBrain, parseFrontmatter, estimateTokens } from './brain';

const NOTE = `---
topic: what-is-ai
unit: 1
lesson: 1
keywords: [ai, "artificial intelligence", kya hota hai]
---
## Simple definition
AI ek machine hai.

## Examples (use in order, repeat mat karo)
1. Netflix.

## Check questions
- Q: Calculator AI hai? A: Nahi.
`;

let dir: string;
async function scaffold(opts: { skip?: string } = {}) {
  await mkdir(join(dir, 'knowledge'), { recursive: true });
  await mkdir(join(dir, 'examples'), { recursive: true });
  for (const f of ['persona.md', 'teaching-loop.md', 'safety.md']) {
    if (f !== opts.skip) await writeFile(join(dir, f), `# ${f}\nrules`);
  }
  await writeFile(join(dir, 'examples', 'ai-examples.md'), '# examples\n- Netflix');
  await writeFile(join(dir, 'knowledge', 'unit-01-what-is-ai.md'), NOTE);
}

beforeEach(async () => { dir = await mkdtemp(join(tmpdir(), 'chikoo-brain-')); });
afterEach(async () => { await rm(dir, { recursive: true, force: true }); });

describe('parseFrontmatter', () => {
  it('parses strings, numbers, arrays', () => {
    const r = parseFrontmatter(NOTE);
    expect(r.hasFrontmatter).toBe(true);
    expect(r.data.topic).toBe('what-is-ai');
    expect(r.data.unit).toBe(1);
    expect(r.data.keywords).toEqual(['ai', 'artificial intelligence', 'kya hota hai']);
    expect(r.body.startsWith('## Simple definition')).toBe(true);
  });
  it('handles Windows CRLF and BOM', () => {
    const r = parseFrontmatter('\uFEFF' + NOTE.replace(/\n/g, '\r\n'));
    expect(r.hasFrontmatter).toBe(true);
    expect(r.data.lesson).toBe(1);
  });
  it('reports missing frontmatter', () => {
    expect(parseFrontmatter('# hi').hasFrontmatter).toBe(false);
  });
});

describe('compileBrain', () => {
  it('compiles a valid brain with stable hash', async () => {
    await scaffold();
    const a = await compileBrain(dir);
    const b = await compileBrain(dir);
    expect(a.ok).toBe(true);
    expect(a.errors).toEqual([]);
    expect(a.notes).toHaveLength(1);
    expect(a.prefix).toContain('=== FILE: persona.md ===');
    expect(a.hash).toBe(b.hash);
    expect(a.tokenEstimate).toBe(estimateTokens(a.prefix));
  });
  it('hash changes when a note changes', async () => {
    await scaffold();
    const a = await compileBrain(dir);
    await writeFile(join(dir, 'knowledge', 'unit-01-what-is-ai.md'), NOTE + '\n- naya point');
    expect((await compileBrain(dir)).hash).not.toBe(a.hash);
  });
  it('errors when a core file is missing', async () => {
    await scaffold({ skip: 'safety.md' });
    const r = await compileBrain(dir);
    expect(r.ok).toBe(false);
    expect(r.errors.join()).toContain('safety.md');
  });
  it('errors on duplicate topic and bad frontmatter', async () => {
    await scaffold();
    await writeFile(join(dir, 'knowledge', 'unit-02-dup.md'), NOTE);
    await writeFile(join(dir, 'knowledge', 'unit-03-bad.md'), '# no frontmatter');
    const r = await compileBrain(dir);
    expect(r.ok).toBe(false);
    expect(r.errors.some((e) => e.includes('duplicate'))).toBe(true);
    expect(r.errors.some((e) => e.includes('unit-03-bad.md'))).toBe(true);
  });
  it('warns when over token limit', async () => {
    await scaffold();
    await writeFile(join(dir, 'brain.config.json'), JSON.stringify({ limits: { maxBrainTokens: 10 } }));
    const r = await compileBrain(dir);
    expect(r.ok).toBe(true);
    expect(r.warnings.some((w) => w.includes('limit 10'))).toBe(true);
  });
  it('flags invalid config JSON', async () => {
    await scaffold();
    await writeFile(join(dir, 'brain.config.json'), '{oops');
    expect((await compileBrain(dir)).ok).toBe(false);
  });
});
