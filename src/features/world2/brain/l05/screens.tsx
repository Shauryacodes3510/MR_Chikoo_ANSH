import { useMemo, useState } from 'react';
import { gravityReply, ROLES, type Lang, type Role, type Rule, type Tone } from '../engine/persona';
import { patchBrain, useBrain, useDraft } from '../engine/store';
import { Bubble, Btn, ChatBox, Chikoo, Choice, Clue, good, Hero, Stage, Story, tapSound, Tiles, useMisses, Win, type Option, type TileItem } from '../kit';
import { Main, usePassAgain } from '../l01/shared';
import { OneByOne } from '../l03/parts';
import type { BrainScreen, BrainScreens } from '../types';
import { ALL_RULES, assemble, changedLines, greetingParts, mixedReply, rival, showTimes, type MixedRule } from './logic';
import { BriefCard, Costume, TimesChat, useStyle } from './parts';

/* 1. Correct, but hard to use. */
const S1: BrainScreen = ({ id, isChecked, done }) => (
  <Story id={id} beats={[
    { art: <Chikoo pose="wave" size={200} />, text: 'My chat works! My little cousin asks about gravity.' },
    { art: <Hero size={180}>📚</Hero>, text: 'I answer like a thick textbook.' },
    { art: <Hero size={180}>😵</Hero>, text: 'It was correct. So why didn’t it help?' },
  ]}>
    <Stage step={isChecked ? 'clear' : 'hard'}>
      <ChatBox>
        <Bubble from="me">What is gravity?</Bubble>
        <Bubble from="chikoo">{isChecked ? 'Earth pulls things down. Drop a ball and it falls!' : 'Gravitation is the mutual attraction between bodies, proportional to the product of their masses.'}</Bubble>
      </ChatBox>
      {isChecked ? <Win>Same idea, much easier words!</Win> : <Main checked={isChecked} label="✨ Make it clearer" onPress={() => { good(); done(); }} />}
    </Stage>
  </Story>
);

/* 2. Three voices. */
type Voice = 'comic' | 'teacher' | 'scientist';
const VOICES: Record<Voice, { label: string; emoji: string; text: string }> = {
  comic: { label: 'Comic', emoji: '🤡', text: 'Gravity? It makes my jokes fall flat!' },
  teacher: { label: 'Teacher', emoji: '✏️', text: 'Throw a ball up. Earth pulls it back down!' },
  scientist: { label: 'Scientist', emoji: '🔬', text: 'Two masses attract by the inverse square law.' },
};
const VOICE_IDS: Voice[] = ['comic', 'teacher', 'scientist'];
const VOICE_TILES: TileItem[] = VOICE_IDS.map(v => ({ id: v, label: VOICES[v].label, emoji: VOICES[v].emoji }));
const S2: BrainScreen = ({ id, isChecked, done }) => {
  const [heard, setHeard] = useDraft<Voice[]>(id, []);
  const [asking, setAsking] = useDraft(`${id}#ask`, false);
  const [now, setNow] = useState<Voice | null>(null);
  const [pick, setPick] = useState<string | null>(isChecked ? 'teacher' : null);
  const m = useMisses(id, { clues: ['A small kid needs something to picture.', 'Who talked about a ball?'], worked: 'The teacher used a ball. Tap Teacher.' });
  if (!asking && !isChecked) return (
    <Stage step="listen">
      <ChatBox><Bubble from="me">What is gravity?</Bubble>{now && <Bubble from="chikoo">{VOICES[now].text}</Bubble>}</ChatBox>
      <Tiles name="Voices" items={VOICE_TILES} picked={now} done={heard} onPick={v => { tapSound(); setNow(v as Voice); if (!heard.includes(v as Voice)) setHeard([...heard, v as Voice]); }} />
      {heard.length === VOICE_IDS.length && <Main checked={isChecked} label="I heard all three" onPress={() => { tapSound(); setAsking(true); }} />}
    </Stage>
  );
  return (
    <Stage step="pick" ask={isChecked ? undefined : 'Who helps a small kid best?'}>
      <Hero>👧</Hero>
      <Tiles name="Voices" items={VOICE_TILES} right={isChecked ? 'teacher' : null} wrong={isChecked ? null : pick} onPick={v => { if (isChecked) return; setPick(v); if (v === 'teacher') { good(); done(); } else m.miss(); }} />
      {isChecked ? <Win>Every kid knows a ball. Easy to picture!</Win> : <Clue m={m} />}
    </Stage>
  );
};

