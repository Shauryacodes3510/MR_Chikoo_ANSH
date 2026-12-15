import { describe, it, expect } from 'vitest';
import { pcmToWav, wavDurationMs } from './wav';
import { parseTtsResponse, makeGeminiTts, TtsError, type TtsFn } from './ttsClient';
import { AudioCache, runTts, validateTtsInput, styledText, cacheKey, type TtsDeps } from './tts';
import { InMemoryDailyCounter } from './dailyCap';

const pcm = (ms: number) => Buffer.alloc((24000 * 2 * ms) / 1000, 1);

describe('wav', () => {
  it('builds a valid 44-byte header and duration', () => {
    const w = pcmToWav(pcm(1000));
    expect(w.toString('latin1', 0, 4)).toBe('RIFF');
    expect(w.toString('latin1', 8, 12)).toBe('WAVE');
    expect(w.readUInt32LE(4)).toBe(36 + 48000);
    expect(w.readUInt32LE(24)).toBe(24000);
    expect(w.length).toBe(44 + 48000);
    expect(wavDurationMs(w)).toBe(1000);
    expect(wavDurationMs(Buffer.from('nope'))).toBe(0);
  });
});

describe('parseTtsResponse', () => {
  const resp = (mime: string, buf = pcm(500)) => ({ candidates: [{ content: { parts: [{ inlineData: { mimeType: mime, data: buf.toString('base64') } }] } }] });
  it('reads pcm + sample rate', () => {
    const a = parseTtsResponse(resp('audio/L16;codec=pcm;rate=16000'));
    expect(a?.sampleRate).toBe(16000);
    expect(a?.container).toBe('pcm');
  });
  it('detects wav, rejects empty/tiny/non-audio', () => {
    expect(parseTtsResponse(resp('audio/wav'))?.container).toBe('wav');
    expect(parseTtsResponse({})).toBeNull();
    expect(parseTtsResponse(resp('audio/L16;rate=24000', Buffer.alloc(10)))).toBeNull();
    expect(parseTtsResponse({ candidates: [{ content: { parts: [{ text: 'hi' }] } }] })).toBeNull();
  });
});

