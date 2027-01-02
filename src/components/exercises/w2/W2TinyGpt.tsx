import { useState } from 'react';
import { motion } from 'framer-motion';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { cleanTyped, getMyLines, guessNext, isNewLine, setMyLines, trainTiny, winner } from '../../../features/world2/tinyGpt';
import { W2LevelTag } from './W2Parts';
import { CARD, ChatPhone, ChikooBubble, IDLE, KidBubble, PickCard, Say, say, useGame } from './W2BrainParts';
import { useW2FooterAction } from './w2Footer';

/**
 * World 2 Unit 2 "tiny GPT" screen (type `w2_tiny_gpt`, config key `tinyGpt`). The training is real: it counts next words.
 *   feed:     an empty brain can't talk; the kid feeds it lines and trains it.
 *   count:    the kid trains by hand, tapping each word that comes after `after`.
 *   teach:    the kid types a word into each line, then trains a brain on them.
 *   keyboard: a smart keyboard that suggests words from the kid's own lines.
 *   balance:  add lines and train again until `want` wins (or, with `fair`, until both are equal).
 *   clean:    throw out the `bad` lines and train again.
 */
export interface W2TinyGptConfig {
  mode: 'feed' | 'count' | 'teach' | 'keyboard' | 'balance' | 'clean';
  levelTag?: string;
  /** feed, count, balance: the training lines. teach: lines with ___ where the kid types. */
  lines?: string[];
  /** count, balance: the word we look after. */
  after?: string;
  /** balance: the two words, and the one that must win. */
  words?: { word: string; emoji: string }[];
  want?: string;
  fair?: boolean;
  /** balance, clean: what the kid asks, and how the answer starts. */
  ask?: string;
  start?: string;
  /** clean: the silly lines. With `mine` they are mixed into the kid's own lines. */
  bad?: string[];
  mine?: boolean;
  win?: string;
}

interface Props { config?: W2TinyGptConfig; isChecked: boolean; onSelect: (ok: boolean) => void }
type ModeProps = Props & { config: W2TinyGptConfig };

export default function W2TinyGpt(p: Props) {
  if (!p.config) return null;
  const Mode = { feed: Feed, count: Count, teach: Teach, keyboard: Keyboard, balance: Balance, clean: Clean }[p.config.mode];
  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={p.config.levelTag} />
      <Mode {...p} config={p.config} />
    </div>
  );
}

function Feed(p: ModeProps) {
  const lines = p.config.lines || [];
  const g = useGame(p);
  const [step, setStep] = useState<'ask' | 'feed' | 'train' | 'done'>(p.isChecked ? 'done' : 'ask');
  const [fed, setFed] = useState<number[]>([]);
  const full = fed.length === lines.length;
  const best = guessNext(trainTiny(lines), 'love')[0]?.word;
  const feed = (i: number) => {
    if (step !== 'feed' || fed.includes(i)) return;
    soundManager.play('pop'); haptic('tap');
    setFed([...fed, i]);
  };
  const train = () => {
    soundManager.play('charge'); haptic('tap');
    setStep('train');
    g.later(() => { setStep('done'); g.pass(); }, 1500);
  };
  useW2FooterAction(
    step === 'ask' ? { label: '💬 Ask Chikoo', onPress: () => { soundManager.play('whoosh'); setStep('feed'); } }
      : step === 'feed' && full ? { label: '🏋️ Train my brain', onPress: train }
        : step === 'train' ? { label: '🏋️ Training…', onPress: train, disabled: true } : null);
  return (
    <>
      <div className={`flex items-center gap-3 ${step === 'ask' || step === 'done' ? 'justify-center' : ''}`}>
        <ChatPhone glow={step === 'done' ? '#34d399' : undefined}>
          {step !== 'ask' && <KidBubble>What do you love?</KidBubble>}
          {step === 'done' ? <ChikooBubble words={say(`I love ${best}!`, best)} /> : step !== 'ask' && <ChikooBubble key={step} words={say(step === 'train' ? 'Reading…' : 'Umm… ???')} />}
          <img src={step === 'done' ? '/w2/jump.webp' : '/w2/think.webp'} alt="" className="mx-auto mt-auto h-[112px] object-contain" />
        </ChatPhone>
        {(step === 'feed' || step === 'train') && (
          <div className="grid min-w-0 flex-1 gap-2.5">
            {lines.map((l, i) => (
              <motion.button key={i} type="button" disabled={step !== 'feed' || fed.includes(i)} onClick={() => feed(i)} whileTap={{ scale: 0.95 }} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }}
                className={`min-h-[52px] px-2.5 text-left text-[14px] leading-tight ${CARD} ${fed.includes(i) ? 'border-emerald-500 !bg-emerald-50 dark:!bg-emerald-900' : IDLE}`}>{fed.includes(i) ? '✅' : '📄'} {l}</motion.button>
            ))}
          </div>
        )}
      </div>
      <Say tone={step === 'done' ? 'win' : 'plain'}>{step === 'done' ? p.config.win : step === 'feed' ? (full ? 'Yum! Now train it.' : 'Empty brain! Tap the lines to feed it.') : ''}</Say>
    </>
  );
}

