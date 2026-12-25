import { useCallback, useEffect, useRef, useState } from 'react';
import { Lock, Mail, Plus, RotateCcw, Shuffle, Trash2 } from 'lucide-react';
import { CARD, MUTED } from '../../../components/profile/ProfileUi';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { haptic } from '../../../lib/haptics';
import { isPerfLite } from '../../../lib/perfMode';
import { PlannerApiError, plannerApi } from '../lib/api';
import { addDays } from '../lib/dates';
import { usePlanner } from '../lib/PlannerContext';
import { playMoment } from '../lib/plannerSounds';
import { CARE_MESSAGE } from '../lib/textChecks';
import { LETTER_MAX, LETTER_OPENS, WIN_MAX, type PlannerKeepsakes, type PlannerWin } from '../plannerTypes';
import { BTN_MAIN, BTN_SOFT, FOCUS, PURPLE_TEXT } from './Roadmap';

const H2 = 'mb-2.5 font-display font-black text-[18px]';
const FIELD = 'w-full rounded-2xl border-2 border-[#E8ECF3] dark:border-slate-700 bg-white dark:bg-[#1d1d1d] px-4 text-[16px] placeholder:text-slate-400 focus:outline-none focus:border-[#8B35E8]';
const STAR = 'M0-11l3 7 8 .7-6 5.300 1.800 8L0 6l-6.800 4 1.800-8-6-5.300 8-.7z';
const STAR_COLOURS = ['#ffc400', '#f5145f', '#0fd0bd', '#8B35E8', '#ff7a2f'];
const YEAR = Array.from({ length: 365 }, (_, i) => addDays('2027-01-01', i));

function Problem({ error }: { error: PlannerApiError | Error | null }) {
  const { t } = useTranslation();
  if (!error) return null;
  // Someone who writes about being hurt gets the kind message in their own language.
  if (error instanceof PlannerApiError && error.code === 'care') {
    return (
      <div role="alert" className="mt-3 rounded-2xl bg-sky-50 dark:bg-sky-500/10 px-4 py-3 text-[14px] leading-relaxed">
        <p className="font-display font-black">{t(CARE_MESSAGE.title)}</p>
        <p className="mt-1 whitespace-pre-line">{t(CARE_MESSAGE.body)}</p>
      </div>
    );
  }
  return <p role="alert" className="mt-2 text-[13px] font-semibold text-rose-600 dark:text-rose-400">{t(error.message)}</p>;
}

/** The year as 365 small dots. */
function YearDots({ days }: { days: string[] }) {
  const { t } = useTranslation();
  const { home } = usePlanner();
  const lit = new Set(days);
  const before = home.today < '2027-01-01';
  return (
    <section>
      <h2 className={H2}>{t('Your 2027 in 365 dots')}</h2>
      <div className={`${CARD} p-4`}>
        <div aria-hidden className="grid gap-[3px]" style={{ gridTemplateColumns: 'repeat(25, minmax(0, 1fr))' }}>
          {YEAR.map((day, i) => (
            <span
              key={day}
              className={`aspect-square rounded-full ${lit.has(day) ? '' : 'bg-slate-200 dark:bg-[#3a3a3a]'} ${day === home.today ? 'ring-2 ring-[#8B35E8] dark:ring-purple-300' : ''}`}
              style={lit.has(day) ? { backgroundColor: `hsl(${Math.round((i / 365) * 330)} 85% 52%)` } : undefined}
            />
          ))}
        </div>
        <p className={`mt-3 text-[13px] font-semibold leading-snug ${MUTED}`}>
          {before
            ? t('It starts on 1 January. Every day you finish a task lights one dot.')
            : t('{count} of 365 days are lit. Finish one task to light today.', { count: days.length })}
        </p>
      </div>
    </section>
  );
}

