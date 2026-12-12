import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Zap } from 'lucide-react';
import cookiesIcon from '@/cookies.webp';
import { soundManager } from '../../lib/sounds';

export const COOKIE_COLLECTED_EVENT = 'CHIKOO_COOKIE_COLLECTED';
export const COOKIE_TICK_EVENT = 'CHIKOO_COOKIE_TICK';
export const XP_COLLECTED_EVENT = 'CHIKOO_XP_COLLECTED';
export const XP_TICK_EVENT = 'CHIKOO_XP_TICK';

/** What flies into the HUD: cookies (cookie sprites) or weekly XP (lightning bolts). */
export type CollectKind = 'cookies' | 'xp';

export interface CookieCollectOptions {
  /** Defaults to 'cookies'. */
  kind?: CollectKind;
  amount?: number;
  fromElement?: HTMLElement | null;
  fromPoint?: { x: number; y: number };
  targetSelector?: string;
  playSound?: boolean;
  onImpact?: (amount: number) => void;
  /**
   * When true, the flight only starts once the HUD cookie counter is actually on
   * screen and not covered by a modal/overlay (e.g. while a lesson or a celebration
   * is open). Until then it waits in a queue; queued flights are merged into one.
   */
  queueUntilVisible?: boolean;
  /**
   * Keep the HUD counter on its old value until the cookies land (default true).
   * The counter then ticks up to the real balance on impact.
   */
  holdCounter?: boolean;
  /**
   * Wait this long before the flight takes off (the HUD counter is held right away).
   * Used to start the XP bolts a moment after the cookies so both are visible.
   */
  delayMs?: number;
}

interface KindConfig {
  targetSelector: string;
  /** Which element inside the HUD pill the sprites aim at (the icon, not the pill centre). */
  iconSelector: string;
  tickEvent: string;
  collectedEvent: string;
  /** Landing chime sweeps from `chimeBase` Hz up by `chimeSpan` Hz. */
  chimeBase: number;
  chimeSpan: number;
}

const KIND_CONFIG: Record<CollectKind, KindConfig> = {
  cookies: {
    targetSelector: '[data-hud-target="cookies"], #tour-coins',
    iconSelector: 'img',
    tickEvent: COOKIE_TICK_EVENT,
    collectedEvent: COOKIE_COLLECTED_EVENT,
    chimeBase: 580,
    chimeSpan: 460,
  },
  xp: {
    targetSelector: '[data-hud-target="xp"], #tour-weekly-xp',
    iconSelector: 'svg, img',
    tickEvent: XP_TICK_EVENT,
    collectedEvent: XP_COLLECTED_EVENT,
    chimeBase: 700,
    chimeSpan: 520,
  },
};

const COLLECT_KINDS: CollectKind[] = ['cookies', 'xp'];
/** Queued flights that never find a visible HUD are dropped after this long (counter is released). */
const QUEUE_MAX_AGE_MS = 45000;
const QUEUE_POLL_MS = 250;

// ---------------------------------------------------------------------------
// HUD counter hold store (module level so it survives HUD unmount/remount)
// ---------------------------------------------------------------------------
// While cookies / XP are in flight (or queued), the HUD shows `balance - held` so the
// number does not jump before they land. Released on impact. One store per kind.
function createHeldStore() {
  let total = 0;
  const listeners = new Set<() => void>();
  return {
    change(delta: number) {
      if (!Number.isFinite(delta) || delta === 0) return;
      total = Math.max(0, total + delta);
      listeners.forEach((l) => {
        try { l(); } catch (_) {}
      });
    },
    subscribe(listener: () => void) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    get: () => total,
  };
}

const heldStores: Record<CollectKind, ReturnType<typeof createHeldStore>> = {
  cookies: createHeldStore(),
  xp: createHeldStore(),
};

export function getHeldTotal(kind: CollectKind): number {
  return heldStores[kind].get();
}

/** Amount of `kind` that has been earned but has not visually landed in the HUD yet. */
export function useHeldTotal(kind: CollectKind): number {
  const store = heldStores[kind];
  return useSyncExternalStore(store.subscribe, store.get, () => 0);
}

export function getHeldCookieTotal(): number {
  return heldStores.cookies.get();
}

