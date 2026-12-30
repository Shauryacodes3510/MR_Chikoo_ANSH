import { useState } from 'react';
import { Bubble, ChatBox, Chikoo, Clue, good, Hero, Stage, Story, tapSound, Tiles, useMisses, Win, type Help, type TileItem } from '../kit';
import { getBrain, patchBrain, useBrain, useDraft } from '../engine/store';
import { DEFAULT_PERSONA, gravityReply, type Lang } from '../engine/persona';
import type { BrainScreenProps, BrainScreens } from '../types';
import { Main } from '../l01/shared';
import { PickTile, useStep, withReplay } from './parts';
import {
  ASK_SPORT, BAG_CARDS, BAG_SLOTS, bagReply, factText, knowsAce, NICK_ASK, NICK_LINE, nickReply,
  picnicReply, retrieve, SPORT_ASK, sportReply, toggleCard, type BagCard, type Drawer,
} from './memory';

const saveMemory = (p: Partial<Drawer>) => patchBrain({ memory: { ...getBrain().memory, ...p } });
const SPORT_EMOJI: Record<string, string> = { cricket: '🏏', football: '⚽' };
const useStyle = () => { const p = useBrain().persona ?? DEFAULT_PERSONA; return { language: p.language, tone: p.tone }; };

/* ---------- S1: why did he forget? ---------- */

const REASONS: TileItem[] = [
  { id: 'angry', emoji: '😤', label: 'He is angry' },
  { id: 'blank', emoji: '📄', label: 'New chat is blank' },
  { id: 'broken', emoji: '🔧', label: 'He is broken' },
];
const REASON_HELP: Help = { clues: ['Look at this chat. Is your nickname in it?', 'You typed it in the old chat, not here.'], worked: 'This chat never got your nickname. Tap New chat is blank.' };

function S1({ id, isChecked, done }: BrainScreenProps) {
  return (
    <Story id={id} beats={[
      { art: <Chikoo pose="wave" size={200} />, text: 'You say, “Call me Ace!” He says, “Hi Ace!”' },
      { art: <Hero size={180}>💬</Hero>, text: 'Next day, you open a new chat.' },
      { art: <Chikoo pose="think" size={200} />, text: 'He forgot your name! Why?' },
    ]}>
      <Stage step="why">
        <ChatBox title="New chat"><Bubble from="me">{NICK_ASK}</Bubble><Bubble from="chikoo">{nickReply([NICK_ASK])}</Bubble></ChatBox>
        <PickTile id={id} name="Reasons" items={REASONS} answer="blank" help={REASON_HELP} solved={isChecked} onRight={done} win="A new chat sees only what you send." />
      </Stage>
    </Story>
  );
}

/* ---------- S2: same question in two chats ---------- */

function S2(p: BrainScreenProps) {
  const [step, setStep] = useStep<'tell' | 'ask' | 'known' | 'fresh' | 'end'>(p, 'tell', 'end');
  const go = (s: typeof step) => { tapSound(); setStep(s); };
  const second = step === 'fresh' || step === 'end';
  if (second) return (
    <Stage step="two" ask={step === 'fresh' ? 'New chat! Does he still know?' : undefined}>
      <ChatBox title="Chat 2">
        {step === 'end' && <><Bubble from="me">{NICK_ASK}</Bubble><Bubble from="chikoo">{nickReply([NICK_ASK])}</Bubble></>}
      </ChatBox>
      {step === 'fresh' ? <Main checked={p.isChecked} label="Ask my nickname" onPress={() => { good(); setStep('end'); p.done(); }} />
        : <Win>He never saw your nickname in this chat.</Win>}
    </Stage>
  );
  return (
    <Stage step="one">
      <ChatBox title="Chat 1">
        {step !== 'tell' && <><Bubble from="me">{NICK_LINE}</Bubble><Bubble from="chikoo">Hi Ace!</Bubble></>}
        {step === 'known' && <><Bubble from="me">{NICK_ASK}</Bubble><Bubble from="chikoo">{nickReply([NICK_LINE, NICK_ASK])}</Bubble></>}
      </ChatBox>
      {step === 'tell' && <Main checked={p.isChecked} label="Say “Call me Ace”" onPress={() => go('ask')} />}
      {step === 'ask' && <Main checked={p.isChecked} label="Ask my nickname" onPress={() => go('known')} />}
      {step === 'known' && <Main checked={p.isChecked} label="Open a new chat" onPress={() => go('fresh')} />}
    </Stage>
  );
}