function Jar({ count, dropping }: { count: number; dropping: boolean }) {
  const shown = Math.min(count, 42);
  return (
    <svg viewBox="0 0 160 190" className="w-[128px] shrink-0" aria-hidden>
      <rect x="10" y="26" width="140" height="158" rx="28" className="fill-sky-100 dark:fill-sky-400/15" />
      {Array.from({ length: shown }, (_, i) => {
        const row = Math.floor(i / 6);
        const last = i === shown - 1;
        return (
          <g key={i} transform={`translate(${32 + (i % 6) * 18 + (row % 2) * 6} ${168 - row * 20})`}>
            <path
              d={STAR}
              transform={`rotate(${((i * 53) % 40) - 20}) scale(0.95)`}
              fill={STAR_COLOURS[i % 5]}
              style={last && dropping ? { animation: 'planner-star-drop 0.55s cubic-bezier(0.5, 0, 0.8, 1.3)' } : undefined}
            />
          </g>
        );
      })}
      <rect x="10" y="26" width="140" height="158" rx="28" fill="none" strokeWidth="6" className="stroke-[#172033] dark:stroke-slate-300" />
      <rect x="26" y="8" width="108" height="20" rx="8" fill="#8B35E8" />
      <rect x="24" y="52" width="9" height="66" rx="4.5" fill="#fff" opacity="0.65" />
      <style>{'@keyframes planner-star-drop{from{translate:0 -150px}to{translate:0 0}}'}</style>
    </svg>
  );
}

function WinsJar({ first }: { first: PlannerWin[] }) {
  const { t } = useTranslation();
  const [wins, setWins] = useState(first);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [drops, setDrops] = useState(0);
  const [drawn, setDrawn] = useState<PlannerWin | null>(null);

  const guard = async (job: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try { await job(); } catch (e) { setError(e as Error); } finally { setBusy(false); }
  };
  const add = () => guard(async () => {
    const { win } = await plannerApi.addWin(text.trim());
    setWins((w) => [win, ...w]);
    setText('');
    setDrawn(null);
    setDrops((n) => n + 1);
    playMoment('win');
    haptic('correct');
  });
  const remove = (win: PlannerWin) => guard(async () => {
    await plannerApi.deleteWin(win.id);
    setWins((w) => w.filter((x) => x.id !== win.id));
    setDrawn(null);
  });
  const draw = () => {
    const others = wins.filter((w) => w.id !== drawn?.id);
    const next = (others.length ? others : wins)[Math.floor(Math.random() * (others.length || wins.length))];
    playMoment('task');
    haptic('tap');
    setDrawn(next);
  };

  return (
    <section>
      <h2 className={H2}>{t('My wins jar')}</h2>
      <div className={`${CARD} p-4`}>
        <div className="flex items-center gap-4">
          <Jar key={drops} count={wins.length} dropping={drops > 0 && !isPerfLite()} />
          <div className="flex-1 min-w-0" aria-live="polite">
            {drawn ? (
              <>
                <p className="font-display font-extrabold text-[16px] leading-snug break-words">{drawn.text}</p>
                <button type="button" disabled={busy} onClick={() => void remove(drawn)} className={`mt-1 min-h-[44px] flex items-center gap-1.5 text-[12.5px] font-bold cursor-pointer ${MUTED} ${FOCUS}`}>
                  <Trash2 size={14} aria-hidden /> {t('Take it out')}
                </button>
              </>
            ) : (
              <p className={`text-[14px] font-semibold leading-snug ${MUTED}`}>
                {wins.length === 0 ? t('Empty for now. Your first win can be tiny.') : wins.length === 1 ? t('1 win inside. Read it on a hard day.') : t('{count} wins inside. Read one on a hard day.', { count: wins.length })}
              </p>
            )}
            {wins.length > 0 && (
              <button type="button" onClick={draw} className={`mt-1 min-h-[44px] flex items-center gap-1.5 font-display font-extrabold text-[14px] cursor-pointer ${PURPLE_TEXT} ${FOCUS}`}>
                <Shuffle size={16} aria-hidden /> {drawn ? t('Another one') : t('Pull one out')}
              </button>
            )}
          </div>
        </div>
        <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) void add(); }}>
          <input value={text} maxLength={WIN_MAX} onChange={(e) => { setText(e.target.value); setError(null); }} aria-label={t('What went well?')} placeholder={t('What went well?')} autoComplete="off" className={`${FIELD} flex-1 min-w-0 h-12`} />
          <button type="submit" aria-label={t('Drop it in the jar')} disabled={busy || !text.trim()} className={`w-12 h-12 shrink-0 rounded-2xl bg-[#8B35E8] text-white flex items-center justify-center cursor-pointer disabled:opacity-40 ${FOCUS}`}>
            <Plus size={22} strokeWidth={3} aria-hidden />
          </button>
        </form>
        <Problem error={error} />
        <p className={`mt-2.5 text-[12px] font-semibold ${MUTED}`}>{t('Only you can see this.')}</p>
      </div>
    </section>
  );
}

