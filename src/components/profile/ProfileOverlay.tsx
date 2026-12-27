import { useEffect, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * Resolve the portal target for profile overlays.
 * Prefers App.tsx's phone-width frame (#app-frame, `relative overflow-hidden`)
 * so overlays fill the app column (absolute inset-0); falls back to
 * document.body (fixed inset-0).
 */
function useOverlayTarget(): { target: HTMLElement | null; inFrame: boolean } {
  const [state, setState] = useState<{ target: HTMLElement | null; inFrame: boolean }>(() => {
    if (typeof document === 'undefined') return { target: null, inFrame: false };
    const frame = document.getElementById('app-frame');
    return { target: frame ?? document.body, inFrame: !!frame };
  });

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const frame = document.getElementById('app-frame');
    const next = frame ?? document.body;
    if (next !== state.target) setState({ target: next, inFrame: !!frame });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return state;
}

/** Close on Escape while `active`. */
function useEscape(active: boolean, onClose: () => void) {
  useEffect(() => {
    if (!active) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [active, onClose]);
}

interface CenteredModalProps {
  open: boolean;
  onClose: () => void;
  /** Close when the backdrop is clicked. */
  closeOnBackdrop?: boolean;
  /** Classes for the card. Should include its own width/bg/padding. */
  cardClassName: string;
  children: ReactNode;
  cardProps?: Record<string, unknown>;
}

/**
 * Centered card modal, portaled above the app status bar / bottom nav.
 * The backdrop is the keyed motion element inside AnimatePresence so its
 * fade-out actually plays.
 */
export function ProfileCenteredModal({
  open,
  onClose,
  closeOnBackdrop = false,
  cardClassName,
  children,
  cardProps,
}: CenteredModalProps) {
  const { target, inFrame } = useOverlayTarget();
  const reduced = !!useReducedMotion();
  useEscape(open, onClose);

  if (!target) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="profile-centered-modal"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className={`${inFrame ? 'absolute' : 'fixed'} inset-0 z-[600] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs`}
          onClick={closeOnBackdrop ? onClose : undefined}
        >
          <motion.div
            initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            animate={reduced ? { opacity: 1 } : { opacity: 1, scale: 1 }}
            exit={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.95 }}
            onClick={(e) => e.stopPropagation()}
            className={`max-h-[85dvh] overflow-y-auto overscroll-contain ${cardClassName}`}
            {...cardProps}
          >
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    target,
  );
}

interface SheetProps {
  open: boolean;
  onClose: () => void;
  /** Rendered in the sticky top bar (left side holds the back button). */
  title: ReactNode;
  titleId: string;
  closeLabel?: string;
  backIcon: ReactNode;
  id?: string;
  children: ReactNode;
}

/**
 * Full-screen sheet that slides up from the bottom of the app frame.
 * Sticky top bar with back/close, scrollable body with safe-area padding.
 */
export function ProfileFullScreenSheet({
  open,
  onClose,
  title,
  titleId,
  closeLabel = 'Close',
  backIcon,
  id,
  children,
  className = '',
}: SheetProps & { /** Added to the outermost element. */ className?: string }) {
  const { target, inFrame } = useOverlayTarget();
  const reduced = !!useReducedMotion();
  useEscape(open, onClose);

  if (!target) return null;

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="profile-fullscreen-sheet"
          id={id}
          role="dialog"
          aria-modal="true"
          aria-labelledby={titleId}
          initial={reduced ? { opacity: 0 } : { y: '100%' }}
          animate={reduced ? { opacity: 1 } : { y: 0 }}
          exit={reduced ? { opacity: 0 } : { y: '100%' }}
          transition={reduced ? { duration: 0.15 } : { type: 'spring', damping: 32, stiffness: 320, mass: 0.9 }}
          className={`${inFrame ? 'absolute' : 'fixed'} inset-0 z-[600] flex flex-col bg-[#F2F2F7] dark:bg-[#191919] text-[#172033] dark:text-white text-left ${className}`}
        >
          {/* Sticky top bar */}
          <div
            className="sticky top-0 z-10 shrink-0 bg-[#F2F2F7]/90 dark:bg-[#191919]/90 backdrop-blur-md border-b border-slate-200/70 dark:border-slate-800/70"
            style={{ paddingTop: 'env(safe-area-inset-top)' }}
          >
            <div className="relative flex items-center h-14 px-1">
              <button
                type="button"
                onClick={onClose}
                aria-label={closeLabel}
                className="w-11 h-11 flex items-center justify-center rounded-full text-[#8B35E8] dark:text-purple-300 hover:bg-slate-200/60 dark:hover:bg-slate-800/60 cursor-pointer active:scale-95 transition"
              >
                {backIcon}
              </button>
              <h3
                id={titleId}
                className="absolute left-1/2 -translate-x-1/2 text-base font-black text-[#172033] dark:text-white pointer-events-none"
              >
                {title}
              </h3>
            </div>
          </div>

          {/* Scrollable body */}
          <div
            className="flex-1 min-h-0 overflow-y-auto overscroll-contain"
            style={{ paddingBottom: 'calc(env(safe-area-inset-bottom) + 24px)' }}
          >
            {children}
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    target,
  );
}

/** iOS-style grouped section with an uppercase label. */
export function SettingsSection({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <section className="px-4 pt-5">
      <h4 className="px-3 pb-1.5 text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </h4>
      <div className="rounded-2xl bg-white dark:bg-[#242424] border border-slate-200/70 dark:border-slate-800 overflow-hidden divide-y divide-slate-100 dark:divide-slate-800">
        {children}
      </div>
    </section>
  );
}

/** Rounded icon chip used at the start of each settings row. */
export function SettingsIcon({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${className}`}>
      {children}
    </span>
  );
}