/** Number of cookies that have been earned but have not visually landed in the HUD yet. */
export function useHeldCookieTotal(): number {
  return useHeldTotal('cookies');
}

export function getHeldXpTotal(): number {
  return heldStores.xp.get();
}

/** Weekly XP that has been earned but whose bolts have not landed in the HUD yet. */
export function useHeldXpTotal(): number {
  return useHeldTotal('xp');
}

/** Strict check: target exists, is inside the viewport and is the top-most element at its centre. */
function findVisibleHudTarget(selector: string): HTMLElement | null {
  if (typeof document === 'undefined') return null;
  const el = document.querySelector(selector) as HTMLElement | null;
  if (!el) return null;
  const rect = el.getBoundingClientRect();
  if (rect.width <= 0 || rect.height <= 0) return null;
  const cx = rect.left + rect.width / 2;
  const cy = rect.top + rect.height / 2;
  if (cx < 0 || cy < 0 || cx > window.innerWidth || cy > window.innerHeight) return null;
  const hit = document.elementFromPoint(cx, cy);
  if (!hit || !el.contains(hit)) return null;
  return el;
}

interface QueuedFlight {
  amount: number;
  fromPoint?: { x: number; y: number };
  targetSelector: string;
  playSound: boolean;
  onImpact?: (amount: number) => void;
  heldAmount: number;
  queuedAt: number;
  delayMs: number;
}

interface CookieCollectContextValue {
  triggerCookieCollect: (options?: CookieCollectOptions) => void;
  /** Same as `triggerCookieCollect({ ...options, kind: 'xp' })`: lightning bolts into the weekly XP counter. */
  triggerXpCollect: (options?: Omit<CookieCollectOptions, 'kind'>) => void;
}

interface FlyingCookieSprite {
  id: string;
  kind: CollectKind;
  startX: number;
  startY: number;
  midX: number;
  midY: number;
  endX: number;
  endY: number;
  delay: number;
  duration: number;
  rotate: number;
  scale: number;
}

interface FloatingCookieToast {
  id: string;
  kind: CollectKind;
  x: number;
  y: number;
  amount: number;
}

interface TargetGlowPulse {
  id: string;
  kind: CollectKind;
  x: number;
  y: number;
}

const CookieCollectContext = createContext<CookieCollectContextValue>({
  triggerCookieCollect: () => {},
  triggerXpCollect: () => {},
});

export function useCookieCollect(): CookieCollectContextValue {
  return useContext(CookieCollectContext);
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

// Lightweight Web Audio ascending chime for each cookie landing in the HUD
let sharedAudioCtx: AudioContext | null = null;
function playCookieLandChime(stepIndex: number, total: number, base = 580, span = 460) {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    const now = sharedAudioCtx.currentTime;
    const osc = sharedAudioCtx.createOscillator();
    const gain = sharedAudioCtx.createGain();
    const progress = total > 1 ? stepIndex / (total - 1) : 1;
    // Ascending pentatonic-ish chime, cookies 580Hz -> 1040Hz (XP a little higher)
    const freq = base + progress * span;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(freq * 1.18, now + 0.08);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.085, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    osc.connect(gain);
    gain.connect(sharedAudioCtx.destination);
    osc.start(now);
    osc.stop(now + 0.14);
  } catch (_) {}
}