/* 3. Brief or message. */
const ASKS = [{ emoji: '🌍', text: 'What is gravity?', bin: 'user' }, { emoji: '🧸', text: 'Always use easy examples', bin: 'app' }];
const ASK_BINS: TileItem[] = [{ id: 'user', label: 'You', emoji: '🙋', sub: 'ask today' }, { id: 'app', label: 'The app', emoji: '📋', sub: 'rules every time' }];
const S3: BrainScreen = props => (
  <OneByOne {...props} cards={ASKS} bins={ASK_BINS} win="The app’s rules are called a system prompt."
    help={{ clues: ['Is it a question, or a rule?', 'Questions come from you. Rules come from the app.'], worked: 'A question is you. An “always” rule is the app.' }} />
);

/* 4. Costume switch. */
const ROLE_TILES: TileItem[] = (['coach', 'teacher', 'buddy'] as Role[]).map(r => ({ id: r, emoji: ROLES[r].emoji, label: ROLES[r].label }));
const S4: BrainScreen = ({ id, isChecked, done }) => {
  const [style, setStyle] = useStyle();
  const [asked, setAsked] = useDraft(`${id}#asked`, false);
  const p = assemble(style);
  const roles = <Tiles name="Jobs" items={ROLE_TILES} picked={style.role} onPick={r => { tapSound(); setStyle({ role: r as Role }); }} />;
  if (asked && !isChecked) return (
    <Stage step="ask" ask="Switch my job. See what changes!">
      <TimesChat lines={showTimes(p, 8, 7, false).lines} />
      {roles}
      <Main checked={isChecked} label="Keep this job" onPress={() => { good(); done(); }} />
    </Stage>
  );
  return (
    <Stage step="job">
      <Costume role={style.role} line={style.role ? greetingParts(p).hello : 'Who should I be?'} />
      {roles}
      {isChecked ? <Win>A new job gives me new examples!</Win>
        : <Main checked={isChecked} label="Ask me 8 × 7" disabled={!style.role} onPress={() => { tapSound(); setAsked(true); }} />}
    </Stage>
  );
};

/* 5. Language, then tone. */
const LANGS: TileItem[] = [{ id: 'english', label: 'English', emoji: '👋', sub: 'Hello!' }, { id: 'hinglish', label: 'Hinglish', emoji: '🙏', sub: 'Namaste!' }];
const TONES: TileItem[] = [{ id: 'calm', label: 'Calm', emoji: '😌' }, { id: 'playful', label: 'Playful', emoji: '🎉' }];
const S5: BrainScreen = ({ id, isChecked, done }) => {
  const [style, setStyle] = useStyle();
  const [mood, setMood] = useDraft(`${id}#mood`, false);
  const p = assemble(style);
  const second = mood || isChecked;
  return (
    <Stage step={second ? 'mood' : 'language'} ask={mood && !isChecked ? 'Now pick my mood.' : undefined}>
      <ChatBox><Bubble from="me">What is gravity?</Bubble><Bubble from="chikoo">{gravityReply(p)}{second && style.tone && ` ${greetingParts(p).mood}`}</Bubble></ChatBox>
      {second
        ? <Tiles name="Mood" items={TONES} picked={style.tone} onPick={t => { tapSound(); setStyle({ tone: t as Tone }); }} />
        : <Tiles name="Language" items={LANGS} picked={style.language} onPick={l => { tapSound(); setStyle({ language: l as Lang }); }} />}
      {isChecked ? <Win>New words, but the same fact!</Win>
        : second ? <Main checked={isChecked} label="Use this style" disabled={!style.tone} onPress={() => { good(); done(); }} />
        : <Main checked={isChecked} label="Next" disabled={!style.language} onPress={() => { tapSound(); setMood(true); }} />}
    </Stage>
  );
};

