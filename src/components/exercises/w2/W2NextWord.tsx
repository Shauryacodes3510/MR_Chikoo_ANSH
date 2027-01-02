import { useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { askedEnough, drawWord, heated, likeliest, type WordChance } from '../../../features/world2/nextWord';
import { W2LevelTag } from './W2Parts';
import { ChatPhone, ChikooBubble, KidBubble, PickCard, Say, WordCards, useGame } from './W2BrainParts';
import { useW2FooterAction } from './w2Footer';

/**
 * World 2 Unit 2 "next word" screen (type `w2_next_word`, config key `nextWord`).
 *   watch: Chikoo answers a question one word at a time.
 *   guess: the kid guesses the hidden word, then sees the chance of each word.
 *   story: the kid picks every next word and writes a story.
 *   spin:  the same question, asked again and again, can get different words.
 *   heat:  the creativity knob. The kid asks with cold and with hot.
 */
export interface W2NextWordConfig {
  mode: 'watch' | 'guess' | 'story' | 'spin' | 'heat';
  levelTag?: string;
  /** What the kid asks in the chat. */
  ask?: string;
  /** watch: the whole reply. spin: the words before the drawn word. story: the first words. */
  start?: string;
  /** guess: one round each. story: one pick each (`before` = words that come before the pick). spin: only the first one. */
  rounds?: { before?: string; words: WordChance[] }[];
  win?: string;
}

interface Props { config?: W2NextWordConfig; isChecked: boolean; onSelect: (ok: boolean) => void }
const wordsOf = (s = '') => s.split(' ').filter(Boolean).map(text => ({ text }));

export default function W2NextWord(p: Props) {
  if (!p.config) return null;
  const Mode = { watch: Watch, guess: Guess, story: Story, spin: Spin, heat: Heat }[p.config.mode];
  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={p.config.levelTag} />
      <Mode {...p} config={p.config} />
    </div>
  );
}
type ModeProps = Props & { config: W2NextWordConfig };

function Watch(p: ModeProps) {
  const all = wordsOf(p.config.start);
  const g = useGame(p);
  const [n, setN] = useState(p.isChecked ? all.length : -1);
  const ask = () => {
    soundManager.play('whoosh'); haptic('tap');
    setN(0);
    all.forEach((_, i) => g.later(() => { setN(i + 1); soundManager.play('pop'); }, 900 + i * 650));
    g.later(g.pass, 900 + all.length * 650 + 300);
  };
  const over = n >= all.length;
  useW2FooterAction(over ? null : { label: n < 0 ? '💬 Ask Chikoo' : '👀 Watch the words', onPress: ask, disabled: n >= 0 });
  return (
    <div className="flex flex-col items-center">
      <ChatPhone width={230} height={290} glow={over ? '#34d399' : undefined}>
        {n < 0 ? <img src="/w2/wave.webp" alt="Chikoo waves" className="m-auto h-[170px] object-contain" /> : <>
          <KidBubble>{p.config.ask}</KidBubble>
          <ChikooBubble words={all.slice(0, n)} waiting={!over} />
          <img src={over ? '/w2/thumbs.webp' : '/w2/think.webp'} alt="" className="mx-auto mt-auto h-[112px] object-contain" />
        </>}
      </ChatPhone>
      <Say tone={over ? 'win' : 'plain'}>{over ? p.config.win : n >= 0 ? `Word ${Math.max(1, Math.min(n + 1, all.length))}…` : ''}</Say>
    </div>
  );
}

function Guess(p: ModeProps) {
  const rounds = p.config.rounds || [];
  const g = useGame(p);
  const [r, setR] = useState(p.isChecked ? rounds.length - 1 : 0);
  const [open, setOpen] = useState(p.isChecked);
  const [wrong, setWrong] = useState<string[]>([]);
  const round = rounds[r];
  const best = likeliest(round.words).word;
  const last = r === rounds.length - 1;
  const pick = (w: WordChance) => {
    if (open) return;
    if (w.word !== best) { soundManager.play('incorrect'); haptic('wrong'); setWrong(x => [...x, w.word]); return; }
    setOpen(true);
    if (last) g.pass(); else { soundManager.play('correct'); haptic('correct'); }
  };
  useW2FooterAction(open && !last ? { label: 'Next one ➜', onPress: () => { soundManager.play('click'); setR(r + 1); setOpen(false); setWrong([]); } } : null);
  return (
    <>
      <div className="flex items-center gap-3">
        <ChatPhone glow={open ? '#34d399' : undefined}>
          <div className="my-auto"><ChikooBubble key={r} words={[...wordsOf(round.before), ...(open ? [{ text: best, hot: true }] : [])]} waiting={!open} /></div>
        </ChatPhone>
        <motion.div key={r} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} className="min-w-0 flex-1">
          <WordCards words={round.words} open={open} best={best} wrong={wrong} disabled={open || p.isChecked} onPick={pick} />
        </motion.div>
      </div>
      <Say tone={open ? 'win' : wrong.length ? 'hint' : 'plain'}>{open ? (last ? p.config.win : 'Yes! It has the biggest chance.') : wrong.length ? 'It can happen, but it is rare. Try again!' : `${r + 1} of ${rounds.length}`}</Say>
    </>
  );
}

