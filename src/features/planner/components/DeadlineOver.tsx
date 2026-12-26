import { useState } from 'react';
import { Trophy } from 'lucide-react';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { PlannerApiError, plannerApi } from '../lib/api';
import { usePlanner } from '../lib/PlannerContext';
import ChikooArt from './ChikooArt';
import DeadlinePicker from './DeadlinePicker';
import { ChunkyButton } from './PlannerTabs';

/** A dream's date has passed: reached, more time, or a new dream in its place? Stays until the person answers. */
export default function DeadlineOver() {
  const { t } = useTranslation();
  const { home, finishDream, startDream, reload, notify } = usePlanner();
  const [moving, setMoving] = useState(false);
  const [busy, setBusy] = useState(false);
  const goal = home.goals.find((g) => g.status === 'active' && g.deadline && g.deadline < home.today);
  if (!goal) return null;
  const finish = async () => { setBusy(true); await finishDream(goal); setBusy(false); };
  const move = async (deadline: string | null) => {
    if (!deadline || busy) return;
    setBusy(true);
    try {
      await plannerApi.updateGoal(goal.id, { deadline });
      await reload();
      setMoving(false);
      notify(t('New date saved. Chikoo planned again.'));
    } catch (e) {
      notify(t(e instanceof PlannerApiError ? e.message : 'That did not work. Please try again.'));
    } finally {
      setBusy(false);
    }
  };
  return (
    <section aria-label={goal.title} className="rounded-[28px] bg-[#FFF1D6] dark:bg-[#33280F] px-5 pt-4 pb-5">
      <div className="flex items-center gap-3">
        <ChikooArt pose="talk1" width={84} />
        <div className="min-w-0">
          <p className="text-[14px] font-bold break-words">{goal.title}</p>
          <h2 className="mt-0.5 font-display font-black text-[20px] leading-snug">{t('The date is here. Did you reach it?')}</h2>
        </div>
      </div>
      <ChunkyButton className="w-full mt-4" busy={busy && !moving} disabled={busy} onClick={() => void finish()}><Trophy size={19} aria-hidden /> {t('Yes, I reached it!')}</ChunkyButton>
      {moving ? (
        <div className="mt-4">
          <p className="mb-2 text-[14.5px] font-bold">{t('What is the new date?')}</p>
          <DeadlinePicker value={null} today={home.today} none={false} disabled={busy} onChange={(d) => void move(d)} />
        </div>
      ) : <ChunkyButton tone="white" className="w-full mt-3" disabled={busy} onClick={() => setMoving(true)}>{t('Give it more time')}</ChunkyButton>}
      <button type="button" disabled={busy} onClick={() => startDream({ replace: goal.id })} className="mt-2 w-full min-h-[44px] font-display font-extrabold text-[15px] underline cursor-pointer">{t('Pause it and start a new dream')}</button>
    </section>
  );
}
