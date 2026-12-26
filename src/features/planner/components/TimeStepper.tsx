import { Minus, Plus } from 'lucide-react';
import { MUTED } from '../../../components/profile/ProfileUi';
import { haptic } from '../../../lib/haptics';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { MAX_MINUTES } from '../lib/timeSplit';

const ROUND = 'w-11 h-11 shrink-0 rounded-full flex items-center justify-center bg-[#8B35E8]/10 dark:bg-purple-400/20 text-[#6420AD] dark:text-purple-200 cursor-pointer active:scale-90 transition disabled:opacity-35 disabled:cursor-default focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B35E8]';

export function StepButton({ up, label, disabled, onClick }: { up: boolean; label: string; disabled?: boolean; onClick: () => void }) {
  return <button type="button" aria-label={label} disabled={disabled} onClick={onClick} className={ROUND}>{up ? <Plus size={19} strokeWidth={3} aria-hidden /> : <Minus size={19} strokeWidth={3} aria-hidden />}</button>;
}

/** Any daily time: hours and minutes, each with - and +. */
export default function TimeStepper({ value, min, max = MAX_MINUTES, onChange }: { value: number; min: number; max?: number; onChange: (minutes: number) => void }) {
  const { t } = useTranslation();
  const set = (v: number) => { haptic('tap'); onChange(Math.min(max, Math.max(min, v))); };
  const part = (name: string, shown: number, by: number) => (
    <div role="group" aria-label={name} className="flex-1 min-w-0 flex items-center justify-between">
      <StepButton up={false} label={`${name} -`} disabled={value <= min || (by === 60 && value < 60)} onClick={() => set(value - by)} />
      <span className="text-center" aria-live="polite">
        <span className="block font-display font-black text-[24px] leading-none tabular-nums">{shown}</span>
        <span className={`block mt-1 text-[12px] font-bold ${MUTED}`}>{name}</span>
      </span>
      <StepButton up label={`${name} +`} disabled={value >= max} onClick={() => set(value + by)} />
    </div>
  );
  return (
    <div className="rounded-2xl border-2 border-[#8B35E8] dark:border-purple-400 bg-white dark:bg-[#242424] p-3 flex gap-4">
      {part(t('hours'), Math.floor(value / 60), 60)}
      {part(t('minutes'), value % 60, 5)}
    </div>
  );
}