/* 6. One clear rule, then test it. */
const RULE_TILES: TileItem[] = [{ id: 'hint', label: 'Clue first', emoji: '💡' }, { id: 'twoLines', label: 'Two short lines', emoji: '✌️' }];
const S6: BrainScreen = ({ isChecked, done }) => {
  const [style, setStyle] = useStyle();
  const [step, setStep] = useState<'pick' | 'ask' | 'reply'>(isChecked ? 'reply' : 'pick');
  const [show, setShow] = useState(isChecked);
  const p = assemble(style);
  const hint = p.rule === 'hint';
  const pass = () => { if (!isChecked) { good(); done(); } };
  if (step === 'pick') return (
    <Stage step="pick">
      <Hero>📏</Hero>
      <Tiles name="Rules" items={RULE_TILES} picked={style.rule} onPick={r => { tapSound(); setStyle({ rule: r as Rule }); setShow(false); setStep('ask'); }} />
    </Stage>
  );
  const met = step === 'reply' && (show || !hint);
  return (
    <Stage step="test" ask={isChecked ? undefined : hint ? 'My rule: clue first' : 'My rule: two short lines'}>
      <TimesChat lines={step === 'ask' ? null : showTimes(p, 8, 7, show).lines} />
      {step === 'ask' ? <Main checked={isChecked} label="Ask 8 × 7" onPress={() => { tapSound(); setStep('reply'); if (!hint) pass(); }} />
        : !met && <Main checked={isChecked} label="Show answer" onPress={() => { tapSound(); setShow(true); pass(); }} />}
      {met && isChecked && <><Win>{hint ? 'Clue first, answer after. I followed it!' : 'Just two lines. I followed it!'}</Win>
        <div className="text-center"><Btn tone="plain" onClick={() => { tapSound(); setStep('pick'); }}>Try another rule</Btn></div></>}
    </Stage>
  );
};

/* 7. Few-shot examples. */
const FIRST: Option[] = [{ id: 'answer', label: 'It is 42' }, { id: 'clue', label: 'Try six groups of seven' }];
const SECOND: Option[] = [{ id: 'clue', label: 'Try four groups of five' }, { id: 'answer', label: 'It is 20' }, { id: 'other', label: 'I like the number 20' }];
const S7: BrainScreen = ({ id, isChecked, done }) => {
  const [saved, setN] = useDraft(id, 0);
  const n = isChecked ? 2 : saved;
  usePassAgain(n > 1, isChecked, done);
  if (n === 0) return (
    <Stage step="a">
      <Hero size={150}><span className="text-[34px] font-extrabold text-violet-800 dark:text-violet-100">6 × 7</span></Hero>
      <Choice key="a" id={`${id}#a`} name="First example" options={FIRST} answer="clue" win="" onRight={() => setN(1)}
        help={{ clues: ['A hint keeps the answer secret.', 'Which one lets you work it out?'], worked: 'Tap “Try six groups of seven”.' }} />
    </Stage>
  );
  if (n === 1) return (
    <Stage step="b" ask="One more! Which hint matches?">
      <Hero size={130}><span className="text-[30px] font-extrabold text-violet-800 dark:text-violet-100">4 × 5</span></Hero>
      <Choice key="b" id={`${id}#b`} name="Second example" options={SECOND} answer="clue" win="" onRight={() => { setN(2); done(); }}
        help={{ clues: ['Copy the first one. It used groups.', 'Do not say the number 20.'], worked: 'Tap “Try four groups of five”.' }} />
    </Stage>
  );
  return (
    <Stage step="end">
      <ChatBox title="My examples">
        <Bubble from="me">6 × 7</Bubble><Bubble from="chikoo">Try six groups of seven</Bubble>
        <Bubble from="me">4 × 5</Bubble><Bubble from="chikoo">Try four groups of five</Bubble>
      </ChatBox>
      <Win>I copy examples. It’s called few-shot prompting!</Win>
    </Stage>
  );
};