/* ---------- S3: the two-card backpack ---------- */

const BAG_TILES: TileItem[] = [
  { id: 'canteen', emoji: BAG_CARDS.canteen.emoji, label: 'Idli for lunch' },
  { id: 'nick', emoji: BAG_CARDS.nick.emoji, label: NICK_LINE },
  { id: 'question', emoji: BAG_CARDS.question.emoji, label: NICK_ASK },
];
const BAG_HELP: Help = { clues: ['He can’t see a card you leave out.', 'He needs the question and your nickname.'], worked: 'Pack “Call me Ace” and “What is my nickname?”' };

function S3(p: BrainScreenProps) {
  const [step, setStep] = useStep<'pack' | 'reply' | 'end'>(p, 'pack', 'end');
  const [bag, setBag] = useDraft<BagCard[]>(`${p.id}#bag`, []);
  const m = useMisses(p.id, BAG_HELP);
  const over = bag.length > BAG_SLOTS;
  const ask = () => {
    const r = bagReply(bag); if (!r) return;
    if (knowsAce(r)) { good(); setStep('end'); p.done(); } else { m.miss(); setStep('reply'); }
  };
  if (step !== 'pack') {
    const sent: BagCard[] = step === 'end' ? ['nick', 'question'] : bag;
    return (
      <Stage step={step}>
        <ChatBox>{sent.map(c => <Bubble key={c} from="me">{BAG_CARDS[c].text}</Bubble>)}<Bubble from="chikoo">{bagReply(sent)}</Bubble></ChatBox>
        {step === 'end' ? <Win>Right cards, right answer!</Win> : <Main checked={p.isChecked} label="Pack again" onPress={() => { tapSound(); setStep('pack'); }} />}
      </Stage>
    );
  }
  return (
    <Stage step="pack">
      <Hero caption={over ? 'Too full! Take one out.' : bag.length ? <span className="text-[26px] tracking-widest">{bag.map(c => BAG_CARDS[c].emoji).join(' ')}</span> : 'Empty'}>🎒</Hero>
      <Tiles name="Cards to pack" items={BAG_TILES} done={bag} onPick={c => { tapSound(); setBag(toggleCard(bag, c as BagCard)); }} />
      <Clue m={m} />
      <Main checked={p.isChecked} label="Ask Chikoo" disabled={over || !bag.length} onPress={ask} />
    </Stage>
  );
}

/* ---------- S4: send the missing clue ---------- */

const OLD: Record<string, string> = { sport: 'I like cricket', nick: NICK_LINE, lunch: 'Idli for lunch' };
const OLD_TILES: TileItem[] = [{ id: 'sport', emoji: '🏏', label: OLD.sport }, { id: 'nick', emoji: '🏷️', label: OLD.nick }, { id: 'lunch', emoji: '🍛', label: OLD.lunch }];
const OLD_HELP: Help = { clues: ['He still can’t tell. Which message has a name?', 'You asked for your nickname.'], worked: '“Call me Ace” has your nickname. Tap it.' };

function S4({ id, isChecked, done }: BrainScreenProps) {
  const [sent, setSent] = useState<string | null>(null);
  const now = sent ?? (isChecked ? 'nick' : null);
  const lines = now ? [OLD[now], NICK_ASK] : [NICK_ASK];
  return (
    <Stage step="clue">
      <ChatBox>{lines.map(l => <Bubble key={l} from="me">{l}</Bubble>)}<Bubble from="chikoo">{nickReply(lines)}</Bubble></ChatBox>
      <PickTile id={id} name="Old messages" items={OLD_TILES} answer="nick" help={OLD_HELP} solved={isChecked} onTry={setSent} onRight={done} win="The clue went along, so he knew!" />
    </Stage>
  );
}

/* ---------- S5: only the useful preference ---------- */

