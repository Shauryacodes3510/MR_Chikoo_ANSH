// Chikoo Talk — P2: per-user daily turn cap.
// NOTE: in-memory => resets on restart and is per-instance. Fine for P2 testing; swap for a
// Supabase-backed implementation (same interface) before the real launch (P9).
export interface DailyTurnCounter {
  /** Atomically reserve one turn. ok=false when the cap is reached. */
  tryConsume(userId: string, cap: number): Promise<{ ok: boolean; used: number }>;
  /** Give the turn back (e.g. upstream failed before anything was spoken). */
  refund(userId: string): Promise<void>;
}

/** Day key in IST (UTC+5:30) so the cap resets at Indian midnight. */
export function istDayKey(nowMs: number): string {
  return new Date(nowMs + 5.5 * 3600_000).toISOString().slice(0, 10);
}

export class InMemoryDailyCounter implements DailyTurnCounter {
  private day = '';
  private counts = new Map<string, number>();
  constructor(private readonly now: () => number = Date.now) {}

  private roll() {
    const d = istDayKey(this.now());
    if (d !== this.day) {
      this.day = d;
      this.counts.clear();
    }
  }

  async tryConsume(userId: string, cap: number) {
    this.roll();
    const used = this.counts.get(userId) ?? 0;
    if (used >= cap) return { ok: false, used };
    this.counts.set(userId, used + 1);
    return { ok: true, used: used + 1 };
  }

  async refund(userId: string) {
    this.roll();
    const used = this.counts.get(userId) ?? 0;
    if (used > 0) this.counts.set(userId, used - 1);
  }
}

/** Per-user daily talk-time budget in seconds (Chikoo Talk: 10 min/day). Resets at IST midnight.
 *  In-memory like the turn counter: resets on restart and is per-instance. */
export class InMemoryDailySeconds {
  private day = '';
  private used = new Map<string, number>();
  constructor(private readonly now: () => number = Date.now) {}

  private roll() {
    const d = istDayKey(this.now());
    if (d !== this.day) {
      this.day = d;
      this.used.clear();
    }
  }

  get(userId: string): number {
    this.roll();
    return this.used.get(userId) ?? 0;
  }

  add(userId: string, seconds: number): number {
    this.roll();
    const n = (this.used.get(userId) ?? 0) + Math.max(0, seconds);
    this.used.set(userId, n);
    return n;
  }

  /** Seconds left today (never negative). */
  left(userId: string, limit: number): number {
    return Math.max(0, Math.round(limit - this.get(userId)));
  }
}

/** Talk time a turn costs: what the student said (or ~ reading time of typed text, min 2s) + Chikoo's audio. */
export function turnSeconds(opts: { studentAudioSec?: number | null; typedText?: string; chikooAudioSec: number }): number {
  const student = opts.studentAudioSec ?? Math.max(2, (opts.typedText ?? '').split(/\s+/).filter(Boolean).length / 2.5);
  return student + Math.max(0, opts.chikooAudioSec);
}
