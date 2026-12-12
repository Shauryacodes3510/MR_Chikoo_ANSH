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
import cookiesIcon from '@/cookies.webp';
import { soundManager } from '../../lib/sounds';

export const COOKIE_COLLECTED_EVENT = 'CHIKOO_COOKIE_COLLECTED';
export const COOKIE_TICK_EVENT = 'CHIKOO_COOKIE_TICK';

export interface CookieCollectOptions {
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
}

const DEFAULT_TARGET_SELECTOR = '[data-hud-target="cookies"], #tour-coins';
/** Queued flights that never find a visible HUD are dropped after this long (counter is released). */
const QUEUE_MAX_AGE_MS = 45000;
const QUEUE_POLL_MS = 250;

// ---------------------------------------------------------------------------
// HUD counter hold store (module level so it survives HUD unmount/remount)
// ---------------------------------------------------------------------------
// While cookies are in flight (or queued), the HUD shows `balance - held` so the
// number does not jump before the cookies land. Released on impact.
let heldCookieTotal = 0;
const holdListeners = new Set<() => void>();

function changeHeldCookies(delta: number) {
  if (!Number.isFinite(delta) || delta === 0) return;
  heldCookieTotal = Math.max(0, heldCookieTotal + delta);
  holdListeners.forEach((l) => {
    try { l(); } catch (_) {}
  });
}

function subscribeHeldCookies(listener: () => void) {
  holdListeners.add(listener);
  return () => {
    holdListeners.delete(listener);
  };
}

export function getHeldCookieTotal(): number {
  return heldCookieTotal;
}

/** Number of cookies that have been earned but have not visually landed in the HUD yet. */
export function useHeldCookieTotal(): number {
  return useSyncExternalStore(subscribeHeldCookies, getHeldCookieTotal, () => 0);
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
}

interface CookieCollectContextValue {
  triggerCookieCollect: (options?: CookieCollectOptions) => void;
}

interface FlyingCookieSprite {
  id: string;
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
  x: number;
  y: number;
  amount: number;
}

interface TargetGlowPulse {
  id: string;
  x: number;
  y: number;
}