function Story(p: ModeProps) {
  const rounds = p.config.rounds || [];
  const g = useGame(p);
  const [picks, setPicks] = useState<WordChance[]>(p.isChecked ? rounds.map(r => likeliest(r.words)) : []);
  const over = picks.length >= rounds.length;
  const round = rounds[picks.length];
  const words = [...wordsOf(p.config.start), ...rounds.slice(0, picks.length + 1).flatMap((r, i) => [...wordsOf(r.before), ...(picks[i] ? [{ text: picks[i].word, hot: true }] : [])])];
  const pick = (w: WordChance) => {
    if (over) return;
    soundManager.play('pop'); haptic('tap');
    setPicks([...picks, w]);
    if (picks.length + 1 >= rounds.length) { g.later(() => confetti({ particleCount: 90, spread: 80, origin: { y: 0.6 } }), 250); g.later(g.pass, 900); }
  };
  const rare = picks.some((w, i) => w.word !== likeliest(rounds[i].words).word);
  return (
    <>
      <div className={`flex items-center gap-3 ${over ? 'justify-center' : ''}`}>
        <ChatPhone width={over ? 230 : 172} height={over ? 290 : 262} glow={over ? '#34d399' : undefined}>
          <ChikooBubble words={words} waiting={!over} />
          {over && <motion.p aria-hidden initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }} className="m-auto whitespace-nowrap text-[46px] leading-none">{picks.map(w => w.emoji).join('')}</motion.p>}
        </ChatPhone>
        {!over && (
          <motion.div key={picks.length} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} className="min-w-0 flex-1">
            <WordCards words={round.words} open onPick={pick} />
          </motion.div>
        )}
      </div>
      <Say tone={over ? 'win' : 'plain'}>{over ? (rare ? 'Rare words made a wild story!' : 'Likely words made a normal story!') : `Word ${picks.length + 1} of ${rounds.length}`}</Say>
    </>
  );
}

function Spin(p: ModeProps) {
  const words = p.config.rounds?.[0]?.words || [];
  const g = useGame(p);
  const [answers, setAnswers] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const over = p.isChecked || askedEnough(answers);
  // Coming back to an answered screen: show a full answer again.
  const now = answers[answers.length - 1] ?? (p.isChecked ? likeliest(words).word : undefined);
  const ask = () => {
    soundManager.play('whoosh'); haptic('tap');
    setBusy(true);
    g.later(() => {
      const next = [...answers, drawWord(words).word];
      setAnswers(next); setBusy(false);
      if (askedEnough(next)) g.pass(); else soundManager.play('pop');
    }, 650);
  };
  useW2FooterAction(over ? null : { label: answers.length ? '🎲 Ask again' : '💬 Ask Chikoo', onPress: ask, disabled: busy });
  return (
    <>
      <div className="flex items-center gap-3">
        <ChatPhone glow={over ? '#34d399' : undefined}>
          {(answers.length > 0 || busy || over) && <KidBubble>{p.config.ask}</KidBubble>}
          {answers.length || busy || over
            ? <ChikooBubble key={`${answers.length}${busy}`} words={[...wordsOf(p.config.start), ...(!busy && now ? [{ text: `${now}!`, hot: true }] : [])]} waiting={busy} />
            : <img src="/w2/think.webp" alt="Chikoo thinks" className="m-auto h-[140px] object-contain" />}
        </ChatPhone>
        <div className="min-w-0 flex-1"><WordCards words={words} open picked={busy ? null : now} /></div>
      </div>
      <div className="mt-5 flex min-h-[40px] justify-center gap-2" aria-label="Answers so far">
        {answers.map((a, i) => <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-100 text-[22px] dark:bg-violet-900">{words.find(w => w.word === a)?.emoji}<span className="sr-only">{a}</span></motion.span>)}
      </div>
      {over && <div className="-mt-2"><Say tone="win">{p.config.win}</Say></div>}
    </>
  );
}

const HEATS = [{ id: 'cold', label: '❄️ Cold', t: 0.3 }, { id: 'warm', label: '🙂 Warm', t: 1 }, { id: 'hot', label: '🔥 Hot', t: 4 }];

function Heat(p: ModeProps) {
  const g = useGame(p);
  const [at, setAt] = useState(1);
  const [word, setWord] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [tried, setTried] = useState<string[]>([]);
  const words = heated(p.config.rounds?.[0]?.words || [], HEATS[at].t);
  const over = p.isChecked || (tried.includes('cold') && tried.includes('hot'));
  const ask = () => {
    soundManager.play('whoosh'); haptic('tap');
    setBusy(true);
    g.later(() => {
      const now = [...tried, HEATS[at].id];
      setWord(drawWord(words).word); setBusy(false); setTried(now);
      if (now.includes('cold') && now.includes('hot')) g.pass(); else soundManager.play('pop');
    }, 650);
  };
  useW2FooterAction(over ? null : { label: '💬 Ask Chikoo', onPress: ask, disabled: busy });
  return (
    <>
      <div className="mb-3 grid grid-cols-3 gap-2">
        {HEATS.map((h, i) => <PickCard key={h.id} disabled={over || busy} state={i === at ? 'on' : 'idle'} onClick={() => { soundManager.play('click'); setAt(i); setWord(null); }} className="!px-1 text-center">{h.label}</PickCard>)}
      </div>
      <div className="flex items-center gap-3">
        <ChatPhone height={210} glow={over ? '#34d399' : undefined}>
          <KidBubble>{p.config.ask}</KidBubble>
          <ChikooBubble key={`${tried.length}${busy}${at}`} words={[...wordsOf(p.config.start), ...(word && !busy ? [{ text: `${word}!`, hot: true }] : [])]} waiting={busy || !word} />
        </ChatPhone>
        <div className="min-w-0 flex-1"><WordCards words={words} open picked={busy ? null : word} /></div>
      </div>
      <Say tone={over ? 'win' : 'plain'}>{over ? p.config.win : tried.includes('cold') ? 'Now try hot 🔥' : tried.includes('hot') ? 'Now try cold ❄️' : 'Move the knob, then ask.'}</Say>
    </>
  );
}
