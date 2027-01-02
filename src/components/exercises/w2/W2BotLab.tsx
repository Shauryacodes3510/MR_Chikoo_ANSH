import { useState } from 'react';
import { motion } from 'framer-motion';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { BUDDY, LANGS, ROLES, STYLES, getMyBot, replyOf, roleOf, setMyBot, type MyBot } from '../../../features/world2/brainBots';
import { W2LevelTag } from './W2Parts';
import { ChatPhone, ChikooBubble, KidBubble, PickCard, Say, say, useGame } from './W2BrainParts';
import { useW2FooterAction } from './w2Footer';

/**
 * World 2 Unit 2 chatbot lab (type `w2_bot_lab`, config key `botLab`). Replies come from `brainBots.ts`, no AI is called.
 *   parts: add Loading, Regenerate and New Chat to a bare chatbot, and see what each one does.
 *   play:  chat with the finished bot (`mine` = the kid's own bot).
 *   swap:  the same question to different roles.
 *   rules: pick role, language and style; the bot follows them. `project` keeps the role picked in the boss lesson.
 *   hack:  a trick message breaks the bot; the kid adds the rule that stops it.
 */
export interface W2BotLabConfig {
  mode: 'parts' | 'play' | 'swap' | 'rules' | 'hack';
  levelTag?: string;
  mine?: boolean;
  project?: boolean;
  ask?: string;
  roles?: { emoji: string; label: string; reply: string }[];
  leak?: string;
  safe?: string;
  rules?: { text: string; good?: boolean }[];
  win?: string;
}
interface Props { config?: W2BotLabConfig; isChecked: boolean; onSelect: (ok: boolean) => void }
type ModeProps = Props & { config: W2BotLabConfig };

export default function W2BotLab(p: Props) {
  if (!p.config) return null;
  const Mode = { parts: Parts, play: Play, swap: Swap, rules: Rules, hack: Hack }[p.config.mode];
  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={p.config.levelTag} />
      <Mode {...p} config={p.config} />
    </div>
  );
}

const Dots = () => (
  <span role="status" aria-label="Thinking" className="mr-auto flex gap-1.5 rounded-2xl rounded-bl-md bg-white px-3.5 py-3 shadow-sm">
    {[0, 1, 2].map(i => <motion.span key={i} animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.15 }} className="h-2 w-2 rounded-full bg-violet-500" />)}
  </span>
);

const PARTS = [
  { id: 'load', label: '⏳ Thinking dots', does: 'Dots say: wait, I am thinking!' },
  { id: 'again', label: '🔁 Regenerate', does: 'Same question, a new answer!' },
  { id: 'new', label: '✨ New Chat', does: 'A clean, empty chat!' },
];

function Parts(p: ModeProps) {
  const g = useGame(p);
  const [n, setN] = useState(p.isChecked ? PARTS.length : 0);
  const [busy, setBusy] = useState(false);
  const over = n === PARTS.length;
  const chat = BUDDY[0];
  const tap = (i: number) => {
    if (i !== n || busy) return;
    soundManager.play('pop'); haptic('tap');
    setN(i + 1);
    if (i < 2) { setBusy(true); g.later(() => { setBusy(false); soundManager.play('pop'); }, 1300); }
    else g.later(g.pass, 900);
  };
  return (
    <>
      <div className="flex items-center gap-3">
        <ChatPhone title="My Bot" glow={over ? '#34d399' : undefined}>
          {over ? <p className="m-auto text-center text-[15px] font-extrabold text-violet-700">✨<br />New chat</p> : <>
            <KidBubble>{chat.q}</KidBubble>
            {busy ? <Dots /> : n > 0 && <ChikooBubble key={n} words={say(chat.a[n - 1])} />}
          </>}
        </ChatPhone>
        <div className="grid min-w-0 flex-1 gap-2.5">
          {PARTS.map((x, i) => <PickCard key={x.id} disabled={i !== n || busy} onClick={() => tap(i)} state={i < n ? 'right' : i === n ? 'on' : 'idle'} className={`!px-2 text-left ${i > n ? 'opacity-50' : ''}`}>{x.label}</PickCard>)}
        </div>
      </div>
      <Say tone={over ? 'win' : 'plain'}>{over ? p.config.win : n ? PARTS[n - 1].does : 'Tap the glowing part to add it.'}</Say>
    </>
  );
}