const PREFS: TileItem[] = [
  { id: 'lunch', emoji: '🍋', label: 'Lemon rice', sub: 'Lunch' },
  { id: 'shoe', emoji: '👟', label: 'Blue', sub: 'Shoes' },
  { id: 'sport', emoji: '🏏', label: 'Cricket', sub: 'Sport' },
];
const PREF_HELP: Help = { clues: ['Read the question again. What does it ask for?', 'It says favourite sport.'], worked: 'Cricket is the sport card. Tap Cricket.' };

function S5({ id, isChecked, done }: BrainScreenProps) {
  const [won, setWon] = useState(false);
  const { tone } = useStyle();
  return (
    <Stage step="pref">
      <ChatBox><Bubble from="me">Explain gravity using my favourite sport.</Bubble>{(won || isChecked) && <Bubble from="chikoo">{gravityReply({ language: 'english', tone }, 'cricket')}</Bubble>}</ChatBox>
      <PickTile id={id} name="Saved cards" items={PREFS} answer="sport" help={PREF_HELP} solved={isChecked} onRight={() => { setWon(true); done(); }} win="Send only the card that helps." />
    </Stage>
  );
}

/* ---------- S6: one table row ---------- */

const COLS = [
  { name: 'Who', ask: 'Who is this about?', want: 'P01' },
  { name: 'What', ask: 'What do we know about P01?', want: 'sport' },
  { name: 'Value', ask: 'Which sport?', want: 'cricket' },
];
const CELLS: TileItem[] = [{ id: 'cricket', emoji: '🏏', label: 'cricket' }, { id: 'P01', emoji: '🧒', label: 'P01', sub: 'Learner' }, { id: 'sport', emoji: '🏅', label: 'sport' }];
const ROW_HELP: Help = { clues: ['Who is a person. Value is the exact thing.', 'P01 is the learner. Cricket is a sport.'], worked: 'Who: P01. What: sport. Value: cricket.' };

function S6({ id, isChecked, done }: BrainScreenProps) {
  const [n, setN] = useDraft<number>(`${id}#cells`, isChecked ? COLS.length : 0);
  const [wrong, setWrong] = useState<string | null>(null);
  const m = useMisses(id, ROW_HELP);
  const all = n >= COLS.length;
  const pick = (x: string) => {
    if (COLS.slice(0, n).some(c => c.want === x)) return;
    if (x !== COLS[n].want) { setWrong(x); m.miss(); return; }
    good(); setWrong(null); setN(n + 1);
    if (n + 1 === COLS.length) done();
  };
  return (
    <Stage step="table" ask={all ? undefined : COLS[n].ask}>
      <div role="table" aria-label="Memory table" className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <div role="row" className="grid grid-cols-3 bg-slate-50 text-center text-[14px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
          {COLS.map(c => <span key={c.name} role="columnheader" className="py-2.5">{c.name}</span>)}
        </div>
        <div role="row" className="grid grid-cols-3 gap-2 p-2.5 text-center text-[16px] font-extrabold text-slate-800 dark:text-white">
          {COLS.map((c, i) => <span key={c.name} role="cell" className={`flex min-h-[56px] items-center justify-center rounded-2xl ${i < n ? 'bg-emerald-50 dark:bg-emerald-950' : i === n ? 'border-2 border-dashed border-violet-400 text-violet-500' : 'border-2 border-dashed border-slate-200 dark:border-slate-700'}`}>{i < n ? c.want : i === n ? '?' : ''}</span>)}
        </div>
      </div>
      {all ? <Win>One neat row: P01 likes cricket.</Win> : <div><Tiles name="Cards" items={CELLS} done={COLS.slice(0, n).map(c => c.want)} wrong={wrong} onPick={pick} /><Clue m={m} /></div>}
    </Stage>
  );
}

/* ---------- S7: save with permission ---------- */

