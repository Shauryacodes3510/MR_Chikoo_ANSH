import { useState } from 'react';
import { motion } from 'framer-motion';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { NOTE_ASKS, NOTE_FORMS, aboutYou, getMyNotes, setMyNotes, wordSearch } from '../../../features/world2/brainBots';
import { W2LevelTag } from './W2Parts';
import { CARD, ChatPhone, ChikooBubble, KidBubble, PickCard, Say, say, useGame } from './W2BrainParts';
import { LineMaker } from './W2TinyGpt';
import { useW2FooterAction } from './w2Footer';

/**
 * World 2 Unit 2 notes library (type `w2_library`, config key `library`).
 *   chunk:  cut one long note into small ones.
 *   map:    put a word beside the words with a similar meaning.
 *   search: the same question, by words and by meaning.
 *   write:  the kid writes their own notes (kept only while the app is open).
 *   ask:    the AI answers from the kid's notes, shows the note, and says "I don't know".
 *   rag:    find the note, add it to the question, answer.
 */
export interface W2LibraryConfig {
  mode: 'chunk' | 'map' | 'search' | 'write' | 'ask' | 'rag';
  levelTag?: string;
  /** rag: the name on the phone. */
  title?: string;
  notes?: string[];
  groups?: { emoji: string; words: string[] }[];
  /** map: the words to place and their group. */
  place?: { word: string; group: number }[];
  ask?: string;
  /** search: the note that means the same. */
  closest?: number;
  /** rag: `note` = index of the right note, -1 = not in the notes. */
  rounds?: { ask: string; note: number; answer: string }[];
  win?: string;
}
interface Props { config?: W2LibraryConfig; isChecked: boolean; onSelect: (ok: boolean) => void }
type ModeProps = Props & { config: W2LibraryConfig };

export default function W2Library(p: Props) {
  if (!p.config) return null;
  const Mode = { chunk: Chunk, map: MeaningMap, search: Search, write: Write, ask: AskNotes, rag: Rag }[p.config.mode];
  return (
    <div className="mx-auto w-full max-w-[400px] select-none font-display">
      <W2LevelTag text={p.config.levelTag} />
      <Mode {...p} config={p.config} />
    </div>
  );
}

const Source = ({ n }: { n: number }) => <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="mr-auto rounded-lg bg-amber-200 px-2 py-1 text-[13px] font-extrabold text-amber-950">📄 From Note {n}</motion.span>;

function Chunk(p: ModeProps) {
  const notes = p.config.notes || [];
  const g = useGame(p);
  const [cuts, setCuts] = useState<number[]>(p.isChecked ? notes.slice(1).map((_, i) => i) : []);
  const over = cuts.length === notes.length - 1;
  const cut = (i: number) => {
    if (cuts.includes(i)) return;
    soundManager.play('flash'); haptic('tap');
    setCuts([...cuts, i]);
    if (cuts.length + 2 === notes.length) g.later(g.pass, 700);
  };
  return (
    <>
      <div className="rounded-[28px] bg-gradient-to-b from-violet-100 to-sky-50 p-4 dark:from-violet-950 dark:to-slate-800">
        {notes.map((n, i) => {
          const top = i === 0 || cuts.includes(i - 1);
          const end = i === notes.length - 1 || cuts.includes(i);
          return (
            <div key={n}>
              <p className={`bg-white px-4 py-3 text-[15.5px] font-extrabold leading-snug text-slate-800 dark:bg-slate-800 dark:text-slate-100 ${top ? 'rounded-t-2xl' : ''} ${end ? 'rounded-b-2xl shadow-[0_3px_0_rgba(0,0,0,.1)]' : ''}`}>{n}</p>
              {i < notes.length - 1 && (cuts.includes(i) ? <motion.div initial={{ height: 0 }} animate={{ height: 14 }} /> : (
                <button type="button" aria-label={`Cut after: ${n}`} onClick={() => cut(i)} className="flex h-[36px] w-full items-center gap-2 bg-white px-3 dark:bg-slate-800">
                  <span className="flex-1 border-t-2 border-dashed border-violet-400" /><span className="flex h-8 w-11 items-center justify-center rounded-full bg-violet-600 text-[16px]">✂️</span><span className="flex-1 border-t-2 border-dashed border-violet-400" />
                </button>
              ))}
            </div>
          );
        })}
      </div>
      <Say tone={over ? 'win' : 'plain'}>{over ? p.config.win : 'Tap the scissors.'}</Say>
    </>
  );
}

const SPOTS = ['left-[3%] top-[5%]', 'right-[3%] top-[18%]', 'left-[17%] bottom-[5%]'];

