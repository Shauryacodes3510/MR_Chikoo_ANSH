import { useState, type ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Bars, Clue, good, Hero, PracticeTag, Stage, tapSound, Tiles, useMisses, useMs, useTimers, Win, type Help, type TileItem } from '../kit';
import { applyCap, drawName, GOOD_CARD, NAME_ODDS, QUIZ_PIECES, type OutputShape, type Wording } from '../engine/settings';
import type { Counts } from '../engine/predictor';
import { useDraft } from '../engine/store';
import type { BrainScreenProps } from '../types';
import { Main, usePassAgain } from '../l01/shared';
import { asText, CAPS, FACT, factAnswer, NEEDED, readFields, SETTING_FOR, smallestFit, WORDINGS } from './logic';

/* ---------- S4: the output limit ---------- */

const CAP_HELP: Help = { clues: ['Show the whole card with the smallest number.', 'The card has 10 pieces.'], worked: '4 is too small. 12 fits, and it is under 24.' };
const LIMITS: TileItem[] = CAPS.map(c => ({ id: String(c), emoji: <b className="font-extrabold">{c}</b>, label: <><span className="sr-only">{c} </span>pieces</> }));

export function S4({ id, isChecked, done }: BrainScreenProps) {
  const best = smallestFit(CAPS)!;
  const [cap, setCap] = useState<number | null>(isChecked ? best : null);
  const m = useMisses(id, CAP_HELP);
  const ms = useMs(250);
  const won = cap === best;
  const out = applyCap(QUIZ_PIECES, cap ?? CAPS[0]);
  return (
    <Stage step="limit">
      <div className="mx-auto w-full max-w-[290px] rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-800">
        <p aria-live="polite" className="flex min-h-[122px] flex-wrap content-center items-center justify-center gap-2 text-[19px] font-extrabold text-violet-950 dark:text-violet-50">
          {QUIZ_PIECES.slice(0, out.used).map((p, i) => (
            <motion.span key={`${cap}-${i}`} initial={ms ? { opacity: 0, y: -8 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: ms / 1000, delay: ms ? i * 0.04 : 0 }} className="rounded-lg bg-violet-100 px-2 py-1 dark:bg-violet-900">{p.trim()}</motion.span>
          ))}
          {!out.complete && <span className="text-[26px]"><span aria-hidden>✂️</span><span className="sr-only">cut off here</span></span>}
        </p>
      </div>
      <Tiles name="Limits" items={LIMITS} right={won ? String(cap) : null} wrong={won || cap === null ? null : String(cap)}
        onPick={x => { if (won) return; setCap(Number(x)); if (Number(x) === best) { good(); done(); } else m.miss(); }} />
      {won ? <Win>12 fits! The card uses only {out.used}.</Win> : <Clue m={m} />}
    </Stage>
  );
}

/* ---------- S5: temperature, then the locked fact ---------- */

const PIC: Record<string, string> = { 'Star Coders': '⭐', 'Code Tigers': '🐯', 'Robo Rockets': '🚀' };
const SHORT: Record<string, string> = { 'Star Coders': '⭐ Stars', 'Code Tigers': '🐯 Tigers', 'Robo Rockets': '🚀 Rockets' };
const odds = (w: Wording): Counts => Object.fromEntries(Object.entries(NAME_ODDS[w]).map(([k, v]) => [SHORT[k], v]));
const SPINS = 5;
type TempStep = 'steady' | 'varied' | 'fact';

