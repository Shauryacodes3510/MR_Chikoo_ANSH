// Chikoo Talk — P2: incremental parser for the model output protocol
//   HEARD: ...\nSTAGE: ...\nEXAMPLE: ...\n[emotion] sentence. [emotion] sentence.
import { EMOTIONS, STAGES, type Emotion, type Stage } from './turnState';

export type ParserEvent =
  | { type: 'heard'; text: string }
  | { type: 'meta'; stage: Stage; exampleId: string | null }
  | { type: 'say'; seq: number; text: string; emotion: Emotion };

const HEADER_KEYS = ['heard:', 'stage:', 'example:'];
const EXAMPLE_ID_RE = /^[A-Za-z0-9][A-Za-z0-9._-]{0,63}$/;

export class ProtocolParser {
  private buf = '';
  private phase: 'header' | 'body' = 'header';
  private stage: Stage | null = null;
  private exampleId: string | null = null;
  private metaSent = false;
  private seq = 0;
  private words = 0;
  /** true once maxWords is reached; caller should stop reading upstream. */
  stopped = false;
  headerSeen = false;

  constructor(private readonly maxWords: number) {}

  push(chunk: string): ParserEvent[] {
    if (this.stopped) return [];
    this.buf += chunk;
    const out: ParserEvent[] = [];
    this.run(out, false);
    return out;
  }

  end(): ParserEvent[] {
    const out: ParserEvent[] = [];
    if (!this.stopped) this.run(out, true);
    return out;
  }

  private sendMeta(out: ParserEvent[]) {
    if (this.metaSent) return;
    this.metaSent = true;
    const stage = this.stage && (STAGES as readonly string[]).includes(this.stage) ? this.stage : 'chat';
    out.push({ type: 'meta', stage, exampleId: this.exampleId });
  }

  private run(out: ParserEvent[], final: boolean) {
    if (this.phase === 'header') {
      for (;;) {
        const nl = this.buf.indexOf('\n');
        if (nl < 0 && !final) {
          // partial line: wait only if it can still turn into a header line; otherwise body has started
          const lower = this.buf.trimStart().toLowerCase();
          if (lower === '') break;
          const mayBeHeader = HEADER_KEYS.some((k) => lower.startsWith(k) || k.startsWith(lower));
          if (mayBeHeader) break;
          this.phase = 'body';
          break;
        }
        if (nl < 0 && this.buf.length === 0) break;
        const rawLine = nl < 0 ? this.buf : this.buf.slice(0, nl + 1);
        const line = rawLine.trim();
        if (line === '') {
          this.buf = this.buf.slice(rawLine.length);
          if (nl < 0) break;
          continue;
        }
        const m = /^(HEARD|STAGE|EXAMPLE):\s*(.*)$/i.exec(line);
        if (!m) {
          this.phase = 'body'; // body starts here; leave the line in buf
          break;
        }
        this.buf = this.buf.slice(rawLine.length);
        this.headerSeen = true;
        const key = m[1].toUpperCase();
        const val = m[2].trim();
        if (key === 'HEARD') out.push({ type: 'heard', text: val.slice(0, 300) });
        else if (key === 'STAGE') this.stage = val.toLowerCase() as Stage;
        else if (key === 'EXAMPLE') this.exampleId = val && val.toLowerCase() !== 'none' && EXAMPLE_ID_RE.test(val) ? val : null;
      }
      if (this.phase === 'header' && !final) return;
      this.sendMeta(out);
    }

    for (;;) {
      if (this.stopped) return;
      const s = this.takeSentence(final);
      if (s === null) return;
      this.emit(s, out);
    }
  }

  private takeSentence(final: boolean): string | null {
    const re = /[.!?।…]+["')\]]*(?=\s)/g;
    let m: RegExpExecArray | null;
    while ((m = re.exec(this.buf))) {
      const end = m.index + m[0].length;
      const cand = this.buf.slice(0, end);
      // skip list-number style fragments like "1." — need at least 2 letters
      if (/\p{L}{2,}/u.test(cand.replace(/\[[^\]]*\]/g, ''))) {
        this.buf = this.buf.slice(end).replace(/^\s+/, '');
        return cand;
      }
    }
    if (final && this.buf.trim()) {
      const c = this.buf;
      this.buf = '';
      return c;
    }
    return null;
  }

  private emit(raw: string, out: ParserEvent[]) {
    let emotion: Emotion = 'neutral';
    for (const t of raw.matchAll(/\[(\w+)\]/g)) {
      const tag = t[1].toLowerCase();
      if ((EMOTIONS as readonly string[]).includes(tag)) {
        emotion = tag as Emotion;
        break;
      }
    }
    // everything in [...] is stripped: TTS must only get words to be spoken
    const text = raw.replace(/\[[^\]]*\]/g, '').replace(/\s+/g, ' ').trim();
    if (!/[\p{L}\p{N}]/u.test(text)) return;
    this.seq += 1;
    this.words += text.split(' ').length;
    out.push({ type: 'say', seq: this.seq, text, emotion });
    if (this.words >= this.maxWords) {
      this.stopped = true;
      this.buf = '';
    }
  }
}