function Count(p: ModeProps) {
  const lines = p.config.lines || [];
  const after = (p.config.after || '').toLowerCase();
  const g = useGame(p);
  const [done, setDone] = useState<number[]>(p.isChecked ? lines.map((_, i) => i) : []);
  const [miss, setMiss] = useState(false);
  const counts = guessNext(trainTiny(done.map(i => lines[i])), after);
  const all = guessNext(trainTiny(lines), after);
  const over = done.length === lines.length;
  const tap = (i: number, right: boolean) => {
    if (over || done.includes(i)) return;
    if (!right) { soundManager.play('incorrect'); haptic('wrong'); setMiss(true); return; }
    soundManager.play('pop'); haptic('tap');
    setMiss(false);
    setDone([...done, i]);
    if (done.length + 1 === lines.length) g.later(g.pass, 700);
  };
  return (
    <>
      <div className="grid gap-2">
        {lines.map((l, i) => {
          const words = l.split(' ');
          return (
            <div key={i} className={`flex min-h-[48px] items-center gap-1 px-2 text-[17px] ${CARD} ${done.includes(i) ? 'border-emerald-400' : 'border-slate-200 dark:border-slate-600'}`}>
              {words.map((w, k) => {
                const right = k > 0 && words[k - 1].toLowerCase() === after;
                return <button key={k} type="button" onClick={() => tap(i, right)} disabled={over || done.includes(i)}
                  className={`min-h-[36px] rounded-lg px-2 ${done.includes(i) && right ? 'bg-amber-200 text-amber-950' : w.toLowerCase() === after ? 'text-violet-600 dark:text-violet-300' : ''}`}>{w}</button>;
              })}
              {done.includes(i) && <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="ml-auto text-[14px] text-emerald-600 dark:text-emerald-300">+1</motion.span>}
            </div>
          );
        })}
      </div>
      <div className="mt-5 flex justify-center gap-3" aria-live="polite">
        {all.map(a => {
          const n = counts.find(c => c.word === a.word)?.count ?? 0;
          return (
            <div key={a.word} className="flex min-w-[112px] flex-col items-center rounded-2xl bg-violet-100 px-4 py-2.5 font-display font-extrabold text-violet-950 dark:bg-violet-900 dark:text-white">
              <motion.span key={n} initial={{ scale: 1.5 }} animate={{ scale: 1 }} className="text-[30px] leading-none">{n}</motion.span>
              <span className="mt-1 text-[14px]">{n ? a.word : '?'}</span>
            </div>
          );
        })}
      </div>
      <Say tone={over ? 'win' : miss ? 'hint' : 'plain'}>{over ? p.config.win : miss ? `Tap the word right after “${p.config.after}”.` : ''}</Say>
    </>
  );
}

const Teach = (p: ModeProps) => <LineMaker isChecked={p.isChecked} onSelect={p.onSelect} forms={p.config.lines || []} saved={getMyLines} save={setMyLines} win={p.config.win} />;