function Letter({ first }: { first: PlannerKeepsakes['letter'] }) {
  const { t } = useTranslation();
  const { home, notify } = usePlanner();
  const [sealed, setSealed] = useState(first.sealed);
  const [text, setText] = useState(first.text ?? '');
  const [saved, setSaved] = useState(first.text ?? '');
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const daysLeft = Math.max(0, Math.round((Date.parse(LETTER_OPENS) - Date.parse(home.today)) / 864e5));

  const guard = async (job: () => Promise<void>) => {
    if (busy) return;
    setBusy(true);
    setError(null);
    try { await job(); } catch (e) { setError(e as Error); } finally { setBusy(false); }
  };
  const save = (seal: boolean) => guard(async () => {
    await plannerApi.saveLetter(text, seal);
    setSaved(text);
    if (seal) {
      setText('');
      setSaved('');
      setSure(false);
      setSealed(true);
      playMoment('seal');
      haptic('complete');
    } else notify(t('Saved'));
  });
  const open = () => guard(async () => {
    await plannerApi.unsealLetter();
    const fresh = await plannerApi.keepsakes();
    setText(fresh.letter.text ?? '');
    setSaved(fresh.letter.text ?? '');
    setSealed(fresh.letter.sealed);
  });

  return (
    <section>
      <h2 className={H2}>{t('A letter to you, on 31 December 2027')}</h2>
      <div className={`${CARD} p-4`}>
        {sealed ? (
          <div className="text-center">
            <span className="mx-auto w-16 h-16 rounded-2xl bg-[#8B35E8] text-white flex items-center justify-center"><Lock size={28} aria-hidden /></span>
            <p className="mt-3 font-display font-black text-[17px]">{daysLeft === 1 ? t('Sealed. It opens in 1 day.') : t('Sealed. It opens in {count} days.', { count: daysLeft })}</p>
            {sure ? (
              <div className="mt-3 grid grid-cols-2 gap-2.5">
                <button type="button" className={BTN_SOFT} onClick={() => setSure(false)}>{t('Keep it closed')}</button>
                <button type="button" className={BTN_SOFT} disabled={busy} onClick={() => void open()}>{t('Open it')}</button>
              </div>
            ) : (
              <button type="button" onClick={() => setSure(true)} className={`mt-1 min-h-[44px] px-3 text-[13px] font-bold cursor-pointer ${MUTED} ${FOCUS}`}>{t('Open it early')}</button>
            )}
          </div>
        ) : (
          <>
            <textarea
              value={text}
              rows={5}
              maxLength={LETTER_MAX}
              onChange={(e) => { setText(e.target.value); setError(null); }}
              aria-label={t('A letter to you, on 31 December 2027')}
              placeholder={t('Dear me, this year I want to...')}
              className={`${FIELD} py-3 leading-relaxed resize-none`}
            />
            <div className="mt-3 space-y-3">
              <button type="button" className={BTN_MAIN} disabled={busy || !text.trim() || home.today >= LETTER_OPENS} onClick={() => void save(true)}><Mail size={18} aria-hidden /> {t('Seal my letter')}</button>
              {text !== saved && <button type="button" className={BTN_SOFT} disabled={busy} onClick={() => void save(false)}>{t('Save and finish later')}</button>}
            </div>
          </>
        )}
        <Problem error={error} />
        <p className={`mt-3 text-[12px] font-semibold ${MUTED}`}>{t('Only you can see this.')}</p>
      </div>
    </section>
  );
}

/** Things that belong only to the person. Loaded when the Me tab opens. */
export default function Keepsakes() {
  const { t } = useTranslation();
  const [data, setData] = useState<PlannerKeepsakes | null>(null);
  const [failed, setFailed] = useState(false);
  const alive = useRef(true);
  const load = useCallback(async () => {
    setFailed(false);
    try {
      const fresh = await plannerApi.keepsakes();
      if (alive.current) setData(fresh);
    } catch {
      if (alive.current) setFailed(true);
    }
  }, []);
  useEffect(() => {
    alive.current = true;
    void load();
    return () => { alive.current = false; };
  }, [load]);

  if (failed) {
    return <button type="button" className={BTN_SOFT} onClick={() => void load()}><RotateCcw size={17} aria-hidden /> {t('Load my jar and letter again')}</button>;
  }
  if (!data) return <div className={`${CARD} h-48 ${isPerfLite() ? '' : 'animate-pulse'}`} aria-hidden />;
  return (
    <>
      <YearDots days={data.yearDays} />
      <WinsJar first={data.wins} />
      <Letter first={data.letter} />
    </>
  );
}