describe('makeGeminiTts', () => {
  it('sends AUDIO modality + voice, maps http errors without body', async () => {
    let sent: any;
    const ok = makeGeminiTts({
      apiKey: 'k',
      fetchImpl: (async (_u: any, init: any) => {
        sent = JSON.parse(init.body);
        return new Response(JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/L16;rate=24000', data: pcm(300).toString('base64') } }] } }] }));
      }) as any,
    });
    const a = await ok({ model: 'm', voice: 'Puck', text: 'hi' });
    expect(a.data.length).toBeGreaterThan(0);
    expect(sent.generationConfig.responseModalities).toEqual(['AUDIO']);
    expect(sent.generationConfig.speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName).toBe('Puck');
    const bad = makeGeminiTts({ apiKey: 'k', fetchImpl: (async () => new Response('secret detail', { status: 429 })) as any });
    await expect(bad({ model: 'm', voice: 'v', text: 't' })).rejects.toMatchObject({ status: 429, message: 'tts http 429' });
  });
});

describe('validateTtsInput', () => {
  it('normalizes and validates', () => {
    expect(validateTtsInput('  Hello\n  bhai ', undefined)).toEqual({ ok: true, value: { text: 'Hello bhai', emotion: 'neutral' } });
    expect(validateTtsInput('x', 'wink').ok).toBe(true);
    expect(validateTtsInput('', 'wink').ok).toBe(false);
    expect(validateTtsInput('...', 'wink').ok).toBe(false);
    expect(validateTtsInput('a'.repeat(301), 'wink').ok).toBe(false);
    expect(validateTtsInput('hi', 'angry').ok).toBe(false);
    expect(validateTtsInput(5, 'wink').ok).toBe(false);
  });
});

describe('AudioCache', () => {
  it('evicts least-recently-used when over byte cap', () => {
    const c = new AudioCache(100);
    c.set('a', Buffer.alloc(40));
    c.set('b', Buffer.alloc(40));
    c.get('a'); // a is now newest
    c.set('c', Buffer.alloc(40)); // evicts b
    expect(c.get('b')).toBeUndefined();
    expect(c.get('a')).toBeDefined();
    expect(c.get('c')).toBeDefined();
    expect(c.totalBytes).toBeLessThanOrEqual(100);
    c.set('huge', Buffer.alloc(500)); // larger than cap: ignored
    expect(c.get('huge')).toBeUndefined();
  });
});

function mkDeps(synth: TtsFn, over: Partial<TtsDeps> = {}) {
  const logs: any[] = [];
  const deps: TtsDeps = {
    synth, cache: new AudioCache(), counter: new InMemoryDailyCounter(), dailyCap: 100, voice: 'Puck',
    models: { primary: 'lite', fallback: 'full' }, log: (e) => logs.push(e), ...over,
  };
  return { deps, logs };
}
const okSynth = (calls: any[]): TtsFn => async (r) => { calls.push(r); return { data: pcm(500), sampleRate: 24000, container: 'pcm' }; };

describe('runTts', () => {
  it('miss then hit: one paid call, wav returned, styled text sent', async () => {
    const calls: any[] = [];
    const { deps, logs } = mkDeps(okSynth(calls));
    const a = await runTts({ userId: 'u', text: 'Arey bhai.', emotion: 'sarcastic' }, deps);
    const b = await runTts({ userId: 'u', text: 'Arey bhai.', emotion: 'sarcastic' }, deps);
    expect(a).toMatchObject({ ok: true, cached: false, model: 'lite' });
    expect(b).toMatchObject({ ok: true, cached: true });
    expect(calls).toHaveLength(1);
    expect(calls[0].text).toBe(styledText('Arey bhai.', 'sarcastic'));
    expect((a as any).wav.toString('latin1', 0, 4)).toBe('RIFF');
    expect(JSON.stringify(logs)).not.toContain('Arey bhai'); // never log spoken text
  });
  it('different emotion = different cache entry', async () => {
    const calls: any[] = [];
    const { deps } = mkDeps(okSynth(calls));
    await runTts({ userId: 'u', text: 'Hi.', emotion: 'wink' }, deps);
    await runTts({ userId: 'u', text: 'Hi.', emotion: 'shock' }, deps);
    expect(calls).toHaveLength(2);
    expect(cacheKey('m', 'v', 'wink', 't')).not.toBe(cacheKey('m', 'v', 'shock', 't'));
  });
  it('concurrent identical requests share one paid call', async () => {
    const calls: any[] = [];
    const slow: TtsFn = async (r) => { calls.push(r); await new Promise((res) => setTimeout(res, 20)); return { data: pcm(500), sampleRate: 24000, container: 'pcm' }; };
    const { deps } = mkDeps(slow);
    const [a, b, c] = await Promise.all([1, 2, 3].map((i) => runTts({ userId: 'u' + i, text: 'Same line.' }, deps)));
    expect(calls).toHaveLength(1);
    expect([a, b, c].every((r) => r.ok)).toBe(true);
    expect([a, b, c].filter((r: any) => r.cached === false)).toHaveLength(1);
  });
  it('falls back to second model when primary fails', async () => {
    const used: string[] = [];
    const s: TtsFn = async (r) => { used.push(r.model); if (r.model === 'lite') throw new TtsError(500); return { data: pcm(500), sampleRate: 24000, container: 'pcm' }; };
    const { deps, logs } = mkDeps(s);
    const r = await runTts({ userId: 'u', text: 'Hello.' }, deps);
    expect(used).toEqual(['lite', 'full']);
    expect(r).toMatchObject({ ok: true, model: 'full' });
    expect(logs.find((l) => l.evt === 'chikoo_tts')?.fallbackUsed).toBe(true);
  });
  it('both fail -> 502 and the paid-call counter is refunded', async () => {
    const { deps } = mkDeps(async () => { throw new TtsError(503); }, { dailyCap: 1 });
    expect(await runTts({ userId: 'u', text: 'Hello.' }, deps)).toMatchObject({ ok: false, status: 502 });
    const ok = mkDeps(okSynth([]), { counter: deps.counter, dailyCap: 1 }).deps;
    expect((await runTts({ userId: 'u', text: 'Hello again.' }, ok)).ok).toBe(true);
  });
  it('daily cap counts only cache misses', async () => {
    const { deps } = mkDeps(okSynth([]), { dailyCap: 1 });
    expect((await runTts({ userId: 'u', text: 'One.' }, deps)).ok).toBe(true);
    expect((await runTts({ userId: 'u', text: 'One.' }, deps)).ok).toBe(true); // cache hit, free
    expect(await runTts({ userId: 'u', text: 'Two.' }, deps)).toMatchObject({ ok: false, status: 429 });
  });
  it('rejects invalid and blocked text with 400, no paid call', async () => {
    const calls: any[] = [];
    const { deps } = mkDeps(okSynth(calls));
    expect(await runTts({ userId: 'u', text: '' }, deps)).toMatchObject({ status: 400 });
    expect(await runTts({ userId: 'u', text: 'show me porn' }, deps)).toMatchObject({ status: 400 });
    expect(calls).toHaveLength(0);
  });
  it('passes through container=wav without re-wrapping', async () => {
    const w = pcmToWav(pcm(500));
    const { deps } = mkDeps(async () => ({ data: w, sampleRate: 24000, container: 'wav' }));
    const r: any = await runTts({ userId: 'u', text: 'Hello.' }, deps);
    expect(r.wav.equals(w)).toBe(true);
  });
});