/** The kid types a word into each line (___), then presses `go`. Also used for the kid's notes in lesson 2.9. */
export function LineMaker({ forms, saved, save, win, add: addLabel = '➕ Teach this line', go = '🏋️ Train my GPT', busy = '🏋️ Training…', ...p }: {
  isChecked: boolean; onSelect: (ok: boolean) => void; forms: string[]; saved: () => string[]; save: (lines: string[]) => void; win?: string; add?: string; go?: string; busy?: string;
}) {
  const g = useGame(p);
  const [lines, setLines] = useState<string[]>(p.isChecked ? saved() : []);
  const [text, setText] = useState('');
  const [state, setState] = useState<'type' | 'training' | 'done'>(p.isChecked ? 'done' : 'type');
  const typing = lines.length < forms.length;
  const [before, rest] = (forms[lines.length] || '___').split('___');
  const add = () => {
    if (!typing || !text.trim()) return;
    soundManager.play('pop'); haptic('tap');
    setLines([...lines, `${before}${text.trim()}${rest}`]);
    setText('');
  };
  const train = () => {
    soundManager.play('charge'); haptic('tap');
    save(lines);
    setState('training');
    g.later(() => { setState('done'); g.pass(); }, 1600);
  };
  useW2FooterAction(state === 'done' ? null
    : typing ? { label: addLabel, onPress: add, disabled: !text.trim() }
      : { label: state === 'training' ? busy : go, onPress: train, disabled: state === 'training' });
  return (
    <>
      <div className="grid gap-2.5 rounded-[28px] bg-gradient-to-b from-violet-100 to-sky-50 p-4 dark:from-violet-950 dark:to-slate-800">
        {lines.map((l, i) => (
          <motion.p key={i} initial={{ opacity: 0, y: 10 }} animate={state === 'training' ? { opacity: 1, y: 0, scale: [1, 1.05, 1] } : { opacity: 1, y: 0, scale: 1 }} transition={{ delay: state === 'training' ? i * 0.4 : 0 }}
            className={`break-words px-3 py-2.5 text-[15px] leading-snug ${CARD} border-emerald-400`}>✅ {l}</motion.p>
        ))}
        {typing && (
          <label className={`px-3 py-3 text-[18px] leading-[2.4] ${CARD} border-violet-500 shadow-[0_4px_0_#7c3aed]`}>
            {before}
            <input key={lines.length} aria-label="Your word" value={text} autoFocus={lines.length > 0} onChange={e => setText(cleanTyped(e.target.value))} onKeyDown={e => { if (e.key === 'Enter') add(); }}
              placeholder="your word" autoCapitalize="off" autoComplete="off" autoCorrect="off" spellCheck={false}
              className="h-[42px] w-[132px] select-text rounded-xl border-2 border-violet-400 bg-white px-2 text-center text-[17px] font-extrabold text-slate-900 outline-none placeholder:text-slate-300 focus:ring-4 focus:ring-violet-200" />
            {rest}
          </label>
        )}
      </div>
      <Say tone={state === 'done' ? 'win' : 'plain'}>{state === 'done' ? win : typing ? `Line ${lines.length + 1} of ${forms.length}` : ''}</Say>
    </>
  );
}

