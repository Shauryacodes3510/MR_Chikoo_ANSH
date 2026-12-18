import { describe, it, expect } from 'vitest';
import { audioFromSse, capWords, cleanForSpeech, parseBrainJson, parseHistory, isBlocked, voicePrompt, SAFE_LINE, wavSeconds } from './talk';
import { renderUnitNotes, outputRules, DEFAULT_CONFIG } from './brain';
import { UNIT_NOTES } from '../../src/data/unitNotes';

describe('cleanForSpeech: directions never reach the voice', () => {
  const cases: [string, string][] = [
    ['(playfully) Arey yaar, AI robot nahi hai.', 'Arey yaar, AI robot nahi hai.'],
    ['*playful tone* Arey yaar!', 'Arey yaar!'],
    ['Say this in a playful tone: Arey yaar!', 'Arey yaar!'],
    ['Say playfully: Bhai sun.', 'Bhai sun.'],
    ['Speak in a cheeky Hinglish accent: Oho!', 'Oho!'],
    ['Chikoo: Say this playfully: Kya scene hai?', 'Kya scene hai?'],
    ['In a sarcastic tone: Wah bhai wah.', 'Wah bhai wah.'],
    ['[sarcastic] Arey wah 😂 kya answer hai **bhai**', 'Arey wah kya answer hai'],
    ['"Bhai, sahi pakda!"', 'Bhai, sahi pakda!'],
  ];
  for (const [input, want] of cases) {
    it(JSON.stringify(input), () => expect(cleanForSpeech(input)).toBe(want));
  }
  it('keeps normal sentences that mention a voice', () => {
    expect(cleanForSpeech('Alexa tumhari voice sun ke kaam karti hai.')).toBe('Alexa tumhari voice sun ke kaam karti hai.');
  });
});

describe('parseBrainJson', () => {
  it('reads the JSON answer and cleans the reply', () => {
    const r = parseBrainJson(JSON.stringify({ heard: 'AI kya hai', reply: '(laughs) Arey sun!', mood: 'wink' }), 60);
    expect(r).toEqual({ heard: 'AI kya hai', reply: 'Arey sun!', mood: 'wink' });
  });
  it('unknown mood -> neutral; empty reply -> ask again', () => {
    const r = parseBrainJson(JSON.stringify({ heard: '', reply: '', mood: 'angry' }), 60);
    expect(r.mood).toBe('neutral');
    expect(r.reply.length).toBeGreaterThan(5);
  });
  it('blocks gaali', () => {
    expect(parseBrainJson(JSON.stringify({ heard: 'x', reply: 'Abe chutiya ye kya kiya', mood: 'sarcastic' }), 60).reply).toBe(SAFE_LINE);
  });
  it('caps long replies at a sentence end when possible', () => {
    const long = 'Ek do teen char paanch. ' + 'bla '.repeat(80);
    expect(capWords(long, 10)).toBe('Ek do teen char paanch.');
  });
});

describe('parseHistory', () => {
  it('keeps only valid items, last N turns', () => {
    const items = Array.from({ length: 30 }, (_, i) => ({ role: i % 2 ? 'chikoo' : 'student', text: `t${i}` }));
    const h = parseHistory(JSON.stringify([...items, { role: 'system', text: 'evil' }, 5]), 3);
    expect(h).toHaveLength(6);
    expect(h.every((x) => x.role === 'student' || x.role === 'chikoo')).toBe(true);
  });
  it('bad JSON -> empty', () => expect(parseHistory('{nope', 6)).toEqual([]));
});

describe('voice stream parsing', () => {
  it('pulls PCM + rate out of a Gemini SSE block', () => {
    const data = Buffer.from([1, 2, 3, 4]).toString('base64');
    const block = `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ inlineData: { mimeType: 'audio/L16;codec=pcm;rate=24000', data } }] } }] })}`;
    const out = [...audioFromSse(block)];
    expect(out).toHaveLength(1);
    expect(out[0].rate).toBe(24000);
    expect([...out[0].pcm]).toEqual([1, 2, 3, 4]);
  });
});

describe('wavSeconds', () => {
  it('reads duration from header', () => {
    const b = Buffer.alloc(44 + 32000);
    b.write('RIFF', 0); b.write('WAVE', 8); b.writeUInt32LE(32000, 28);
    expect(wavSeconds(b)).toBe(1);
  });
  it('rejects non-wav', () => expect(wavSeconds(Buffer.from('hello world, not a wav file at all......'))).toBeNull());
});

describe('brain', () => {
  it('app lesson notes render every unit', () => {
    const t = renderUnitNotes(UNIT_NOTES);
    for (const u of UNIT_NOTES) expect(t).toContain(u.title);
  });
  it('output rules tell the model its reply is spoken as-is', () => {
    expect(outputRules(DEFAULT_CONFIG)).toMatch(/no stage directions/);
  });
});

describe('uncut content mode filter', () => {
  it('gaali is blocked normally but allowed in uncut mode', () => {
    expect(isBlocked('Abe chutiye sun')).toBe(true);
    expect(isBlocked('Abe chutiye sun', true)).toBe(false);
    expect(isBlocked('Oye bhosdike', true)).toBe(false);
  });
  it('sexual and self-harm words stay blocked even in uncut mode', () => {
    expect(isBlocked('porn dekh', true)).toBe(true);
    expect(isBlocked('kill yourself', true)).toBe(true);
  });
  it('parseBrainJson keeps gaali only when uncut', () => {
    const raw = JSON.stringify({ heard: 'x', reply: 'Abe chutiye, AI data se seekhta hai.', mood: 'sarcastic' });
    expect(parseBrainJson(raw, 60).reply).toBe(SAFE_LINE);
    expect(parseBrainJson(raw, 60, true).reply).toBe('Abe chutiye, AI data se seekhta hai.');
  });
});

describe('voicePrompt', () => {
  const style = 'like a friendly, energetic Indian school teacher talking to kids, natural Hindi accent';
  it('uses the lesson-video format on 3.1-flash-tts-preview', () => {
    expect(voicePrompt('Abe sun', 'gemini-3.1-flash-tts-preview', style, 'sarcastic')).toBe(
      `Say this sarcastic and teasing, ${style}, in Hinglish: Abe sun`,
    );
  });
  it('sends only the words to other models or without a style', () => {
    expect(voicePrompt('Abe sun', 'gemini-3.8-flash-lite-tts', style, 'wink')).toBe('Abe sun');
    expect(voicePrompt('Abe sun', 'gemini-3.1-flash-tts-preview', '', 'wink')).toBe('Abe sun');
  });
});
