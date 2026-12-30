import { useState } from 'react';
import { motion } from 'framer-motion';
import { CATEGORIES, change, diaryNoteFor, launch, runBuild, startBoss, trackOf, TRACKS, verdict, type CategoryId, type TrackId } from '../engine/boss';
import { STARTER_DIARY } from '../engine/diary';
import { getBrain as currentBrain, patchBrain, useDraft } from '../engine/store';
import { Btn, Chikoo, good, Hero, Note, Sheet, Stage, Story, tapSound, Tiles, useMs, Win } from '../kit';
import { usePassAgain } from '../l10/parts';
import type { BrainScreen, BrainScreenProps, BrainScreens } from '../types';
import { briefOf } from './help';
import { NEEDS } from './needs';
import { claim, GATE_SAYS, PANELS, RepairSheet } from './panels';
import { MissionLink, Quiet, RunBar, RunView, useBoss } from './parts';

/* ---------- S1 ---------- */
const TOOLS = [['🧠', 'Brain'], ['🎭', 'Personality'], ['🎒', 'Memory'], ['📚', 'Library'], ['🔎', 'Search'], ['🛡️', 'Protection']];
function S1(props: BrainScreenProps) {
  return (
    <Story id={props.id} beats={[
      { art: <Chikoo pose="wave" size={200} />, text: 'It is School Demo Day!' },
      { art: <Chikoo pose="think" size={200} />, text: 'I have many tools, but no app.' },
      { art: <Chikoo pose="press" size={200} />, text: 'Let’s build one before visitors come!' },
    ]}><NewProject {...props} /></Story>
  );
}
function NewProject({ isChecked, done }: BrainScreenProps) {
  const [p] = useBoss();
  const [again, setAgain] = useState(false);
  const start = () => { setAgain(false); patchBrain({ boss: startBoss(currentBrain()) }); good(); done(); };
  if (p.track) {
    const t = TRACKS[p.track];
    return (
      <Stage step={again ? 'sure' : 'keep'}>
        <Hero size={160} caption={again ? 'This clears your app. Sure?' : t.name}>{again ? '🧹' : t.emoji}</Hero>
        {again ? <RunBar inline={isChecked} label="Yes, start again" onPress={start} /> : !isChecked && <RunBar label="Keep building" onPress={() => { good(); done(); }} />}
        <div className="text-center"><Quiet label={again ? 'No, keep it' : '↺ Start a new app'} onClick={() => setAgain(!again)} /></div>
      </Stage>
    );
  }
  return (
    <Stage step="tools">
      <ul aria-label="Your saved tools" className="grid grid-cols-3 gap-x-3 gap-y-5">
        {TOOLS.map(([e, x]) => <li key={x} className="flex flex-col items-center gap-2 text-[14px] font-extrabold text-slate-700 dark:text-slate-100"><span aria-hidden className="flex h-[72px] w-[72px] items-center justify-center rounded-full bg-gradient-to-b from-violet-100 to-sky-50 text-[34px] dark:from-violet-950 dark:to-slate-800">{e}</span>{x}</li>)}
      </ul>
      {isChecked ? <Win>Your tools are ready!</Win> : <RunBar label="Start building" onPress={start} />}
    </Stage>
  );
}

/* ---------- S2 ---------- */
const FOUR: TrackId[] = ['study', 'interview', 'quiz', 'document'];
function TrackChooser({ inline, onSaved }: { inline: boolean; onSaved: () => void }) {
  const [p, set] = useBoss();
  const [pick, setPick] = useState<TrackId | null>(p.track);
  const t = pick ? TRACKS[pick] : null;
  if (!t || !pick) return (
    <Stage step="pick">
      <Tiles name="Products" items={FOUR.map(id => ({ id, emoji: TRACKS[id].emoji, label: TRACKS[id].name, sub: NEEDS[id].short }))} onPick={x => { tapSound(); setPick(x as TrackId); }} />
      <div className="text-center"><Quiet label="📔 Or use my diary" onClick={() => setPick('diary')} /></div>
    </Stage>
  );
  const noPlace = pick === 'diary' && !diaryNoteFor(p);
  const redo = !!p.track && p.track !== pick && Object.keys(p.results).length > 0;
  const save = () => { good(); set(change(p, { track: pick, ...(noPlace ? { diary: STARTER_DIARY.map(n => ({ ...n })) } : {}) })); onSaved(); };
  const mine = p.track === pick;
  return (
    <Stage step={pick}>
      <Hero size={108} caption={t.name}>{t.emoji}</Hero>
      <ul aria-label="Mission" className="mx-auto grid gap-3">
        {briefOf(t).slice(0, 3).map(([e, x]) => <li key={x} className="flex items-center gap-3 text-[16px] font-extrabold text-slate-700 dark:text-slate-100"><span aria-hidden className="text-[26px]">{e}</span>{x}</li>)}
      </ul>
      {redo && <Note>Your checks will run again.</Note>}
      {mine && inline ? <Win>This is your app!</Win> : <RunBar inline={inline} label="Build this one" onPress={save} />}
      <div className="text-center"><Quiet label="← Pick another" onClick={() => setPick(null)} /></div>
    </Stage>
  );
}
const S2 = ({ isChecked, done }: BrainScreenProps) => <TrackChooser inline={isChecked} onSaved={done} />;