function S7(p: BrainScreenProps) {
  const [step, setStep] = useStep<'ask' | 'saved'>(p, 'ask', 'saved');
  const [no, setNo] = useState(false);
  if (step === 'saved') return (
    <Stage step="saved">
      <Hero size={150} caption="Cricket is in the drawer">🗄️</Hero>
      <Win>You said yes, so I saved it here.</Win>
    </Stage>
  );
  return (
    <Stage step="ask">
      <Hero size={150} caption={no ? 'Okay! Nothing is saved.' : 'Save on this device?'}>{no ? '🗄️' : '🏏'}</Hero>
      <Tiles name="Permission" items={[{ id: 'no', emoji: '✋', label: 'No' }, { id: 'yes', emoji: '👍', label: 'Yes, remember' }]} picked={no ? 'no' : null}
        onPick={x => { if (x === 'no') { tapSound(); setNo(true); return; } saveMemory({ sport: 'cricket' }); good(); setStep('saved'); p.done(); }} />
      {no && <p role="status" className="text-center text-[15px] font-bold text-slate-500 dark:text-slate-400">Now try yes for the next screen.</p>}
    </Stage>
  );
}

/* ---------- S8: a saved fact in a new chat ---------- */

function S8({ id, isChecked, done }: BrainScreenProps) {
  const sport = useBrain().memory.sport;
  const style = useStyle();
  const [sent, setSent] = useDraft<'card' | 'none' | null>(`${id}#sent`, isChecked ? 'card' : null);
  const fact = sent === 'card' ? retrieve({ sport: sport ?? 'cricket', language: null }, 'sport') : null;
  if (!sport && !isChecked) return (
    <Stage step="empty">
      <Hero size={150} caption="My drawer is empty">🗄️</Hero>
      <Main checked={isChecked} label="Remember cricket" onPress={() => { tapSound(); saveMemory({ sport: 'cricket' }); }} />
    </Stage>
  );
  return (
    <Stage step="send">
      <ChatBox title="New chat"><Bubble from="me">{SPORT_ASK}</Bubble>{sent && <Bubble from="chikoo">{sportReply(style, fact)}</Bubble>}</ChatBox>
      {sent !== 'card' ? <Tiles name="What to send" picked={sent} items={[{ id: 'none', emoji: '✉️', label: 'Only the question' }, { id: 'card', emoji: SPORT_EMOJI[sport ?? 'cricket'], label: 'My sport card' }]}
        onPick={x => { if (x === 'card') { good(); setSent('card'); done(); } else { tapSound(); setSent('none'); } }} />
        : <Win>Fact he used: {fact && factText(fact)}</Win>}
    </Stage>
  );
}

/* ---------- S9: update, then forget ---------- */

const FORGET: TileItem[] = [{ id: 'chat', emoji: '💬', label: 'Open a new chat' }, { id: 'delete', emoji: '🗑️', label: 'Delete the card' }];
const FORGET_HELP: Help = { clues: ['A new chat can still open the drawer.', 'The card must leave the drawer.'], worked: 'Tap Delete the card.' };

function S9(p: BrainScreenProps) {
  const [step, setStep] = useStep<'change' | 'ask' | 'told' | 'forget' | 'test' | 'end'>(p, 'change', 'end');
  const { sport } = useBrain().memory;
  const style = useStyle();
  const fact = retrieve(useBrain().memory, 'sport');
  const go = (s: typeof step) => { tapSound(); setStep(s); };
  if (step === 'change') return (
    <Stage step="change">
      <Hero size={150} caption={sport ? `Saved: ${sport}` : 'No sport saved'}>🗄️</Hero>
      <Tiles name="Sport" picked={sport} items={[{ id: 'cricket', emoji: '🏏', label: 'Cricket' }, { id: 'football', emoji: '⚽', label: 'Football' }]}
        onPick={x => { tapSound(); saveMemory({ sport: x }); if (x === 'football') setStep('ask'); }} />
    </Stage>
  );
  if (step === 'ask' || step === 'told') return (
    <Stage step="ask" ask={step === 'ask' ? 'Card changed. Ask me!' : undefined}>
      <ChatBox><Bubble from="me">{SPORT_ASK}</Bubble>{step === 'told' && <Bubble from="chikoo">{sportReply(style, fact)}</Bubble>}</ChatBox>
      {step === 'ask' ? <Main checked={p.isChecked} label="Ask" onPress={() => go('told')} /> : <Main checked={p.isChecked} label="Now make me forget" onPress={() => go('forget')} />}
    </Stage>
  );
  if (step === 'forget') return (
    <Stage step="forget" ask="How do you make me forget?">
      <Hero size={150} caption="Saved: football">🗄️</Hero>
      <PickTile id={p.id} name="Ways to forget" items={FORGET} answer="delete" help={FORGET_HELP} onRight={() => { saveMemory({ sport: null }); setStep('test'); }} />
    </Stage>
  );
  return (
    <Stage step="test" ask={step === 'test' ? 'The card is gone. Test me!' : undefined}>
      <ChatBox title="New chat"><Bubble from="me">{SPORT_ASK}</Bubble>{step === 'end' && <Bubble from="chikoo">{ASK_SPORT}</Bubble>}</ChatBox>
      {step === 'test' ? <Main checked={p.isChecked} label="Ask again" onPress={() => { good(); setStep('end'); p.done(); }} /> : <Win>I forgot it, so I ask. No guessing!</Win>}
    </Stage>
  );
}

