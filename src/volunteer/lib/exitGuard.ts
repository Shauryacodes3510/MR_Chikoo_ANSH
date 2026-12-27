import type { Session } from '../backend/types';

/** The donor can still pay this QR, so leaving needs a warning. `now` is server time in ms. */
export function isPending(session: Pick<Session, 'status' | 'expires_at'> | null, now: number): boolean {
  if (!session || (session.status !== 'creating' && session.status !== 'active')) return false;
  return !session.expires_at || Date.parse(session.expires_at) > now;
}

/** Waits for `work`, but never longer than `ms`: a dead network must not trap anybody on the page. */
export function within<T>(ms: number, work: Promise<T>): Promise<T | undefined> {
  let timer: ReturnType<typeof setTimeout>;
  return Promise.race([work, new Promise<undefined>((done) => { timer = setTimeout(() => done(undefined), ms); })]).finally(() => clearTimeout(timer));
}

const MARK = 'qrGuard';
type Win = Pick<Window, 'history' | 'location' | 'addEventListener' | 'removeEventListener'>;

/**
 * Catches the browser / Android back button. While armed there is one extra history entry with the same address:
 * Back lands on the page below it, we step forward again at once and call `onBack`. The router never sees either step.
 */
export function backGuard(win: Win, onBack: () => void) {
  const marked = () => !!win.history.state?.[MARK];
  let listening = false;
  let top = 0;                                             // the router's own number for the extra entry
  let releasing: Promise<void> | null = null;

  const pop = (e: Event) => {
    e.stopImmediatePropagation();
    if (marked()) return;                                  // our own step forward has arrived
    const idx = win.history.state?.idx;
    win.history.go(typeof idx === 'number' && idx < top ? top - idx : 1);
    onBack();
  };
  const stop = () => { listening = false; win.removeEventListener('popstate', pop, true); };

  return {
    arm() {
      if (listening || releasing) return;
      // Already there after a reload.
      if (!marked()) win.history.pushState({ ...win.history.state, idx: (win.history.state?.idx ?? 0) + 1, [MARK]: true }, '', win.location.href);
      top = win.history.state?.idx ?? 0;
      listening = true;
      win.addEventListener('popstate', pop, true);
    },
    /** Takes the extra entry away. Wait for it before navigating, or Back would later return to the paid QR. */
    release(): Promise<void> {
      if (releasing) return releasing;
      stop();
      if (!marked()) return Promise.resolve();
      releasing = within(500, new Promise<void>((done) => {
        win.addEventListener('popstate', () => done(), { once: true });
        win.history.back();
      })).then(() => { releasing = null; });
      return releasing;
    },
    /** The page is gone: only stop listening. */
    stop,
  };
}