function MeaningMap(p: ModeProps) {
  const { groups = [], place = [] } = p.config;
  const g = useGame(p);
  const [at, setAt] = useState(p.isChecked ? place.length : 0);
  const [miss, setMiss] = useState(false);
  const over = at >= place.length;
  const tap = (i: number) => {
    if (over) return;
    if (i !== place[at].group) { soundManager.play('incorrect'); haptic('wrong'); setMiss(true); return; }
    soundManager.play('correct'); haptic('tap');
    setMiss(false); setAt(at + 1);
    if (at + 1 === place.length) g.later(g.pass, 700);
  };
  return (
    <>
      <div className="relative h-[290px] rounded-[28px] bg-gradient-to-b from-sky-100 to-violet-100 dark:from-sky-950 dark:to-violet-950">
        {groups.map((gr, i) => (
          <button key={gr.emoji} type="button" disabled={over} onClick={() => tap(i)} aria-label={gr.words.join(', ')} className={`absolute flex w-[150px] flex-wrap justify-center gap-1.5 rounded-3xl border-2 border-dashed border-violet-400 bg-white/70 p-2 dark:bg-slate-800/70 ${SPOTS[i]}`}>
            <span className="w-full text-[26px] leading-none">{gr.emoji}</span>
            {[...gr.words, ...place.slice(0, at).filter(x => x.group === i).map(x => x.word)].map((w, k) => <motion.span key={w} initial={k >= gr.words.length ? { scale: 0 } : false} animate={{ scale: 1 }} className={`rounded-lg px-2 py-0.5 text-[13px] font-extrabold ${k >= gr.words.length ? 'bg-amber-300 text-amber-950' : 'bg-violet-600 text-white'}`}>{w}</motion.span>)}
          </button>
        ))}
      </div>
      <div className="mt-4 flex min-h-[46px] items-center justify-center">{!over && <motion.span key={at} initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="rounded-2xl bg-amber-300 px-5 py-2 text-[20px] font-extrabold text-amber-950 shadow-[0_3px_0_#d97706]">{place[at].word}</motion.span>}</div>
      <div className="-mt-2"><Say tone={over ? 'win' : miss ? 'hint' : 'plain'}>{over ? p.config.win : miss ? 'Not there. Which words are like it?' : 'Tap the group where it belongs.'}</Say></div>
    </>
  );
}

function Search(p: ModeProps) {
  const { notes = [], ask = '', closest = 0 } = p.config;
  const g = useGame(p);
  const [way, setWay] = useState<'word' | 'meaning' | null>(p.isChecked ? 'meaning' : null);
  const [tried, setTried] = useState<string[]>(p.isChecked ? ['word', 'meaning'] : []);
  const found = way === 'word' ? wordSearch(notes, ask) : way === 'meaning' ? [closest] : [];
  const over = tried.length === 2;
  const go = (w: 'word' | 'meaning') => {
    soundManager.play('whoosh'); haptic('tap');
    setWay(w); setTried([...tried, w]);
    if (tried.length + 1 === 2) g.later(g.pass, 1100);
  };
  return (
    <>
      <p className="rounded-full border-2 border-violet-400 bg-white px-4 py-2.5 text-[16px] font-extrabold text-slate-800">🔍 {ask}</p>
      <div className="mt-3 grid grid-cols-2 gap-3">
        {(['word', 'meaning'] as const).map(w => <PickCard key={w} disabled={tried.includes(w) || (w === 'meaning' && !tried.length)} state={way === w ? 'on' : 'idle'} onClick={() => go(w)} className={`text-center ${w === 'meaning' && !tried.length ? 'opacity-50' : ''}`}>{w === 'word' ? '🔤 By words' : '💡 By meaning'}</PickCard>)}
      </div>
      <div className="mt-4 grid gap-2">
        {notes.map((n, i) => <motion.p key={n} animate={{ opacity: way && !found.includes(i) ? 0.35 : 1, scale: found.includes(i) ? 1.03 : 1 }} className={`flex min-h-[46px] items-center px-3 text-[15px] ${CARD} ${found.includes(i) ? 'border-emerald-500 !bg-emerald-50 dark:!bg-emerald-900' : 'border-slate-200 dark:border-slate-600'}`}>📄 {n}</motion.p>)}
      </div>
      <Say tone={over ? 'win' : way === 'word' && !found.length ? 'hint' : 'plain'}>{over ? p.config.win : way === 'word' ? '0 found! No note has those words.' : ''}</Say>
    </>
  );
}

const Write = (p: ModeProps) => <LineMaker isChecked={p.isChecked} onSelect={p.onSelect} forms={NOTE_FORMS} saved={getMyNotes} save={setMyNotes} win={p.config.win} add="➕ Add this note" go="📚 Put them in my library" busy="📚 Sorting…" />;