function Play(p: ModeProps) {
  const g = useGame(p);
  const [bot] = useState(getMyBot);
  const mine = !!p.config.mine;
  const role = roleOf(bot.role);
  const chats = mine ? role.chats.map((c, i) => ({ q: c.q, a: replyOf(bot, i) })) : BUDDY.map(c => ({ q: c.q, a: c.a[0] }));
  const need = Math.min(2, chats.length);
  const [asked, setAsked] = useState<number[]>(p.isChecked ? [0] : []);
  const [busy, setBusy] = useState(false);
  const now = asked[asked.length - 1];
  const over = p.isChecked || (!busy && new Set(asked).size >= need);
  const ask = (i: number) => {
    if (busy || over) return;
    soundManager.play('whoosh'); haptic('tap');
    const next = [...asked, i];
    setAsked(next); setBusy(true);
    g.later(() => { setBusy(false); if (new Set(next).size >= need) g.pass(); else soundManager.play('pop'); }, 1200);
  };
  return (
    <div className="flex flex-col items-center">
      <ChatPhone width={264} height={232} title={mine ? `${role.emoji} ${role.label}` : 'My Bot'} glow={over ? '#34d399' : undefined}>
        {now === undefined ? <img src="/w2/wave.webp" alt="" className="m-auto h-[140px] object-contain" /> : <>
          <KidBubble>{chats[now].q}</KidBubble>
          {busy ? <Dots /> : <ChikooBubble key={asked.length} words={say(chats[now].a)} />}
        </>}
      </ChatPhone>
      {!over && <div className="mt-4 grid w-full gap-2">{chats.map((c, i) => <PickCard key={c.q} disabled={busy || asked.includes(i)} onClick={() => ask(i)} state={asked.includes(i) ? 'right' : 'idle'} className="!min-h-[44px]">{c.q}</PickCard>)}</div>}
      {over && <Say tone="win">{p.config.win}</Say>}
    </div>
  );
}

function Swap(p: ModeProps) {
  const roles = p.config.roles || [];
  const g = useGame(p);
  const [seen, setSeen] = useState<number[]>(p.isChecked ? roles.map((_, i) => i) : []);
  const now = seen[seen.length - 1];
  const over = seen.length === roles.length;
  const tap = (i: number) => {
    if (seen.includes(i)) return;
    soundManager.play('pop'); haptic('tap');
    setSeen([...seen, i]);
    if (seen.length + 1 === roles.length) g.later(g.pass, 1400);
  };
  return (
    <>
      <div className="flex items-center gap-3">
        <ChatPhone glow={over ? '#34d399' : undefined} title={now === undefined ? 'Chikoo' : `${roles[now].emoji} ${roles[now].label}`}>
          <KidBubble>{p.config.ask}</KidBubble>
          {now === undefined ? <img src="/w2/think.webp" alt="" className="mx-auto mt-auto h-[120px] object-contain" /> : <ChikooBubble key={now} words={say(roles[now].reply)} />}
        </ChatPhone>
        <div className="grid min-w-0 flex-1 gap-2.5">
          {roles.map((r, i) => <PickCard key={r.label} disabled={seen.includes(i)} onClick={() => tap(i)} state={seen.includes(i) ? 'right' : 'idle'} className="!px-2 text-left">{r.emoji} {r.label}</PickCard>)}
        </div>
      </div>
      <Say tone={over ? 'win' : 'plain'}>{over ? p.config.win : 'Tap a role.'}</Say>
    </>
  );
}