/* ---------- S10: what may be saved? ---------- */

const DETAILS: TileItem[] = [{ id: 'password', emoji: '🔑', label: 'Password' }, { id: 'otp', emoji: '📲', label: 'OTP code' }, { id: 'language', emoji: '💬', label: 'Your language' }];
const DETAIL_HELP: Help = { clues: ['That one is a secret! Which helps him talk?', 'Secrets open your accounts. Never share them.'], worked: 'Only language helps him choose words. Tap Your language.' };

const S10 = ({ id, isChecked, done }: BrainScreenProps) => (
  <Stage step="detail">
    <Hero size={150}>🗄️</Hero>
    <PickTile id={id} name="Details" items={DETAILS} answer="language" help={DETAIL_HELP} solved={isChecked} onRight={done} win="Never save a password or an OTP!" />
  </Stage>
);

/* ---------- S11: saved language, missing school fact ---------- */

type Ask = 'gravity' | 'picnic';
const ASK_TEXT: Record<Ask, string> = { gravity: 'What is gravity?', picnic: 'When is the picnic?' };

function S11(p: BrainScreenProps) {
  const saved = useBrain().memory.language;
  const { tone } = useStyle();
  const [step, setStep] = useStep<'pick' | 'chat'>(p, 'pick', 'chat');
  const [asked, setAsked] = useDraft<Ask[]>(`${p.id}#asked`, p.isChecked ? ['gravity', 'picnic'] : []);
  if (step === 'pick') return (
    <Stage step="pick">
      <Hero size={150}>🗣️</Hero>
      <Tiles name="Language" picked={saved} items={[{ id: 'english', emoji: '👋', label: 'English', sub: 'Hello!' }, { id: 'hinglish', emoji: '🙏', label: 'Hinglish', sub: 'Kaise ho?' }]}
        onPick={x => { good(); saveMemory({ language: x as Lang }); setAsked([]); setStep('chat'); }} />
    </Stage>
  );
  const language = saved ?? 'english';
  const now = asked[asked.length - 1];
  const all = asked.includes('gravity') && asked.includes('picnic');
  const ask = (x: string) => {
    const next = [...asked.filter(a => a !== x), x as Ask];
    setAsked(next);
    if (next.length === 2 && !all) { good(); p.done(); } else tapSound();
  };
  return (
    <Stage step="chat" ask={now ? undefined : 'Saved! Try both questions.'}>
      <ChatBox title="New chat">{now && <><Bubble from="me">{ASK_TEXT[now]}</Bubble><Bubble from="chikoo">{now === 'gravity' ? gravityReply({ language, tone }) : picnicReply(language)}</Bubble></>}</ChatBox>
      <Tiles name="Questions" done={asked} items={[{ id: 'gravity', emoji: '🍎', label: 'Gravity?' }, { id: 'picnic', emoji: '🧺', label: 'Picnic time?' }]} onPick={ask} />
      {all && <Win>He knows your language, not school news.</Win>}
    </Stage>
  );
}

export const SCREENS: BrainScreens = withReplay({ 1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7, 8: S8, 9: S9, 10: S10, 11: S11 });