function AskNotes(p: ModeProps) {
  const g = useGame(p);
  const [notes] = useState(getMyNotes);
  const [seen, setSeen] = useState<number[]>(p.isChecked ? NOTE_ASKS.map((_, i) => i) : []);
  const now = seen[seen.length - 1];
  const over = seen.length === NOTE_ASKS.length;
  const ask = (i: number) => {
    if (seen.includes(i)) return;
    soundManager.play('pop'); haptic('tap');
    setSeen([...seen, i]);
    if (seen.length + 1 === NOTE_ASKS.length) g.later(g.pass, 1400);
  };
  return (
    <div className="flex flex-col items-center">
      <ChatPhone width={264} height={206} title="My Diary AI" glow={over ? '#34d399' : undefined}>
        {now === undefined ? <img src="/w2/wave.webp" alt="" className="m-auto h-[130px] object-contain" /> : <>
          <KidBubble>{NOTE_ASKS[now]}</KidBubble>
          <ChikooBubble key={now} words={say(notes[now] ? `${aboutYou(notes[now])}.` : 'I do not know. It is not in your notes.')} />
          {notes[now] && <Source key={`s${now}`} n={now + 1} />}
        </>}
      </ChatPhone>
      {over ? <Say tone="win">{p.config.win}</Say> : <div className="mt-4 grid w-full gap-2">{NOTE_ASKS.map((q, i) => <PickCard key={q} disabled={seen.includes(i)} state={seen.includes(i) ? 'right' : 'idle'} onClick={() => ask(i)} className="!min-h-[42px] !py-1.5">{q}</PickCard>)}</div>}
    </div>
  );
}

function Rag(p: ModeProps) {
  const { notes = [], rounds = [] } = p.config;
  const g = useGame(p);
  const [r, setR] = useState(p.isChecked ? rounds.length - 1 : 0);
  const [step, setStep] = useState<'find' | 'add' | 'ready' | 'done'>(p.isChecked ? 'done' : 'find');
  const [wrong, setWrong] = useState<number[]>([]);
  const round = rounds[r];
  const last = r === rounds.length - 1;
  const answer = () => { setStep('done'); if (last) g.pass(); else { soundManager.play('correct'); haptic('correct'); } };
  const pick = (i: number) => {
    if (i !== round.note) { soundManager.play('incorrect'); haptic('wrong'); setWrong([...wrong, i]); return; }
    setWrong([]);
    if (i < 0) answer(); else { soundManager.play('pop'); haptic('tap'); setStep('add'); }
  };
  useW2FooterAction(
    step === 'add' ? { label: '➕ Add it to the question', onPress: () => { soundManager.play('pop'); setStep('ready'); } }
      : step === 'ready' ? { label: '💬 Answer', onPress: answer }
        : step === 'done' && !last ? { label: 'Next question ➜', onPress: () => { soundManager.play('click'); setR(r + 1); setStep('find'); } } : null);
  return (
    <>
      {step === 'find' ? <>
        <div className="rounded-2xl bg-violet-100 p-2.5 dark:bg-violet-950"><KidBubble>{round.ask}</KidBubble></div>
        <div className="mt-3 grid gap-2">
          {notes.map((n, i) => <PickCard key={`${r}${n}`} disabled={wrong.includes(i)} state={wrong.includes(i) ? 'wrong' : 'idle'} onClick={() => pick(i)} className="!min-h-[46px] text-left">📄 {n}</PickCard>)}
          <PickCard disabled={wrong.includes(-1)} state={wrong.includes(-1) ? 'wrong' : 'idle'} onClick={() => pick(-1)} className="!min-h-[46px] border-dashed text-center">🤷 Not in my notes</PickCard>
        </div>
      </> : (
        <div className="flex justify-center">
          <ChatPhone width={264} height={250} title={p.config.title || 'Chikoo + Diary'} glow={step === 'done' ? '#34d399' : undefined}>
            <KidBubble>{round.ask}</KidBubble>
            {step !== 'add' && round.note >= 0 && <motion.p initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="ml-auto max-w-[88%] rounded-xl bg-amber-200 px-2.5 py-1.5 text-[13px] font-extrabold text-amber-950">➕ 📄 {notes[round.note]}</motion.p>}
            {step === 'done' && <><ChikooBubble words={say(round.answer)} />{round.note >= 0 && <Source n={round.note + 1} />}</>}
            {step === 'add' && <motion.p initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="mt-auto rounded-xl bg-amber-200 px-3 py-3 text-[14.5px] font-extrabold text-amber-950">📄 {notes[round.note]}</motion.p>}
          </ChatPhone>
        </div>
      )}
      <Say tone={step === 'done' ? 'win' : wrong.length ? 'hint' : 'plain'}>{step === 'done' ? (last ? p.config.win : round.note < 0 ? 'Honest answer!' : 'Right, and it shows the note!') : step === 'find' ? (wrong.length ? 'Not that one. Read the question again.' : '1. Find the right note') : step === 'add' ? '2. Add the note' : '3. Answer from the note'}</Say>
    </>
  );
}
