import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, ChevronLeft, Clock, Loader2, ShieldCheck, X } from 'lucide-react';
import { CARD, MUTED, PAGE_BG } from '../../../components/profile/ProfileUi';
import { ChikooMascot, WINTER_ROOT } from '../winter/Winter';
import ConfettiEffect from '../../../components/ConfettiEffect';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { isPerfLite } from '../../../lib/perfMode';
import { goToMainSite, isLearnHostWeb } from '../../../lib/mainSite';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { usePlanner, usePlannerBack } from '../lib/PlannerContext';
import { canBuyPlannerHere, startPlannerPayment } from '../lib/payment';
import { FREE_WEEKLY_TASKS, PAID_MAX_GOALS, PLANNER_PRICE_PAISE } from '../plannerTypes';
import { BTN_MAIN, BTN_SOFT, FOCUS } from './Roadmap';

/* ── Dialog shared by the planner screens ────────────────────────────────── */

/** Open dialogs, bottom to top: only the top one listens to Escape and Tab. */
const stack: symbol[] = [];
const FOCUSABLE = 'button:not([disabled]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/** A bottom sheet, or a full page that slides in. Traps focus, closes on Escape, gives focus back. */
export function PlannerDialog({
  open, onClose, title, children, variant = 'sheet', locked = false, footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  variant?: 'sheet' | 'page';
  /** While true it can't be closed, e.g. during a payment. */
  locked?: boolean;
  footer?: ReactNode;
}) {
  const { t } = useTranslation();
  const reduced = !!useReducedMotion();
  const titleId = useId();
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const live = useRef({ onClose, locked });
  live.current = { onClose, locked };

  usePlannerBack(open, () => { if (!locked) onClose(); });
  useEffect(() => { setTarget(document.getElementById('app-frame') ?? document.body); }, []);

  useEffect(() => {
    if (!open || !target) return;
    const me = Symbol('dialog');
    stack.push(me);
    const before = document.activeElement as HTMLElement | null;
    const raf = requestAnimationFrame(() => panel.current?.focus({ preventScroll: true }));
    const onKey = (e: KeyboardEvent) => {
      if (stack[stack.length - 1] !== me) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (!live.current.locked) live.current.onClose();
        return;
      }
      const box = panel.current;
      if (e.key !== 'Tab' || !box) return;
      const items = Array.from(box.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.getClientRects().length > 0);
      if (!items.length) { e.preventDefault(); box.focus(); return; }
      const first = items[0];
      const last = items[items.length - 1];
      const at = document.activeElement;
      if (e.shiftKey && (at === first || at === box || !box.contains(at))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (at === last || !box.contains(at))) { e.preventDefault(); first.focus(); }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey, true);
      const i = stack.indexOf(me);
      if (i >= 0) stack.splice(i, 1);
      if (before?.isConnected) before.focus({ preventScroll: true });
    };
  }, [open, target]);

  if (!target) return null;
  const pos = target.id === 'app-frame' ? 'absolute' : 'fixed';
  const page = variant === 'page';
  const hidden = reduced ? { opacity: 0 } : page ? { x: '100%' } : { y: '100%' };
  const shown = reduced ? { opacity: 1 } : page ? { x: 0 } : { y: 0 };
  const closeButton = (
    <button
      type="button"
      onClick={() => { soundManager.play('click'); onClose(); }}
      disabled={locked}
      aria-label={page ? t('Back') : t('Close')}
      className={`w-[44px] h-[44px] shrink-0 flex items-center justify-center cursor-pointer active:scale-95 transition disabled:opacity-40 ${CARD} ${FOCUS}`}
    >
      {page ? <ChevronLeft size={20} /> : <X size={19} />}
    </button>
  );

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="planner-dialog"
          exit={{ opacity: 1, transition: { duration: 0.25 } }}
          className={`${WINTER_ROOT} ${pos} inset-0 ${page ? 'z-[590]' : 'z-[600]'} flex flex-col justify-end overflow-hidden`}
        >
          {!page && (
            <motion.div
              aria-hidden
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => { if (!locked) onClose(); }}
              className="absolute inset-0 bg-black/50"
            />
          )}
          <motion.div
            ref={panel}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            tabIndex={-1}
            initial={hidden}
            animate={shown}
            exit={hidden}
            transition={reduced ? { duration: 0.15 } : { type: 'spring', damping: 34, stiffness: 340 }}
            className={`relative w-full mx-auto flex flex-col outline-none text-left font-sans text-[#172033] dark:text-white ${PAGE_BG} ${
              page ? 'h-full' : 'max-w-[480px] max-h-[92%] rounded-t-[1.75rem] shadow-2xl'
            }`}
          >
            <header
              className="w-full max-w-md mx-auto shrink-0 flex items-center gap-3 px-4 pb-3"
              style={{ paddingTop: page ? 'calc(env(safe-area-inset-top, 0px) + 14px)' : 16 }}
            >
              {page && closeButton}
              <h2 id={titleId} className="min-w-0 flex-1 font-display font-black text-[20px] leading-tight tracking-tight break-words">{title}</h2>
              {!page && closeButton}
            </header>
            <div
              className="flex-1 min-h-0 overflow-y-auto overscroll-contain"
              style={{ paddingBottom: footer ? 8 : 'calc(env(safe-area-inset-bottom, 0px) + 24px)' }}
            >
              <div className="w-full max-w-md mx-auto px-4 pt-0.5">{children}</div>
            </div>
            {footer && (
              <div className="shrink-0 w-full max-w-md mx-auto px-4 pt-3" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 18px)' }}>
                {footer}
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    target,
  );
}