/* ---------- S3 to S12: one panel each, with repairs in a sheet ---------- */
const build = (cat: CategoryId): BrainScreen => function BuildScreen({ id, isChecked, done }) {
  const [p] = useBoss();
  const [fix, setFix] = useState<CategoryId | null>(null);
  // Saved work from an earlier play passes again. The visitors' log has its own last question.
  const [had] = useState(cat !== 'protection' && !!p.results[cat]);
  usePassAgain(had && !!p.results[cat], isChecked, done);
  const Panel = PANELS[cat];
  // Only when this screen is opened without a product.
  if (!trackOf(p)) return <TrackChooser inline={isChecked} onSaved={() => {}} />;
  return (
    <div>
      <Panel key={p.track} id={id} inline={isChecked} onPass={done} onFix={setFix} />
      {!isChecked && <MissionLink p={p} />}
      <RepairSheet id={id} cat={fix} onCat={setFix} />
    </div>
  );
};

/* ---------- S13 ---------- */
const SHORT: Record<CategoryId, string> = { model: 'Brain', api: 'Connection', interface: 'Send button', personality: 'Personality', settings: 'Reply form', memory: 'Memory', knowledge: 'Library', rag: 'Answer steps', protection: 'Visitors', deploy: 'Preview' };
function S13({ id, isChecked, done }: BrainScreenProps) {
  const [p] = useBoss();
  const [fix, setFix] = useState<CategoryId | null>(null);
  const [first, setFirst] = useDraft<boolean>(`${id}#first`, false);
  const [open, setOpen] = useState(false);
  const ms = useMs(450);
  const v = verdict(p);
  const lit = p.launched && v.passed;
  usePassAgain(lit, isChecked, done);
  if (!trackOf(p)) return <TrackChooser inline={isChecked} onSaved={() => {}} />;
  const go = () => {
    const r = launch(p, currentBrain().badge);
    claim(r.p, r.badge);
    if (!r.p.launched) return;
    if (r.firstBadge) setFirst(true);
    good(); done();
  };
  // One line per part to repair, in building order. A gate whose part has its points still shows up.
  const gates = v.gates.filter(g => !g.ok);
  const rows = CATEGORIES.flatMap(c => {
    const g = gates.find(x => x.fix === c.id);
    if (p.results[c.id] && !g) return [];
    return [{ cat: c.id, emoji: c.emoji, text: p.results[c.id] && g ? GATE_SAYS[g.id][1] : SHORT[c.id] }];
  });
  if (lit) return (
    <Stage step="lit">
      <motion.div initial={ms ? { scale: 0.8 } : false} animate={{ scale: 1 }} transition={{ duration: ms / 1000 }}>
        <Hero size={190} caption="I can answer now! Can you help me see and hear?"><Chikoo pose="jump" size={165} /></Hero>
      </motion.div>
      <Win>🏅 Brain Maker{first ? ' is yours!' : ': still yours!'} {v.score}/100</Win>
      <div className="text-center"><Btn tone="plain" onClick={() => { tapSound(); setOpen(true); }}>📱 Open my app</Btn></div>
      <Sheet open={open} title="Practice preview" onClose={() => setOpen(false)}><RunView p={p} run={runBuild(p)} /></Sheet>
    </Stage>
  );
  return (
    <Stage step="dark">
      <Hero size={rows.length ? 120 : 170} caption={<span role="status" className="text-[26px]">{v.score} / 100</span>}><span className={v.passed ? '' : 'opacity-60 grayscale'}>🧠</span></Hero>
      {rows.length > 0 && (
        <ul aria-label="To repair" className="grid gap-3">
          {rows.slice(0, 3).map(r => (
            <li key={r.cat} className="flex min-h-[60px] items-center gap-3 rounded-2xl border-2 border-slate-200 bg-white py-1 pl-4 pr-2 text-[15.5px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
              <span aria-hidden className="text-2xl">{r.emoji}</span><span className="min-w-0 flex-1 leading-snug">{r.text}</span><Btn tone="amber" label={`Fix: ${r.text}`} onClick={() => { tapSound(); setFix(r.cat); }}>Fix</Btn>
            </li>
          ))}
        </ul>
      )}
      {rows.length > 3 && <Note>and {rows.length - 3} more</Note>}
      {v.passed && <RunBar inline={isChecked} label="🚀 Launch practice preview" onPress={go} />}
      <RepairSheet id={id} cat={fix} onCat={setFix} />
    </Stage>
  );
}

export const SCREENS: BrainScreens = {
  1: S1, 2: S2, 3: build('model'), 4: build('api'), 5: build('interface'), 6: build('personality'), 7: build('settings'),
  8: build('memory'), 9: build('knowledge'), 10: build('rag'), 11: build('protection'), 12: build('deploy'), 13: S13,
};