export function S5({ id, isChecked, done }: BrainScreenProps) {
  const [step, setStep] = useDraft<TempStep>(`${id}#step`, isChecked ? 'fact' : 'steady');
  const [got, setGot] = useDraft<Record<Wording, string[]>>(`${id}#names`, { steady: [], varied: [] });
  const [busy, setBusy] = useState(0);
  const [say, setSay] = useState(0);
  const [locked, setLocked] = useDraft<boolean>(`${id}#locked`, isChecked);
  const ms = useMs(180);
  const t = useTimers();
  usePassAgain(locked, isChecked, done);

  if (step === 'fact') return (
    <Stage step="fact" ask={locked ? undefined : 'New words. Will the answer change too?'}>
      <Hero size={150} caption={<span aria-live="polite">{WORDINGS[say]}</span>}><span className="text-[34px] font-extrabold text-slate-800 dark:text-white">{FACT.a} × {FACT.b}</span></Hero>
      <div className="flex justify-center"><span className="rounded-2xl bg-emerald-50 px-5 py-3 text-[20px] font-extrabold text-emerald-900 dark:bg-emerald-950 dark:text-emerald-100">🔒 {factAnswer()}</span></div>
      {locked && <Win>Words can change. The fact stays!</Win>}
      {!locked && <Main checked={isChecked} label="Change the words" onPress={() => { good(); setSay(1); setLocked(true); done(); }} />}
    </Stage>
  );
  const names = got[step];
  const full = names.length >= SPINS && !busy;
  const spin = () => {
    if (busy) return;
    tapSound();
    // Five fair draws. Any of them can repeat or surprise, and none is graded.
    const next = Array.from({ length: SPINS }, () => drawName(step));
    setGot({ ...got, [step]: next });
    if (!ms) return;
    setBusy(1);
    next.forEach((_, i) => t.after(ms * (i + 1), () => setBusy(i + 1 === SPINS ? 0 : i + 2)));
  };
  const shown = busy ? busy - 1 : names.length;
  const hot = step === 'varied';
  return (
    <Stage step={step} ask={<><span aria-hidden className="block pb-1 text-[46px] leading-tight">{hot ? '🔥' : '🧊'}</span>{hot ? 'Hot' : 'Cold'}</>}>
      <Bars odds={odds(step)} before={hot ? odds('steady') : undefined} />
      <ol aria-label="Names I picked" className="grid grid-cols-5 gap-2">
        {Array.from({ length: SPINS }, (_, i) => (
          <li key={i} className={`flex h-[58px] items-center justify-center rounded-2xl text-[28px] ${i < shown ? 'bg-violet-50 dark:bg-violet-950' : 'border-2 border-dashed border-slate-200 dark:border-slate-700'}`}>
            {i < shown && <><span aria-hidden>{PIC[names[i]]}</span><span className="sr-only">{names[i]}</span></>}
          </li>
        ))}
      </ol>
      <div className="text-center"><PracticeTag text="Practice odds" /></div>
      {!full
        ? <Main checked={isChecked} label="Spin 5 names" disabled={busy > 0} onPress={spin} />
        : <Main checked={isChecked} label={hot ? 'Now lock a fact' : 'Make it hot'} onPress={() => { tapSound(); setStep(hot ? 'fact' : 'varied'); }} />}
    </Stage>
  );
}

/* ---------- S6: one setting for each job ---------- */

type Job = 'labels' | 'names';
const JOBS: { id: Job; emoji: string; name: string; help: Help; win: string }[] = [
  { id: 'labels', emoji: '🏷️', name: 'Question labels', help: { clues: ['Question 1, Question 2. Should they match?', 'Labels must always look the same.'], worked: 'Same every time means cold. Tap Cold.' }, win: 'Yes! Labels should match.' },
  { id: 'names', emoji: '🏆', name: 'Fun team names', help: { clues: ['Should every team get the same name?', 'You want lots of new ideas.'], worked: 'New ideas means hot. Tap Hot.' }, win: 'Cold keeps it steady. Hot mixes it up!' },
];
const SETTINGS: TileItem[] = [{ id: 'steady', label: 'Cold', emoji: '🧊', sub: 'mostly the same' }, { id: 'varied', label: 'Hot', emoji: '🔥', sub: 'more mixed' }];