const CookieCollectContext = createContext<CookieCollectContextValue>({
  triggerCookieCollect: () => {},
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
function playCookieLandChime(stepIndex: number, total: number) {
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
    // Ascending pentatonic-ish chime from 580Hz -> 1040Hz
    const freq = 580 + progress * 460;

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

  // Cookies currently held by this provider (released on unmount so the HUD never gets stuck)
  const outstandingHeldRef = useRef(0);
  const queueRef = useRef<QueuedFlight[]>([]);
  const pollTimerRef = useRef<number | null>(null);
  const visibleStreakRef = useRef(0);

  const hold = useCallback((amount: number) => {
    if (amount <= 0) return 0;
    outstandingHeldRef.current += amount;
    changeHeldCookies(amount);
    return amount;
  }, []);

  const release = useCallback((amount: number) => {
    if (amount <= 0) return;
    const real = Math.min(amount, outstandingHeldRef.current);
    outstandingHeldRef.current -= real;
    changeHeldCookies(-real);
  }, []);

  useEffect(() => {
    return () => {
      if (pollTimerRef.current) window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
      queueRef.current = [];
      if (outstandingHeldRef.current > 0) {
        changeHeldCookies(-outstandingHeldRef.current);
        outstandingHeldRef.current = 0;
      }
    };
  }, []);

  const launchFlight = useCallback(
    (params: {
      amount: number;
      startX: number;
      startY: number;
      targetSelector: string;
      playSound: boolean;
      onImpact?: (amount: number) => void;
      heldAmount: number;
    }) => {
      const { amount, startX, startY, targetSelector, playSound, onImpact, heldAmount } = params;

      // Determine target coordinates (HUD cookie pill if visible)
      const targetEl = document.querySelector(targetSelector) as HTMLElement | null;
      const targetRect = targetEl?.getBoundingClientRect();
      const hasVisibleTarget =
        !!targetRect && targetRect.width > 0 && targetRect.height > 0;

      const endX = hasVisibleTarget
        ? targetRect.left + targetRect.width / 2
        : startX;
      const endY = hasVisibleTarget
        ? targetRect.top + targetRect.height / 2
        : Math.max(90, startY - 140);

      const batchId = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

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
          { id: toastId, x: endX, y: endY + (hasVisibleTarget ? 30 : 0), amount },
        ]);
        release(heldAmount);
        window.dispatchEvent(
          new CustomEvent(COOKIE_COLLECTED_EVENT, { detail: { amount } })
        );
        onImpact?.(amount);
        scheduleTimeout(() => {
          setToasts((prev) => prev.filter((t) => t.id !== toastId));
        }, 1050);
        return;
      }

      const count = Math.min(10, Math.max(7, Math.ceil(amount / 10)));
      const baseDuration = hasVisibleTarget ? 0.96 : 0.85;
      const stagger = 0.075;

      const newSprites: FlyingCookieSprite[] = Array.from({ length: count }).map(
        (_, i) => {
          const spreadX = (Math.random() - 0.5) * 110;
          const spreadY = (Math.random() - 0.5) * 50;
          const midX = (startX + endX) / 2 + spreadX;
          const midY = Math.min(startY, endY) - 70 - Math.random() * 65;
          return {
            id: `cookie-${batchId}-${i}`,
            startX: startX + spreadX * 0.25,
            startY: startY + spreadY * 0.25,
            midX,
            midY,
            endX: endX + (hasVisibleTarget ? 0 : (Math.random() - 0.5) * 44),
            endY: endY + (hasVisibleTarget ? 0 : (Math.random() - 0.5) * 24),
            delay: i * stagger,
            duration: baseDuration + (i % 3) * 0.07,
            rotate: (Math.random() - 0.5) * 340,
            scale: 0.88 + Math.random() * 0.3,
          };
        }
      );

      setSprites((prev) => [...prev, ...newSprites]);

      // Target glow pulse right as cookies start arriving
      if (hasVisibleTarget) {
        const glowId = `glow-${batchId}`;
        scheduleTimeout(() => {
          setTargetGlows((prev) => [...prev, { id: glowId, x: endX, y: endY }]);
          scheduleTimeout(() => {
            setTargetGlows((prev) => prev.filter((g) => g.id !== glowId));
          }, 950);
        }, Math.round(baseDuration * 780));
      }

      // Per-cookie landing ticks + ascending chime
      newSprites.forEach((sprite, idx) => {
        const landTimeMs = Math.round((sprite.delay + sprite.duration * 0.88) * 1000);
        scheduleTimeout(() => {
          if (playSound) {
            playCookieLandChime(idx, newSprites.length);
          }
          window.dispatchEvent(
            new CustomEvent(COOKIE_TICK_EVENT, { detail: { index: idx, total: newSprites.length } })
          );
        }, landTimeMs);
      });

      // Fire main impact event + counter increment + toast when cookies land
      const firstImpactMs = Math.round(baseDuration * 850);
      scheduleTimeout(() => {
        // Release the HUD hold first so the counter starts ticking up as the cookies land
        release(heldAmount);
        window.dispatchEvent(
          new CustomEvent(COOKIE_COLLECTED_EVENT, { detail: { amount } })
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
      const cleanupMs = Math.round((count * stagger + baseDuration + 0.35) * 1000);
      scheduleTimeout(() => {
        const ids = new Set(newSprites.map((s) => s.id));
        setSprites((prev) => prev.filter((s) => !ids.has(s.id)));
      }, cleanupMs);
    },
    [scheduleTimeout, release]
  );

  const stopPolling = useCallback(() => {
    if (pollTimerRef.current) {
      window.clearInterval(pollTimerRef.current);
      pollTimerRef.current = null;
    }
    visibleStreakRef.current = 0;
  }, []);

  const flushQueue = useCallback(() => {
    const now = Date.now();
    // Drop flights that waited too long; release their hold so the counter catches up
    const fresh: QueuedFlight[] = [];
    queueRef.current.forEach((q) => {
      if (now - q.queuedAt > QUEUE_MAX_AGE_MS) {
        release(q.heldAmount);
      } else {
        fresh.push(q);
      }
    });
    queueRef.current = fresh;
    if (fresh.length === 0) {
      stopPolling();
      return;
    }

    const selector = fresh[fresh.length - 1].targetSelector;
    if (!findVisibleHudTarget(selector)) {
      visibleStreakRef.current = 0;
      return;
    }
    // Require the HUD to be visible for two consecutive polls so it has settled in place
    visibleStreakRef.current += 1;
    if (visibleStreakRef.current < 2) return;

    queueRef.current = [];
    stopPolling();

    // Merge everything that queued up into a single flight (one "+N" toast)
    const origin = [...fresh].reverse().find((q) => q.fromPoint)?.fromPoint;
    const total = fresh.reduce((sum, q) => sum + q.amount, 0);
    const totalHeld = fresh.reduce((sum, q) => sum + q.heldAmount, 0);
    const hasCallbacks = fresh.some((q) => typeof q.onImpact === 'function');
    launchFlight({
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
  }, [launchFlight, release, stopPolling]);

  const triggerCookieCollect = useCallback(
    (options: CookieCollectOptions = {}) => {
      if (typeof window === 'undefined') return;

      const {
        amount = 10,
        fromElement,
        fromPoint,
        targetSelector = DEFAULT_TARGET_SELECTOR,
        playSound = true,
        onImpact,
        queueUntilVisible = false,
        holdCounter = true,
      } = options;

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

      const heldAmount = holdCounter ? hold(safeAmount) : 0;

      if (queueUntilVisible) {
        queueRef.current.push({
          amount: safeAmount,
          fromPoint: origin,
          targetSelector,
          playSound,
          onImpact,
          heldAmount,
          queuedAt: Date.now(),
        });
        // Fast path: HUD already visible and nothing else waiting -> fly right away
        if (queueRef.current.length === 1 && findVisibleHudTarget(targetSelector)) {
          visibleStreakRef.current = 1;
          flushQueue();
          return;
        }
        if (!pollTimerRef.current) {
          visibleStreakRef.current = 0;
          pollTimerRef.current = window.setInterval(flushQueue, QUEUE_POLL_MS);
        }
        return;
      }

      launchFlight({
        amount: safeAmount,
        startX: origin?.x ?? window.innerWidth / 2,
        startY: origin?.y ?? window.innerHeight * 0.65,
        targetSelector,
        playSound,
        onImpact,
        heldAmount,
      });
    },
    [hold, flushQueue, launchFlight]
  );

  const value = useMemo(
    () => ({ triggerCookieCollect }),
    [triggerCookieCollect]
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
            className="fixed top-0 left-0 w-12 h-12 rounded-full bg-amber-400/55 ring-4 ring-amber-300/80 blur-[2px]"
          />
        ))}
      </AnimatePresence>

      {/* Flying Cookies */}
      <AnimatePresence>
        {sprites.map((s) => (
          <motion.img
            key={s.id}
            src={cookiesIcon}
            alt=""
            draggable={false}
            initial={{
              x: s.startX - 16,
              y: s.startY - 16,
              scale: 0.4,
              opacity: 0,
              rotate: 0,
            }}
            animate={{
              x: [s.startX - 16, s.midX - 16, s.endX - 16],
              y: [s.startY - 16, s.midY - 16, s.endY - 16],
              scale: [0.55, s.scale * 1.25, 0.72],
              opacity: [0, 1, 1, 0],
              rotate: s.rotate,
            }}
            exit={{ opacity: 0 }}
            transition={{
              duration: s.duration,
              delay: s.delay,
              ease: [0.22, 1, 0.36, 1],
              times: [0, 0.45, 0.9, 1],
            }}
            className="fixed top-0 left-0 w-8 h-8 object-contain drop-shadow-[0_6px_14px_rgba(245,158,11,0.55)] will-change-transform"
          />
        ))}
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
            className="fixed top-0 left-0 px-3.5 py-1 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white font-black text-xs sm:text-sm shadow-[0_6px_18px_rgba(245,158,11,0.45)] border border-amber-200/80 flex items-center gap-1.5 whitespace-nowrap"
          >
            <span>+{t.amount}</span>
            <img
              src={cookiesIcon}
              alt=""
              className="w-4 h-4 object-contain"
              draggable={false}
            />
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