function Keyboard(p: ModeProps) {
  const g = useGame(p);
  const [lines] = useState(getMyLines);
  const [brain] = useState(() => trainTiny(lines));
  const [words, setWords] = useState(['I']);
  const [sent, setSent] = useState(p.isChecked);
  const shown = p.isChecked && words.length === 1 ? lines[0].split(' ') : words;
  // 12 words is plenty: the kid's own words could go round in a circle.
  const next = sent || shown.length >= 12 ? [] : guessNext(brain, shown[shown.length - 1]);
  const ended = !sent && !next.length;
  const pick = (w: string) => { soundManager.play('pop'); haptic('tap'); setWords([...words, w]); };
  useW2FooterAction(ended ? { label: '➤ Send it', onPress: () => { soundManager.play('whoosh'); setSent(true); g.later(g.pass, 500); } } : null);
  return (
    <div className="flex flex-col items-center">
      <ChatPhone width={264} height={300} glow={sent ? '#34d399' : undefined}>
        <div className="min-h-0 flex-1">{sent && <KidBubble>{shown.join(' ')}</KidBubble>}</div>
        {sent ? <img src="/w2/thumbs.webp" alt="" className="mx-auto h-[130px] object-contain" /> : <>
          <p aria-live="polite" className="min-h-[40px] rounded-2xl border-2 border-violet-300 bg-white px-3 py-1.5 text-[15px] font-extrabold leading-snug text-slate-800">{shown.join(' ')}<span aria-hidden className="ml-0.5 animate-pulse text-violet-500">|</span></p>
          <div className="flex min-h-[46px] gap-1.5">
            {next.map(n => (
              <motion.button key={`${words.length}${n.word}`} type="button" onClick={() => pick(n.word)} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} whileTap={{ scale: 0.94 }}
                className="min-h-[46px] min-w-0 flex-1 break-words rounded-xl border-2 border-violet-500 bg-white px-1 text-[14px] font-extrabold leading-tight text-violet-700 shadow-[0_3px_0_#7c3aed]">{n.word}</motion.button>
            ))}
          </div>
          <div aria-hidden className="grid gap-1 opacity-50">
            {[10, 9, 7].map(n => <div key={n} className="flex justify-center gap-1">{Array.from({ length: n }, (_, i) => <span key={i} className="h-[20px] w-[19px] rounded bg-white shadow-sm" />)}</div>)}
          </div>
        </>}
      </ChatPhone>
      <Say tone={sent ? 'win' : 'plain'}>{sent ? (isNewLine(shown, lines) ? 'Wow! You never typed this line. It mixed them!' : 'It learned this line from you!') : ended ? 'Your line is ready!' : 'Tap a word. They all come from your lines!'}</Say>
    </div>
  );
}

function Balance(p: ModeProps) {
  const { after = 'love', words = [], want = '', fair, start = 'I love', ask = 'What do you love?' } = p.config;
  const good = (ls: string[]) => winner(guessNext(trainTiny(ls), after)) === (fair ? null : want);
  const g = useGame(p);
  const [lines, setLines] = useState(p.config.lines || []);
  const [trained, setTrained] = useState(p.config.lines || []);
  const [tries, setTries] = useState(0);
  const [busy, setBusy] = useState(false);
  const top = p.isChecked ? want || null : winner(guessNext(trainTiny(trained), after));
  const over = p.isChecked || (tries > 0 && good(trained));
  const countOf = (w: string) => lines.filter(l => l.endsWith(` ${w}`)).length;
  const add = (w: string) => {
    if (over || busy || lines.length >= 12) return;
    soundManager.play('pop'); haptic('tap');
    setLines([...lines, `${start} ${w}`]);
  };
  const train = () => {
    soundManager.play('charge'); haptic('tap');
    setBusy(true);
    g.later(() => {
      setBusy(false); setTrained(lines); setTries(tries + 1);
      if (good(lines)) g.pass();
      // 12 full lines and still no win: start again.
      else { soundManager.play('incorrect'); haptic('wrong'); if (lines.length >= 12) { setLines(p.config.lines || []); } }
    }, 1000);
  };
  const changed = lines.length !== trained.length;
  useW2FooterAction(over ? null : { label: busy ? '🏋️ Training…' : '🏋️ Train again', onPress: train, disabled: busy || !changed });
  return (
    <>
      <div className="flex items-center gap-3">
        <ChatPhone glow={over ? '#34d399' : undefined}>
          <KidBubble>{ask}</KidBubble>
          <ChikooBubble key={`${tries}${busy}`} words={say(busy ? 'Reading…' : top ? `${start} ${top}!` : fair ? `${start} ${words.map(w => w.word).join(' or ')}!` : 'Umm… both?', top ?? undefined)} />
          <img src={over ? '/w2/jump.webp' : '/w2/think.webp'} alt="" className="mx-auto mt-auto h-[100px] object-contain" />
        </ChatPhone>
        <div className="grid min-w-0 flex-1 gap-3">
          {words.map(w => (
            <motion.button key={w.word} type="button" disabled={over || busy} onClick={() => add(w.word)} whileTap={{ scale: 0.95 }}
              className={`px-2.5 py-2.5 text-left ${CARD} ${over && (fair || w.word === want) ? 'border-emerald-500' : IDLE}`}>
              <span className="flex items-center justify-between text-[15px]"><span>{w.emoji} {w.word}</span>{!over && <span className="text-[20px] leading-none text-violet-600 dark:text-violet-300">+</span>}</span>
              <span aria-label={`${countOf(w.word)} lines`} className="mt-2 flex min-h-[26px] flex-wrap content-start gap-1">
                {Array.from({ length: countOf(w.word) }, (_, i) => <motion.span key={i} initial={{ scale: 0 }} animate={{ scale: 1 }} className="h-[11px] w-[18px] rounded bg-violet-400" />)}
              </span>
            </motion.button>
          ))}
        </div>
      </div>
      <Say tone={over ? 'win' : tries && !changed ? 'hint' : 'plain'}>{over ? p.config.win : changed ? 'New lines! Now train again.' : tries ? fair ? 'Not fair yet! Make both equal.' : `Not yet! Add more ${want} lines.` : 'Tap + to add a line.'}</Say>
    </>
  );
}