export function S6({ id, isChecked, done }: BrainScreenProps) {
  const [n, setN] = useDraft<number>(`${id}#job`, isChecked ? JOBS.length : 0);
  usePassAgain(n >= JOBS.length, isChecked, done);
  const at = Math.min(n, JOBS.length - 1);
  const last = at === JOBS.length - 1;
  return <JobStep key={at} id={`${id}#j${at}`} job={JOBS[at]} solved={n >= JOBS.length}
    onRight={() => { if (last) { setN(JOBS.length); done(); } }}
    next={last ? null : <Main checked={isChecked} label="Next job" onPress={() => { tapSound(); setN(at + 1); }} />} />;
}
function JobStep({ id, job, solved, onRight, next }: { id: string; job: (typeof JOBS)[number]; solved: boolean; onRight: () => void; next: ReactNode }) {
  const best = SETTING_FOR[job.id];
  const [pick, setPick] = useState<string | null>(solved ? best : null);
  const m = useMisses(id, job.help);
  const right = pick === best;
  return (
    <Stage step={job.id}>
      <Hero caption={job.name}>{job.emoji}</Hero>
      <Tiles name="Settings" items={SETTINGS} right={right ? pick : null} wrong={right ? null : pick} onPick={x => { if (right) return; setPick(x); if (x === best) { good(); onRight(); } else m.miss(); }} />
      {right ? <><Win>{job.win}</Win>{next}</> : <Clue m={m} />}
    </Stage>
  );
}

/* ---------- S7: output shape ---------- */

const SHAPES: TileItem[] = [
  { id: 'paragraph', emoji: '📄', label: 'Text' }, { id: 'list', emoji: '📋', label: 'List' }, { id: 'table', emoji: <span className="grid h-[34px] grid-cols-2 gap-[3px] py-0.5">{[0, 1, 2, 3, 4, 5].map(i => <span key={i} className="w-[16px] rounded-[3px] bg-violet-300 dark:bg-violet-500" />)}</span>, label: 'Table' }, { id: 'json', emoji: <span className="font-extrabold">{'{ }'}</span>, label: 'JSON' },
];
const SHAPE_HELP: Help = { clues: ['Read it. Can you see the word options?', 'Try the shape with curly brackets.'], worked: 'JSON names each part. Tap JSON, then send it.' };

function ShapeView({ shape, lit }: { shape: OutputShape; lit: boolean }) {
  const text = asText(GOOD_CARD, shape);
  if (shape === 'table') return (
    <table className="w-full text-left text-[14px] font-bold"><tbody>{text.split('\n').map(r => { const [a, b] = r.split(' | '); return <tr key={a}><th scope="row" className="py-1.5 pr-3 font-extrabold">{a}</th><td className="py-1.5">{b}</td></tr>; })}</tbody></table>
  );
  const [a, b] = lit ? text.split('"options"') : [text];
  return <pre className={`whitespace-pre-wrap break-words text-[14px] font-bold leading-relaxed ${shape === 'json' ? 'font-mono' : 'font-sans'}`}>{a}{b !== undefined && <><mark className="rounded bg-emerald-200 text-emerald-950">"options"</mark>{b}</>}</pre>;
}

export function S7({ id, isChecked, done }: BrainScreenProps) {
  const [shape, setShape] = useDraft<OutputShape>(`${id}#shape`, isChecked ? 'json' : 'paragraph');
  const [sent, setSent] = useState<OutputShape | null>(isChecked ? 'json' : null);
  const [won, setWon] = useState(isChecked);
  const m = useMisses(id, SHAPE_HELP);
  const send = () => {
    setSent(shape);
    if (readFields(asText(GOOD_CARD, shape)).length === NEEDED.length) { good(); setWon(true); done(); } else m.miss();
  };
  return (
    <Stage step="shape">
      <div aria-live="polite" className="flex min-h-[156px] items-center rounded-3xl border border-slate-200 bg-white px-4 py-3 text-slate-800 shadow-sm dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"><div className="w-full"><ShapeView shape={shape} lit={won} /></div></div>
      <Tiles name="Shapes" items={SHAPES} picked={shape} right={won ? 'json' : null} wrong={!won && sent === shape ? sent : null} disabled={won} onPick={s => { tapSound(); setShape(s as OutputShape); }} />
      {won ? <Win>JSON names every part, so apps can read it.</Win> : <Clue m={m} />}
      {!won && <Main checked={isChecked} label="Send to my app" onPress={send} />}
    </Stage>
  );
}