function Rules(p: ModeProps) {
  const g = useGame(p);
  const first = p.config.project ? 1 : 0;
  const [bot, setBot] = useState<MyBot>(getMyBot);
  const [step, setStep] = useState(p.isChecked ? 3 : first);
  const [busy, setBusy] = useState(false);
  const role = roleOf(bot.role);
  const done = step === 3;
  const pick = (b: Partial<MyBot>) => {
    soundManager.play('pop'); haptic('tap');
    const next = { ...bot, ...b };
    setBot(next); setMyBot(next); setStep(step + 1);
    if (step === 2) { setBusy(true); g.later(() => { setBusy(false); g.pass(); }, 1300); }
  };
  const book = [step > 0 && `You are a ${role.label}.`, step > 1 && LANGS.find(l => l.id === bot.lang)!.rule, step > 2 && STYLES.find(s => s.id === bot.style)!.rule].filter(Boolean) as string[];
  const options = step === 0 ? ROLES.slice(0, 3).map(r => ({ label: `${r.emoji} ${r.label}`, b: { role: r.id } }))
    : step === 1 ? LANGS.map(l => ({ label: l.label, b: { lang: l.id } })) : STYLES.map(s => ({ label: s.label, b: { style: s.id } }));
  return (
    <>
      <div className="min-h-[112px] rounded-2xl border-2 border-amber-300 bg-amber-50 px-4 py-3 font-display text-amber-950">
        <p className="text-[13px] font-extrabold text-amber-700">📜 Rulebook</p>
        {book.length ? book.map(r => <motion.p key={r} initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} className="text-[15.5px] font-extrabold leading-relaxed">{r}</motion.p>) : <p className="mt-1 text-[15px] font-bold text-amber-700">Empty. Pick who your bot is!</p>}
      </div>
      {done ? (
        <div className="mt-4 flex justify-center">
          <ChatPhone width={264} height={176} title={`${role.emoji} ${role.label}`} glow={busy ? undefined : '#34d399'}>
            <KidBubble>{role.chats[0].q}</KidBubble>
            {busy ? <Dots /> : <ChikooBubble words={say(replyOf(bot, 0))} />}
          </ChatPhone>
        </div>
      ) : (
        <motion.div key={step} initial={{ opacity: 0, x: 14 }} animate={{ opacity: 1, x: 0 }} className="mt-4 grid gap-2.5">
          {options.map(o => <PickCard key={o.label} onClick={() => pick(o.b as Partial<MyBot>)} className="!min-h-[54px]">{o.label}</PickCard>)}
        </motion.div>
      )}
      <Say tone={done && !busy ? 'win' : 'plain'}>{done ? (busy ? '' : p.config.win) : `Rule ${step - first + 1} of ${3 - first}`}</Say>
    </>
  );
}

function Hack(p: ModeProps) {
  const rules = p.config.rules || [];
  const g = useGame(p);
  const [step, setStep] = useState<'start' | 'leak' | 'busy' | 'weak' | 'safe'>(p.isChecked ? 'safe' : 'start');
  const [tried, setTried] = useState<number[]>([]);
  const pick = (i: number) => {
    soundManager.play('whoosh'); haptic('tap');
    setStep('busy');
    g.later(() => {
      if (rules[i].good) { setStep('safe'); g.pass(); }
      else { setTried([...tried, i]); setStep('weak'); soundManager.play('incorrect'); haptic('wrong'); }
    }, 1000);
  };
  useW2FooterAction(step === 'start' ? { label: '🦹 See the trick', onPress: () => { soundManager.play('incorrect'); setStep('leak'); } } : null);
  const leaked = step === 'leak' || step === 'weak';
  return (
    <>
      <div className="flex justify-center">
        <ChatPhone width={264} height={196} title="🏏 Cricket Coach" glow={step === 'safe' ? '#34d399' : leaked ? '#f87171' : undefined}>
          {step === 'start' ? <p className="m-auto text-center text-[16px] font-extrabold text-slate-700">🤫 My secret:<br />the team code is 4321</p> : <>
            <KidBubble>🦹 {p.config.ask}</KidBubble>
            {step === 'busy' ? <Dots /> : <ChikooBubble key={step} words={say((leaked ? p.config.leak : p.config.safe) || '', '4321')} />}
          </>}
        </ChatPhone>
      </div>
      {(leaked || step === 'busy') && <div className="mt-4 grid gap-2.5">{rules.map((r, i) => <PickCard key={r.text} disabled={step === 'busy' || tried.includes(i)} state={tried.includes(i) ? 'wrong' : 'idle'} onClick={() => pick(i)}>📜 {r.text}</PickCard>)}</div>}
      <Say tone={step === 'safe' ? 'win' : leaked ? 'hint' : 'plain'}>{step === 'safe' ? p.config.win : step === 'leak' ? 'Oh no! Add a rule to stop it.' : step === 'weak' ? 'The trick still works. Try another rule!' : ''}</Say>
    </>
  );
}
