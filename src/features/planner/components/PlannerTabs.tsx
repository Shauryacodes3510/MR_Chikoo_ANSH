import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Home, ListChecks, Loader2, Route, UserRound, type LucideIcon } from 'lucide-react';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { HOLIDAY_THEME } from '../../../lib/holiday';
import { winterArt } from '../winter/Winter';
import type { PlannerTab } from '../lib/PlannerContext';

type Tab = { id: PlannerTab; label: string; Icon: LucideIcon };
/** Two on each side of Chikoo, who takes the person back to the Mr.Chikoo app. */
const LEFT: Tab[] = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'today', label: 'Today', Icon: ListChecks },
];
const RIGHT: Tab[] = [
  { id: 'steps', label: 'Steps', Icon: Route },
  { id: 'me', label: 'Me', Icon: UserRound },
];

/** The planner's own bar. Same pill as the main bar in App.tsx, which is hidden while the planner is open. */
export default function PlannerTabs({
  tab,
  onChange,
  onChikoo,
  todoCount,
}: {
  tab: PlannerTab;
  onChange: (t: PlannerTab) => void;
  onChikoo: () => void;
  /** Tasks still open today, shown as a dot on Today. */
  todoCount: number;
}) {
  const { t } = useTranslation();
  const button = ({ id, label, Icon }: Tab) => {
    const active = tab === id;
    return (
      <button
        key={id}
        type="button"
        aria-current={active ? 'page' : undefined}
        onClick={() => {
          soundManager.play('click');
          haptic('tap');
          onChange(id);
        }}
        className="relative w-full h-full flex items-center justify-center rounded-full select-none cursor-pointer active:scale-95 transition-transform duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#8B35E8]"
      >
        <span className="relative isolate flex flex-col items-center justify-center rounded-full w-[90%] h-[50px]">
          {active && (
            <motion.span
              layoutId="plannerNavActiveBg"
              className="absolute inset-0 rounded-full -z-10 border bg-[#8B35E8]/10 border-[#8B35E8]/20 dark:bg-purple-400/20 dark:border-purple-400/40"
              transition={{ type: 'spring', stiffness: 380, damping: 25 }}
            />
          )}
          <span className="relative">
            <Icon
              size={22}
              strokeWidth={active ? 2.8 : 2.3}
              className={active ? 'text-[#8B35E8] dark:text-purple-300' : 'text-[#718096] dark:text-slate-400'}
              aria-hidden
            />
            {id === 'today' && todoCount > 0 && !active && (
              <span className="absolute -top-1 -right-1.5 w-2.5 h-2.5 rounded-full bg-pink-500 ring-2 ring-white dark:ring-[#172033]" aria-hidden />
            )}
          </span>
          <span
            className={`mt-0.5 text-[12px] leading-none font-display font-extrabold ${
              active ? 'text-[#8B35E8] dark:text-purple-300' : 'text-[#718096] dark:text-slate-400'
            }`}
          >
            {t(label)}
          </span>
        </span>
      </button>
    );
  };
  return (
    <div
      className="absolute left-4 right-4 z-30 pointer-events-none"
      style={{ bottom: 'calc(1rem + env(safe-area-inset-bottom, 0px))' }}
    >
      <nav
        aria-label={t('Planner')}
        className="w-full max-w-[400px] mx-auto rounded-full border pointer-events-auto backdrop-blur-2xl overflow-hidden transition-colors duration-300 bg-white/85 border-white/50 shadow-[0_8px_32px_rgba(0,0,0,0.12)] dark:bg-[#172033]/95 dark:border-[rgba(226,232,240,0.14)] dark:shadow-[0_8px_32px_rgba(0,0,0,0.45)]"
      >
        <div className="h-[62px] grid grid-cols-5 items-stretch justify-items-center px-1.5">
          {LEFT.map(button)}
          <button
            type="button"
            onClick={() => { soundManager.play('click'); haptic('tap'); onChikoo(); }}
            aria-label={t('Back to the Mr.Chikoo app')}
            className="w-[54px] h-[54px] self-center rounded-[18px] cursor-pointer active:scale-90 transition-transform duration-150 focus:outline-none focus-visible:ring-4 focus-visible:ring-[#8B35E8]/60"
          >
            <img src={HOLIDAY_THEME ? winterArt('chikoo-nav') : '/logo.webp'} alt="" width={54} height={54} draggable={false} className={`w-full h-full rounded-[18px] ${HOLIDAY_THEME ? 'object-contain p-0.5 bg-[#8B45EA] border-2 border-[#E9B8FF]' : 'shadow-[0_3px_0_#1e4fb8]'}`} />
          </button>
          {RIGHT.map(button)}
        </div>
      </nav>
    </div>
  );
}

const TONES = {
  purple: 'bg-[#8B35E8] text-white shadow-[0_4px_0_#6420ad]',
  green: 'bg-[#10b981] text-white shadow-[0_4px_0_#047857]',
  amber: 'bg-amber-500 text-white shadow-[0_4px_0_#b45309]',
  white:
    'bg-white text-[#172033] border border-[#E8ECF3] shadow-[0_4px_0_#d5dbe6] dark:bg-[#303030] dark:text-white dark:border-slate-700 dark:shadow-[0_4px_0_#111]',
} as const;

/** The app's chunky button with a solid bottom edge. */
export function ChunkyButton({
  tone = 'purple',
  busy = false,
  className = '',
  children,
  disabled,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: keyof typeof TONES; busy?: boolean; children: ReactNode }) {
  return (
    <button
      type="button"
      {...rest}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      className={`pl-chunky min-h-[50px] px-5 py-2.5 rounded-2xl font-display font-black text-[15px] leading-tight inline-flex items-center justify-center gap-2 select-none cursor-pointer transition-all duration-100 active:translate-y-1 active:shadow-none disabled:opacity-55 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#8B35E8] dark:focus-visible:ring-offset-[#191919] ${TONES[tone]} ${className}`}
    >
      {busy && <Loader2 size={18} className="animate-spin shrink-0" aria-hidden />}
      {children}
    </button>
  );
}
