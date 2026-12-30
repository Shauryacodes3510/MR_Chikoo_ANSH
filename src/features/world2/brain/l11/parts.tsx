import { useMemo, useState } from 'react';
import { useW2FooterAction } from '../../../../components/exercises/w2/w2Footer';
import { CATEGORIES, runBuild, startBoss, trackOf, type BossProject, type Citation, type Draft, type OutputId, type Run } from '../engine/boss';
import { noteText } from '../engine/diary';
import { patchBrain, useBrain } from '../engine/store';
import { Btn, Bubble, ChatBox, Sheet, SourcePage, tapSound } from '../kit';
import { briefOf } from './help';

/** The saved Boss project. Opening a later screen without one starts a copy. */
export function useBoss(): [BossProject, (p: BossProject) => void] {
  const s = useBrain();
  const p = useMemo(() => (s.boss?.v === 1 ? s.boss : startBoss(s)), [s]);
  return [p, next => patchBrain({ boss: next })];
}

/* ---------- main button: lesson footer, or inside a repair sheet ---------- */
interface RunBarProps { label: string; onPress: () => void; disabled?: boolean; inline?: boolean }
function FooterRun({ label, onPress, disabled }: RunBarProps) { useW2FooterAction({ label, onPress, disabled }); return null; }
/** Separate components, so an open sheet never clears the footer of the screen under it. */
export const RunBar = (p: RunBarProps) => (p.inline ? <Btn full tone="green" onClick={p.onPress} disabled={p.disabled}>{p.label}</Btn> : <FooterRun {...p} />);
/** Small grey text button for things nobody has to tap. */
export const Quiet = ({ label, onClick }: { label: string; onClick: () => void }) => (
  <button type="button" onClick={() => { tapSound(); onClick(); }} className="min-h-[44px] px-3 text-[13px] font-bold text-slate-400 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-sky-500 dark:text-slate-400">{label}</button>
);

/* ---------- the page behind an answer ---------- */
export function PageOf({ p, c }: { p: BossProject; c: Citation }) {
  if (c.doc !== 'diary') return <SourcePage doc={c.doc} highlight={c.line} />;
  return (
    <div className="grid gap-2 rounded-lg border border-amber-200 bg-[#fffdf5] p-4 text-slate-800 shadow-inner">
      <p className="text-[12px] font-extrabold text-slate-500">📔 My Diary</p>
      {p.diary.map(n => <p key={n.id} className={`text-[15px] font-bold ${n.id === c.ref ? 'rounded bg-yellow-300 px-1 ring-2 ring-yellow-500' : ''}`}>{n.id === c.ref && <span className="sr-only">Highlighted: </span>}{noteText(n)}</p>)}
    </div>
  );
}

/* ---------- the reply, drawn by the display the learner wired ---------- */
export function Reply({ draft, output }: { draft: Draft; output: OutputId | null }) {
  const [pick, setPick] = useState<string | null>(null);
  const [more, setMore] = useState(false);
  const card = output === 'quizCard';
  if (card && !draft.card) return <Bubble from="chikoo">🧩 Empty card</Bubble>;
  if (!draft.complete) return <Bubble from="chikoo"><span className="[overflow-wrap:anywhere]">{draft.raw.trim()} ✂️</span></Bubble>;
  const options = card ? draft.card!.options : output === 'practiceCard' ? draft.options : [];
  if (options.length) return (
    <>
      <Bubble from="chikoo">{card ? draft.card!.question : draft.first}</Bubble>
      <div role="group" aria-label="Answers" className="flex gap-2">
        {options.map(o => (
          <button key={o} type="button" aria-pressed={pick === o} onClick={() => { tapSound(); setPick(o); }}
            className={`min-h-[46px] flex-1 rounded-2xl border-2 px-1 text-[14px] font-extrabold focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-sky-500 ${pick !== o ? 'border-slate-200 dark:border-slate-600' : o === draft.answer ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950' : 'border-amber-400 bg-amber-50 dark:bg-amber-950'} text-slate-700 dark:text-slate-100`}>{o}</button>
        ))}
      </div>
      {pick && draft.then && <Bubble from="chikoo">{draft.then}</Bubble>}
    </>
  );
  return (
    <>
      <Bubble from="chikoo">{output === 'factLine' && '📌 '}{draft.first}</Bubble>
      {draft.then && (more ? <Bubble from="chikoo">{draft.then}</Bubble>
        : <button type="button" onClick={() => { tapSound(); setMore(true); }} className="min-h-[44px] justify-self-start px-2 text-[14px] font-extrabold text-violet-700 dark:text-violet-300">Tell me more</button>)}
    </>
  );
}

/** One question through the build. Tapping the source swaps the chat for its page. */
export function RunView({ p, run, onOpen }: { p: BossProject; run: Run; onOpen?: () => void }) {
  const [open, setOpen] = useState(false);
  if (open && run.citation) return <div className="grid gap-3"><PageOf p={p} c={run.citation} />{!onOpen && <Btn tone="plain" onClick={() => setOpen(false)}>Back to the chat</Btn>}</div>;
  return (
    <ChatBox title={trackOf(p)?.name ?? 'My app'}>
      <Bubble from="me">{run.question}</Bubble>
      {run.stop ? <Bubble from="chikoo">⛔ Not ready yet. I need: {CATEGORIES.find(c => c.id === run.stop!.cat)!.name}.</Bubble> : run.draft ? <Reply draft={run.draft} output={p.ui.output} /> : <Bubble from="chikoo">{run.answer}</Bubble>}
      {run.citation && <button type="button" onClick={() => { tapSound(); setOpen(true); onOpen?.(); }} className="min-h-[46px] justify-self-start rounded-2xl border-2 border-violet-300 px-3 text-[14px] font-extrabold text-violet-800 focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-sky-500 dark:border-violet-600 dark:text-violet-200">📎 {run.citation.label}</button>}
    </ChatBox>
  );
}

/* ---------- one quiet link on every build screen ---------- */
export function MissionLink({ p }: { p: BossProject }) {
  const [view, setView] = useState<'brief' | 'try' | null>(null);
  const t = trackOf(p);
  if (!t) return null;
  return (
    <div className="mt-3 text-center">
      <Quiet label={`📋 ${t.name}`} onClick={() => setView('brief')} />
      <Sheet open={!!view} title={`${t.emoji} ${t.name}`} onClose={() => setView(null)}>
        <div className="grid gap-4">
          {view === 'try' ? <RunView p={p} run={runBuild(p)} /> : <Brief p={p} />}
          <Btn full tone="plain" onClick={() => setView(view === 'try' ? 'brief' : 'try')}>{view === 'try' ? 'Back to my mission' : '▶ Try my app'}</Btn>
        </div>
      </Sheet>
    </div>
  );
}
function Brief({ p }: { p: BossProject }) {
  return <ul className="grid gap-3">{briefOf(trackOf(p)!).map(([e, x]) => <li key={x} className="flex items-center gap-3 text-[16px] font-extrabold"><span aria-hidden className="text-2xl">{e}</span>{x}</li>)}</ul>;
}