function Clean(p: ModeProps) {
  const { bad = [], start = '', ask, mine } = p.config;
  const g = useGame(p);
  // The silly lines sit between the good ones.
  const [lines] = useState(() => {
    const good = mine ? getMyLines() : p.config.lines || [];
    return Array.from({ length: Math.max(good.length, bad.length) }, (_, i) => [good[i], bad[i]]).flat().filter(Boolean) as string[];
  });
  const isBad = (l: string) => bad.includes(l);
  const [out, setOut] = useState<number[]>(p.isChecked ? lines.flatMap((l, i) => (isBad(l) ? [i] : [])) : []);
  const [fine, setFine] = useState(false);
  const [step, setStep] = useState<'pick' | 'train' | 'done'>(p.isChecked ? 'done' : 'pick');
  const left = lines.filter((l, i) => isBad(l) && !out.includes(i)).length;
  const after = start.split(' ').pop() || '';
  const word = guessNext(trainTiny(step === 'done' ? lines.filter(l => !isBad(l)) : lines), after)[0]?.word ?? '…';
  const tap = (i: number) => {
    if (step !== 'pick' || out.includes(i)) return;
    if (!isBad(lines[i])) { soundManager.play('incorrect'); haptic('wrong'); setFine(true); return; }
    soundManager.play('whoosh'); haptic('tap');
    setFine(false); setOut([...out, i]);
  };
  const train = () => {
    soundManager.play('charge'); haptic('tap');
    setStep('train');
    g.later(() => { setStep('done'); g.pass(); }, 1300);
  };
  useW2FooterAction(step === 'done' ? null : step === 'train' ? { label: '🏋️ Training…', onPress: train, disabled: true } : left === 0 ? { label: '🏋️ Train again', onPress: train } : null);
  return (
    <>
      <div className="mb-4 flex items-end gap-2">
        <img src={step === 'done' ? '/w2/thumbs.webp' : '/w2/think.webp'} alt="" className="h-[92px] object-contain" />
        <div className="grid flex-1 gap-2 rounded-2xl bg-violet-100 p-2.5 font-display dark:bg-violet-950">
          <KidBubble>{ask}</KidBubble>
          <ChikooBubble key={step} words={step === 'train' ? say('Reading…') : [...say(start), { text: `${word}!`, hot: true }]} />
        </div>
      </div>
      <div className="grid gap-2">
        {lines.map((l, i) => out.includes(i)
          ? <motion.p key={i} initial={{ opacity: 1 }} animate={{ opacity: 0.45 }} className={`flex min-h-[44px] items-center px-3 text-[15px] line-through ${CARD} border-dashed border-slate-300 dark:border-slate-600`}>🗑️ {l}</motion.p>
          : <PickCard key={i} disabled={step !== 'pick'} onClick={() => tap(i)} state={step === 'done' ? 'right' : 'idle'} className="!min-h-[44px] text-left">📄 {l}</PickCard>)}
      </div>
      <Say tone={step === 'done' ? 'win' : fine ? 'hint' : 'plain'}>{step === 'done' ? p.config.win : fine ? 'This line is fine. Find the silly ones!' : left ? `${left} silly ${left === 1 ? 'line' : 'lines'} left` : 'All clean! Now train again.'}</Say>
    </>
  );
}