/** Razorpay only works on mrchikoo.com, so a browser on learn.mrchikoo.com moves there to pay. Never in the Android app. */
export const canOfferPlan = () => isLearnHostWeb() || canBuyPlannerHere();

/* ── The offer ───────────────────────────────────────────────────────────── */

type State = 'idle' | 'paying' | 'unlocking' | 'waiting' | 'done' | 'cancelled' | 'failed';
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function OfferSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { t } = useTranslation();
  const { home, reload } = usePlanner();
  const [state, setState] = useState<State>('idle');
  const [message, setMessage] = useState('');
  const paid = home.access.paid;
  const paidRef = useRef(paid);
  paidRef.current = paid;
  const alive = useRef(true);
  const busy = useRef(false);
  const payOnMainSite = isLearnHostWeb();
  const canBuy = canOfferPlan();
  const price = PLANNER_PRICE_PAISE / 100;

  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);
  useEffect(() => {
    if (open) setState((s) => (s === 'cancelled' || s === 'failed' || s === 'done' ? 'idle' : s));
  }, [open]);
  // The webhook can unlock it a little later, after any reload.
  useEffect(() => {
    if (paid && (state === 'unlocking' || state === 'waiting')) {
      setState('done');
      soundManager.play('complete');
      haptic('complete');
    }
  }, [paid, state]);

  const unlock = async () => {
    setState('unlocking');
    for (let i = 0; i < 5; i += 1) {
      try { await reload(); } catch { /* try again */ }
      await wait(i === 0 ? 100 : 2000);
      if (!alive.current || paidRef.current) return;
    }
    setState('waiting');
  };

  const pay = async () => {
    if (busy.current) return;
    soundManager.play('click');
    haptic('tap');
    if (payOnMainSite) {
      goToMainSite('/app?open=planner-offer');
      return;
    }
    busy.current = true;
    setMessage('');
    setState('paying');
    try {
      const result = await startPlannerPayment();
      if (!alive.current) return;
      // A reference without ok: Razorpay took the payment, we could not confirm it yet. Never offer to pay again.
      if (result.ok || result.reference) await unlock();
      else {
        setMessage(result.message ?? '');
        setState(result.cancelled ? 'cancelled' : 'failed');
      }
    } catch {
      if (alive.current) setState('failed');
    } finally {
      busy.current = false;
    }
  };

  const checkAgain = async () => {
    if (busy.current) return;
    busy.current = true;
    try { await unlock(); } finally { busy.current = false; }
  };

  const perks = [
    t('Up to {count} goals at the same time', { count: PAID_MAX_GOALS }),
    t('New tasks every week, made for you'),
    t('All board looks'),
    t('Live video of your board'),
    t('Wallpaper for your phone'),
    t('A4 page to print'),
  ];
  const locked = state === 'paying';
  const unlocked = paid || state === 'done';

  let content: ReactNode;
  let footer: ReactNode;
  if (unlocked) {
    content = (
      <div className="flex flex-col items-center text-center gap-2 pb-2" role="status">
        <ChikooMascot pose="celebrating" size="lg" animate={!isPerfLite()} />
        <p className="font-display font-black text-[22px] leading-tight">{t('Your full plan is open!')}</p>
        <p className={`text-[14px] ${MUTED}`}>{t('It is yours for good. You never have to pay for it again.')}</p>
      </div>
    );
    footer = <button type="button" className={BTN_MAIN} onClick={onClose}>{t("Let's go")}</button>;
  } else if (state === 'unlocking' || state === 'waiting') {
    content = (
      <div className={`${CARD} p-5 flex flex-col items-center text-center gap-3`} role="status">
        {state === 'unlocking'
          ? <Loader2 size={34} className="animate-spin text-[#8B35E8]" aria-hidden />
          : <Clock size={34} className="text-amber-500" aria-hidden />}
        <p className="font-display font-black text-[19px] leading-tight">
          {state === 'unlocking' ? t('Paid, opening your full plan...') : t('We are still checking your payment')}
        </p>
        <p className={`text-[14px] leading-relaxed ${MUTED}`}>
          {state === 'unlocking'
            ? t('This takes a few seconds.')
            : t('This is taking a little longer than usual. Please do not pay again. Your full plan opens by itself as soon as the payment is confirmed.')}
        </p>
      </div>
    );
    footer = state === 'waiting' ? <button type="button" className={BTN_MAIN} onClick={checkAgain}>{t('Check again')}</button> : undefined;
  } else {
    content = (
      <div className="space-y-3.5">
        <p className="text-[14.5px] leading-relaxed">
          {canBuy
            ? t('Like planning with Chikoo? Open everything with one payment.')
            : t('The full plan is not available in the app yet. Your free plan keeps working here.')}
        </p>
        <div className={`${CARD} p-4`}>
          <h3 className="font-display font-black text-[16px]">{t('What is in the full plan')}</h3>
          <ul className="mt-2.5 space-y-2.5">
            {perks.map((perk) => (
              <li key={perk} className="flex items-start gap-2.5 text-[14px] font-semibold leading-snug">
                <span aria-hidden className="w-5 h-5 shrink-0 rounded-full bg-[#10b981] text-white flex items-center justify-center">
                  <Check size={12} strokeWidth={4} />
                </span>
                {perk}
              </li>
            ))}
          </ul>
        </div>
        {canBuy && (
          <div className="rounded-2xl border border-amber-200 dark:border-amber-500/30 bg-amber-50 dark:bg-amber-500/10 p-4 flex items-center gap-3">
            <p className="font-display font-black text-[34px] leading-none tabular-nums">₹{price}</p>
            <p className="text-[13.5px] font-semibold leading-snug">{t('One payment. No monthly fee. It stays open for good.')}</p>
          </div>
        )}
        <p className={`text-[13px] leading-relaxed ${MUTED}`}>
          {canBuy
            ? t('Staying free is fine too. You keep your goal, your board and everything you finished, and you still get {count} tasks a week. Paying does not help your place in the group.', { count: FREE_WEEKLY_TASKS })
            : t('You keep your goal, your board and everything you finished.')}
        </p>
        {canBuy && (
          <p className="flex items-start gap-2 text-[13px] font-semibold leading-snug">
            <ShieldCheck size={18} className="shrink-0 text-[#10b981]" aria-hidden />
            {t('Under 18? Please pay together with a parent or guardian.')}
          </p>
        )}
      </div>
    );
    footer = canBuy ? (
      <div className="space-y-3">
        <div aria-live="polite">
          {state === 'cancelled' && (
            <p className={`text-center text-[13px] font-semibold ${MUTED}`}>{t('Payment closed. You can try again any time.')}</p>
          )}
          {state === 'failed' && (
            <p className="text-center text-[13px] font-semibold text-rose-600 dark:text-rose-400">
              {message ? t(message) : t('The payment did not go through. Please try again.')}
            </p>
          )}
        </div>
        <button type="button" className={BTN_MAIN} onClick={pay} disabled={locked}>
          {locked ? <><Loader2 size={18} className="animate-spin" aria-hidden /> {t('Opening payment...')}</> : t('Pay ₹{price} once', { price })}
        </button>
        <button type="button" className={BTN_SOFT} onClick={onClose} disabled={locked}>{t('Stay on the free plan')}</button>
      </div>
    ) : (
      <button type="button" className={BTN_MAIN} onClick={onClose}>{t('Okay')}</button>
    );
  }

  return (
    <PlannerDialog open={open} onClose={onClose} title={unlocked ? t('Thank you!') : t('The full plan')} locked={locked} footer={footer}>
      {content}
      <ConfettiEffect active={state === 'done'} />
    </PlannerDialog>
  );
}