/* 8. Two styles, one changed line. */
const LINES: TileItem[] = [{ id: 'language', label: 'Language', emoji: '💬' }, { id: 'role', label: 'Job', emoji: '🎒' }, { id: 'rule', label: 'Rule', emoji: '📏' }, { id: 'tone', label: 'Mood', emoji: '🎉' }];
const S8: BrainScreen = ({ id, isChecked, done }) => {
  const [style] = useStyle();
  const a = useMemo(() => assemble(style), [style]);
  const b = useMemo(() => rival(a), [a]);
  const [saved, setSwapped] = useDraft(`${id}#swapped`, false);
  const [wrong, setWrong] = useState<string | null>(null);
  const swapped = saved || isChecked;
  const m = useMisses(id, { clues: ['One reply talks about cricket. Who says that?', 'A coach talks about overs. What is a coach?'], worked: 'My job changed. Tap Job.' });
  const say = (p: typeof a) => showTimes(p, 8, 7, false).lines.map(l => <span key={l} className="block">{l}</span>);
  return (
    <Stage step={swapped ? 'spot' : 'one'} ask={saved && !isChecked ? 'What did I change?' : undefined}>
      <ChatBox title="What’s 8 × 7?">
        <Bubble from="chikoo">{say(a)}</Bubble>
        {swapped && <Bubble from="chikoo">{say(b)}</Bubble>}
      </ChatBox>
      {!swapped ? <Main checked={isChecked} label="🎲 Change one thing" onPress={() => { tapSound(); setSwapped(true); }} />
        : isChecked ? <Win>Only my job changed. Same maths!</Win>
        : <><Tiles name="What changed" items={LINES} wrong={wrong} onPick={x => { if (x === changedLines(a, b)[0]) { good(); setWrong(null); done(); } else { setWrong(x); m.miss(); } }} />{wrong && <Clue m={m} />}</>}
    </Stage>
  );
};

/* 9. Mixed message, in a sandbox brief. */
const MIXED: TileItem[] = [{ id: 'clue', label: 'Give a clue first', emoji: '💡' }, { id: 'reveal', label: 'Answer at once', emoji: '📢' }, { id: 'short', label: 'Use short words', emoji: '🔤' }];
const S9: BrainScreen = ({ id, isChecked, done }) => {
  const [cut, setCut] = useState<MixedRule | null>(isChecked ? 'reveal' : null);
  const m = useMisses(id, { clues: ['I still said 56! That rule was fine.', 'Which rule tells me not to wait?'], worked: 'Remove “Answer at once”. Tap it.' });
  const reply = (x: MixedRule | null) => mixedReply(ALL_RULES.filter(r => r !== x));
  const now = reply(cut);
  return (
    <Stage step={now.blurted ? 'mixed' : 'fixed'}>
      <TimesChat lines={[now.text]} />
      {now.blurted
        ? <><Tiles name="My rules" items={MIXED} wrong={cut} onPick={x => { setCut(x as MixedRule); if (reply(x as MixedRule).blurted) m.miss(); else { good(); done(); } }} /><Clue m={m} /></>
        : <Win>Fixed! Those two rules were fighting.</Win>}
    </Stage>
  );
};

/* 10. Review, test, save. */
const S10: BrainScreen = ({ id, isChecked, done }) => {
  const s = useBrain();
  const [style] = useStyle();
  const [tested, setTested] = useDraft(`${id}#tested`, false);
  const p = isChecked && s.persona ? s.persona : assemble(style);
  if (isChecked) return (
    <Stage step="saved">
      <Costume role={p.role} line="Personality saved!" />
      <Win>The app sends it with every message.</Win>
    </Stage>
  );
  if (tested) return (
    <Stage step="test">
      <TimesChat lines={showTimes(p, 8, 7, false).lines} />
      <Main checked={isChecked} label="Save my personality" onPress={() => { patchBrain({ persona: assemble(style) }); good(); done(); }} />
    </Stage>
  );
  return (
    <Stage step="card">
      <BriefCard p={p} />
      <Main checked={isChecked} label="Test it" onPress={() => { tapSound(); setTested(true); }} />
    </Stage>
  );
};

export const SCREENS: BrainScreens = { 1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7, 8: S8, 9: S9, 10: S10 };