export const CookieCollectProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [sprites, setSprites] = useState<FlyingCookieSprite[]>([]);
  const [toasts, setToasts] = useState<FloatingCookieToast[]>([]);
  const [targetGlows, setTargetGlows] = useState<TargetGlowPulse[]>([]);
  const [mounted, setMounted] = useState(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    setMounted(true);
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  // Amounts currently held by this provider, per kind (released on unmount so the HUD never gets stuck)
  const outstandingHeldRef = useRef<Record<CollectKind, number>>({ cookies: 0, xp: 0 });
  const queueRef = useRef<Record<CollectKind, QueuedFlight[]>>({ cookies: [], xp: [] });
  const pollTimerRef = useRef<Record<CollectKind, number | null>>({ cookies: null, xp: null });
  const visibleStreakRef = useRef<Record<CollectKind, number>>({ cookies: 0, xp: 0 });

  const hold = useCallback((kind: CollectKind, amount: number) => {
    if (amount <= 0) return 0;
    outstandingHeldRef.current[kind] += amount;
    heldStores[kind].change(amount);
    return amount;
  }, []);

  const release = useCallback((kind: CollectKind, amount: number) => {
    if (amount <= 0) return;
    const real = Math.min(amount, outstandingHeldRef.current[kind]);
    outstandingHeldRef.current[kind] -= real;
    heldStores[kind].change(-real);
  }, []);

  useEffect(() => {
    return () => {
      COLLECT_KINDS.forEach((kind) => {
        const timer = pollTimerRef.current[kind];
        if (timer) window.clearInterval(timer);
        pollTimerRef.current[kind] = null;
        queueRef.current[kind] = [];
        if (outstandingHeldRef.current[kind] > 0) {
          heldStores[kind].change(-outstandingHeldRef.current[kind]);
          outstandingHeldRef.current[kind] = 0;
        }
      });
    };
  }, []);

  const launchFlight = useCallback(
    (params: {
      kind: CollectKind;
      amount: number;
      startX: number;
      startY: number;
      targetSelector: string;
      playSound: boolean;
      onImpact?: (amount: number) => void;
      heldAmount: number;
    }) => {
      const { kind, amount, startX, startY, targetSelector, playSound, onImpact, heldAmount } = params;
      const cfg = KIND_CONFIG[kind];

      // Determine target coordinates: aim at the cookie / bolt ICON inside the HUD pill
      // (not the pill's centre, which sits between the icon and the number).
      const targetEl = document.querySelector(targetSelector) as HTMLElement | null;
      const targetIcon = (targetEl?.querySelector(cfg.iconSelector) as HTMLElement | null) ?? targetEl;
      const targetRect = targetIcon?.getBoundingClientRect();
      const hasVisibleTarget =
        !!targetRect && targetRect.width > 0 && targetRect.height > 0;

      const endX = hasVisibleTarget
        ? targetRect.left + targetRect.width / 2
        : startX;
      const endY = hasVisibleTarget
        ? targetRect.top + targetRect.height / 2
        : Math.max(90, startY - 140);

      const batchId = `${kind}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      if (playSound) {
        try {
          soundManager.play('click');
        } catch (_) {}
      }

      // Reduced motion: show crisp floating +X toast only
      if (prefersReducedMotion()) {
        const toastId = `toast-${batchId}`;
        setToasts((prev) => [
          ...prev,
          { id: toastId, kind, x: endX, y: endY + (hasVisibleTarget ? 30 : 0), amount },
        ]);
        release(kind, heldAmount);
        window.dispatchEvent(
          new CustomEvent(cfg.collectedEvent, { detail: { amount } })
        );
        onImpact?.(amount);
        scheduleTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== toastId));
        }, 1050);
        return;
      }

      // Slower, calmer flight: fewer cookies, a gentle arc, each one landing exactly on the icon.
      const count = Math.min(8, Math.max(5, Math.ceil(amount / 10)));
      const baseDuration = hasVisibleTarget ? 1.45 : 1.1;
      const stagger = 0.12;
      // Fraction of a sprite's flight at which it reaches the icon (it then fades out in place).
      const LAND_AT = 0.94;

      const newSprites: FlyingCookieSprite[] = Array.from({ length: count }).map(
        (_, i) => {
          const spreadX = (Math.random() - 0.5) * 70;
          const spreadY = (Math.random() - 0.5) * 30;
          // Arc bends sideways a little and rises above the straight line
          const midX = startX + (endX - startX) * 0.35 + spreadX;
          const midY = startY + (endY - startY) * 0.45 - 40 - Math.random() * 40;
          return {
            id: `sprite-${batchId}-${i}`,
            kind,
            startX: startX + spreadX * 0.3,
            startY: startY + spreadY * 0.3,
            midX,
            midY,
            endX: endX + (hasVisibleTarget ? 0 : (Math.random() - 0.5) * 44),
            endY: endY + (hasVisibleTarget ? 0 : (Math.random() - 0.5) * 24),
            delay: i * stagger,
            duration: baseDuration + (i % 3) * 0.06,
            rotate: (Math.random() - 0.5) * 220,
            scale: 0.95 + Math.random() * 0.2,
          };
        }
      );
      const landMs = (s: FlyingCookieSprite) => Math.round((s.delay + s.duration * LAND_AT) * 1000);
      const firstLandMs = landMs(newSprites[0]);

      setSprites((prev) => [...prev, ...newSprites]);

      // Target glow pulse right as cookies start arriving
      if (hasVisibleTarget) {
        const glowId = `glow-${batchId}`;
        scheduleTimeout(() => {
          setTargetGlows((prev) => [...prev, { id: glowId, kind, x: endX, y: endY }]);
          scheduleTimeout(() => {
            setTargetGlows((prev) => prev.filter((g) => g.id !== glowId));
          }, 950);
        }, firstLandMs);
      }

      // Per-cookie landing ticks + ascending chime (fired exactly when each cookie reaches the icon)
      newSprites.forEach((sprite, idx) => {
        const landTimeMs = landMs(sprite);
        scheduleTimeout(() => {
          if (playSound) {
            playCookieLandChime(idx, newSprites.length, cfg.chimeBase, cfg.chimeSpan);
          }
          window.dispatchEvent(
            new CustomEvent(cfg.tickEvent, { detail: { index: idx, total: newSprites.length } })
          );
        }, landTimeMs);
      });

      // Fire main impact event + counter increment + toast when cookies land
      const firstImpactMs = firstLandMs;
      scheduleTimeout(() => {
        // Release the HUD hold first so the counter starts ticking up as the cookies land
        release(kind, heldAmount);
        window.dispatchEvent(
          new CustomEvent(cfg.collectedEvent, { detail: { amount } })
        );
        onImpact?.(amount);

        if (playSound) {
          try {
            soundManager.play('pop');
          } catch (_) {}
        }

        const toastId = `toast-${batchId}`;
        setToasts((prev) => [
          ...prev,
          {
            id: toastId,
            kind,
            x: endX,
            y: hasVisibleTarget ? endY + 32 : endY - 12,
            amount,
          },
        ]);

        scheduleTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== toastId));
        }, 1250);
      }, firstImpactMs);

      // Clean up sprites after all finish flying
      const cleanupMs = Math.round((count * stagger + baseDuration + 0.5) * 1000);
      scheduleTimeout(() => {
        const ids = new Set(newSprites.map((s) => s.id));
        setSprites((prev) => prev.filter((s) => !ids.has(s.id)));
      }, cleanupMs);
    },
    [scheduleTimeout, release]
  );

  const stopPolling = useCallback((kind: CollectKind) => {
    const timer = pollTimerRef.current[kind];
    if (timer) {
      window.clearInterval(timer);
      pollTimerRef.current[kind] = null;
    }
    visibleStreakRef.current[kind] = 0;
  }, []);

  /** Starts a flight after `delayMs` (immediately when 0). */
  const launchAfter = useCallback(
    (delayMs: number, params: Parameters<typeof launchFlight>[0]) => {
      if (delayMs > 0) {
        scheduleTimeout(() => launchFlight(params), delayMs);
      } else {
        launchFlight(params);
      }
    },
    [launchFlight, scheduleTimeout]
  );

  const flushQueue = useCallback((kind: CollectKind) => {
    const now = Date.now();
    // Drop flights that waited too long; release their hold so the counter catches up
    const fresh: QueuedFlight[] = [];
    queueRef.current[kind].forEach((q) => {
      if (now - q.queuedAt > QUEUE_MAX_AGE_MS) {
        release(kind, q.heldAmount);
      } else {
        fresh.push(q);
      }
    });
    queueRef.current[kind] = fresh;
    if (fresh.length === 0) {
      stopPolling(kind);
      return;
    }

    const selector = fresh[fresh.length - 1].targetSelector;
    if (!findVisibleHudTarget(selector)) {
      visibleStreakRef.current[kind] = 0;
      return;
    }
    // Require the HUD to be visible for two consecutive polls so it has settled in place
    visibleStreakRef.current[kind] += 1;
    if (visibleStreakRef.current[kind] < 2) return;

    queueRef.current[kind] = [];
    stopPolling(kind);

    // Merge everything that queued up into a single flight (one "+N" toast)
    const origin = [...fresh].reverse().find((q) => q.fromPoint)?.fromPoint;
    const total = fresh.reduce((sum, q) => sum + q.amount, 0);
    const totalHeld = fresh.reduce((sum, q) => sum + q.heldAmount, 0);
    const hasCallbacks = fresh.some((q) => typeof q.onImpact === 'function');
    const delayMs = Math.max(0, ...fresh.map((q) => q.delayMs));
    launchAfter(delayMs, {
      kind,
      amount: total,
      startX: origin?.x ?? window.innerWidth / 2,
      startY: origin?.y ?? window.innerHeight * 0.55,
      targetSelector: selector,
      playSound: fresh.some((q) => q.playSound),
      heldAmount: totalHeld,
      onImpact: hasCallbacks
        ? () => {
            fresh.forEach((q) => {
              try { q.onImpact?.(q.amount); } catch (_) {}
            });
          }
        : undefined,
    });
  }, [launchAfter, release, stopPolling]);

  const triggerCookieCollect = useCallback(
    (options: CookieCollectOptions = {}) => {
      if (typeof window === 'undefined') return;

      const kind: CollectKind = options.kind === 'xp' ? 'xp' : 'cookies';
      const {
        amount = 10,
        fromElement,
        fromPoint,
        targetSelector = KIND_CONFIG[kind].targetSelector,
        playSound = true,
        onImpact,
        queueUntilVisible = false,
        holdCounter = true,
      } = options;
      const delayMs =
        Number.isFinite(options.delayMs) && (options.delayMs as number) > 0
          ? (options.delayMs as number)
          : 0;

      const safeAmount = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
      if (safeAmount <= 0) return;

      // Determine origin coordinates
      let origin: { x: number; y: number } | undefined;
      if (fromPoint) {
        origin = { x: fromPoint.x, y: fromPoint.y };
      } else if (fromElement) {
        const rect = fromElement.getBoundingClientRect();
        if (rect.width > 0 || rect.height > 0) {
          origin = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
        }
      }

      const heldAmount = holdCounter ? hold(kind, safeAmount) : 0;

      if (queueUntilVisible) {
        const queue = queueRef.current[kind];
        queue.push({
          amount: safeAmount,
          fromPoint: origin,
          targetSelector,
          playSound,
          onImpact,
          heldAmount,
          queuedAt: Date.now(),
          delayMs,
        });
        // Fast path: HUD already visible and nothing else waiting -> fly right away
        if (queue.length === 1 && findVisibleHudTarget(targetSelector)) {
          visibleStreakRef.current[kind] = 1;
          flushQueue(kind);
          return;
        }
        if (!pollTimerRef.current[kind]) {
          visibleStreakRef.current[kind] = 0;
          pollTimerRef.current[kind] = window.setInterval(() => flushQueue(kind), QUEUE_POLL_MS);
        }
        return;
      }

      launchAfter(delayMs, {
        kind,
        amount: safeAmount,
        startX: origin?.x ?? window.innerWidth / 2,
        startY: origin?.y ?? window.innerHeight * 0.65,
        targetSelector,
        playSound,
        onImpact,
        heldAmount,
      });
    },
    [hold, flushQueue, launchAfter]
  );

  const triggerXpCollect = useCallback(
    (options: Omit<CookieCollectOptions, 'kind'> = {}) => {
      triggerCookieCollect({ ...options, kind: 'xp' });
    },
    [triggerCookieCollect]
  );

  const value = useMemo(
    () => ({ triggerCookieCollect, triggerXpCollect }),
    [triggerCookieCollect, triggerXpCollect]
  );

  const overlay = (
    <div
      className="fixed inset-0 pointer-events-none z-[99998] overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Destination Golden Target Glow Pulse */}
      <AnimatePresence>
        {targetGlows.map((g) => (
          <motion.div
            key={g.id}
            initial={{ x: g.x - 24, y: g.y - 24, scale: 0.6, opacity: 0.9 }}
            animate={{ scale: [0.7, 1.85, 2.2], opacity: [0.85, 0.45, 0] }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.85, ease: 'easeOut' }}
            className={`fixed top-0 left-0 w-12 h-12 rounded-full blur-[2px] ring-4 ${
              g.kind === 'xp'
                ? 'bg-indigo-400/55 ring-violet-300/80'
                : 'bg-amber-400/55 ring-amber-300/80'
            }`}
          />
        ))}
      </AnimatePresence>

      {/* Flying Cookies */}
      <AnimatePresence>
        {sprites.map((s) => {
          const flight = {
            initial: {
              x: s.startX - 16,
              y: s.startY - 16,
              scale: 0.4,
              opacity: 0,
              rotate: 0,
            },
            animate: {
              // 4 keyframes each, matching `times`: start -> top of arc -> icon -> stay on icon
              x: [s.startX - 16, s.midX - 16, s.endX - 16, s.endX - 16],
              y: [s.startY - 16, s.midY - 16, s.endY - 16, s.endY - 16],
              // Shrinks to roughly the HUD icon's size as it arrives, so it "drops into" it
              scale: [0.6, s.scale * 1.15, 0.6, 0.45],
              opacity: [0, 1, 1, 0],
              rotate: [0, s.rotate * 0.6, s.rotate, s.rotate],
            },
            exit: { opacity: 0 },
            transition: {
              duration: s.duration,
              delay: s.delay,
              // Smooth ease-in-out between keyframes: lifts off softly, glides, settles in
              ease: [0.45, 0, 0.25, 1] as [number, number, number, number],
              times: [0, 0.42, 0.94, 1],
              // Fully visible for the whole flight; only vanishes once it is on the icon
              opacity: {
                duration: s.duration,
                delay: s.delay,
                ease: 'linear' as const,
                times: [0, 0.12, 0.95, 1],
              },
            },
          };
          return s.kind === 'xp' ? (
            <motion.div
              key={s.id}
              {...flight}
              className="fixed top-0 left-0 w-8 h-8 flex items-center justify-center drop-shadow-[0_6px_14px_rgba(99,102,241,0.55)] will-change-transform"
            >
              <Zap className="w-7 h-7 fill-indigo-500 text-violet-600" strokeWidth={1.75} />
            </motion.div>
          ) : (
            <motion.img
              key={s.id}
              src={cookiesIcon}
              alt=""
              draggable={false}
              {...flight}
              className="fixed top-0 left-0 w-8 h-8 object-contain drop-shadow-[0_6px_14px_rgba(245,158,11,0.55)] will-change-transform"
            />
          );
        })}
      </AnimatePresence>

      {/* Floating +X Cookie Toast */}
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.id}
            initial={{
              x: t.x,
              y: t.y + 8,
              opacity: 0,
              scale: 0.75,
            }}
            animate={{
              x: t.x,
              y: t.y - 20,
              opacity: [0, 1, 1, 0],
              scale: [0.8, 1.15, 1, 0.95],
            }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            style={{ translateX: '-50%' }}
            className={`fixed top-0 left-0 px-3.5 py-1 rounded-full text-white font-black text-xs sm:text-sm flex items-center gap-1.5 whitespace-nowrap border ${
              t.kind === 'xp'
                ? 'bg-gradient-to-r from-indigo-500 to-violet-500 shadow-[0_6px_18px_rgba(99,102,241,0.45)] border-indigo-200/80'
                : 'bg-gradient-to-r from-amber-500 to-orange-500 shadow-[0_6px_18px_rgba(245,158,11,0.45)] border-amber-200/80'
            }`}
          >
            {t.kind === 'xp' ? (
              <>
                <span>+{t.amount} XP</span>
                <Zap className="w-4 h-4 fill-white text-white" strokeWidth={2} />
              </>
            ) : (
              <>
                <span>+{t.amount}</span>
                <img
                  src={cookiesIcon}
                  alt=""
                  className="w-4 h-4 object-contain"
                  draggable={false}
                />
              </>
            )}
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  return (
    <CookieCollectContext.Provider value={value}>
      {children}
      {mounted && typeof document !== 'undefined' && document.body
        ? createPortal(overlay, document.body)
        : null}
    </CookieCollectContext.Provider>
  );
};

export default CookieCollectProvider;
