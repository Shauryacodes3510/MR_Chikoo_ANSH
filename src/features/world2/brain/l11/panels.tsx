import { useState, type FC, type ReactNode } from 'react';
import {
  award, beforeBuild, buildPreview, CAPS, CATEGORIES, change, commitSnapshot, diaryNoteFor, draftReply, evaluate, lookUp, makePass, openings, passes, placePass, questionFor, RAG_ORDER, ragStop, replayVisitors, runBuild, runVisit,
  sampleValue, splitSource, testPreview, trackOf, VISIT_ORDER,
  type BossConfig, type BossProject, type BossRole, type BossRule, type BossShape, type CategoryId, type Check, type FileId, type GateId, type OutputId, type RagPart, type SourceId, type Track, type Visit, type VisitId,
} from '../engine/boss';
import { REPLIES } from '../engine/api';
import { STARTER_DIARY } from '../engine/diary';
import type { ModelId } from '../engine/models';
import type { Lang } from '../engine/persona';
import { patchBrain, patchScreen, progressOf, useBrain, useDraft } from '../engine/store';
import { Btn, Bubble, ChatBox, Clue, good, Hero, ModelCards, oops, Sheet, Stage, tapSound, Tiles, useMisses, Win, type TileItem } from '../kit';
import { InOutTiles, PickOne } from '../l10/parts';
import { helpFor } from './help';
import { budgetText, LANGS, NEEDS, OUTPUTS, ROLES, RULES, SHAPES, SOURCES, tilesOf } from './needs';
import { PageOf, Quiet, Reply, RunBar, RunView, useBoss } from './parts';

/** One panel per category. The same panel is the lesson screen and the repair sheet. */
export interface PanelProps {
  /** Key for misses and drafts. */
  id: string;
  /** Draw the main button here instead of in the lesson footer. */
  inline: boolean;
  /** Opened to repair: starts at the choice that failed. */
  sheet?: boolean;
  onPass: () => void;
  /** Go to the setting that caused a failure. */
  onFix: (cat: CategoryId) => void;
}

/* ---------- choices one after another, then only the result ---------- */

const END = 99;
interface Ask {
  /** Left out on the first step: Chikoo's bubble already says it. */
  ask?: string;
  /** The picture of this step: an emoji with the need under it, or any art. */
  hero?: string; need?: string; art?: ReactNode;
  /** Ids of the engine checks this choice decides. */
  checks: string[];
  items?: TileItem[];
  /** A step with one button instead of tiles. */
  action?: string;
  picked: string | null;
  pick: (p: BossProject, id: string) => BossProject;
}
/** Help for one failed check, counted on its own. */
function useCheckHelp(id: string, p: BossProject, t: Track) {
  const s = useBrain();
  return {
    miss: (check: string) => { oops(); patchScreen(`${id}#${check}`, { misses: progressOf(`${id}#${check}`).misses + 1 }); },
    clue: (check: string) => {
      const count = s.screens[`${id}#${check}`]?.misses ?? 0;
      const h = helpFor(check, p, t);
      return <Clue m={{ count, text: count <= 1 ? h.clues[0] : count === 2 ? h.clues[1] : h.worked, miss: () => {} }} />;
    },
  };
}
function Steps({ cat, props, asks, show, win, fixAt }: {
  cat: CategoryId; props: PanelProps; asks: (p: BossProject) => Ask[];
  /** What the learner sees after the test. `bad` is the first failed check. */
  show: (p: BossProject, bad: Check | undefined) => ReactNode; win: string; fixAt?: (p: BossProject) => number | null;
}) {
  const { id, inline, sheet, onPass } = props;
  const [p, set] = useBoss();
  const t = trackOf(p)!;
  const list = asks(p);
  const key = (c: Check) => (cat === 'interface' && c.id === 'shape' ? 'shape-ui' : c.id);
  const firstBad = (x: BossProject) => evaluate(x, cat).find(c => !c.ok);
  const indexOf = (x: BossProject, c?: Check) => fixAt?.(x) ?? Math.max(0, list.findIndex(a => c && a.checks.includes(c.id)));
  const start = p.results[cat] ? END : sheet ? indexOf(p, firstBad(p)) : 0;
  const saved = useDraft<number>(`${id}#at`, start);
  const local = useState(start);
  const [at, setAt] = sheet ? local : saved;
  const [fixing, setFixing] = useState(!!sheet);
  const help = useCheckHelp(id, p, t);
  const test = (x: BossProject) => {
    set(award(x, cat)); setAt(END);
    const bad = firstBad(x);
    if (bad) help.miss(key(bad)); else { good(); onPass(); }
  };
  const pick = (i: number, v: string) => {
    const next = list[i].pick(p, v);
    const to = fixing ? asks(next).findIndex((a, j) => j !== i && a.picked === null) : i + 1;
    if (to < 0 || to >= list.length) { test(next); return; }
    tapSound(); set(next); setAt(to);
  };
  const a = list[at];
  if (a) return (
    <Stage step={at} ask={a.ask}>
      {a.art ?? (a.hero && <Hero size={108} caption={a.need}>{a.hero}</Hero>)}
      {a.items && <Tiles items={a.items} wrong={fixing ? a.picked : null} onPick={v => pick(at, v)} />}
      {a.action && <RunBar inline={inline} label={a.action} onPress={() => pick(at, '')} />}
    </Stage>
  );
  const bad = firstBad(p);
  return (
    <Stage step={`end-${bad?.id ?? 'ok'}`}>
      {show(p, bad)}
      {bad ? <>{help.clue(key(bad))}<RunBar inline={inline} label="🔧 Fix it" onPress={() => { tapSound(); setFixing(true); setAt(indexOf(p, bad)); }} /></> : <>
        <Win>{win}</Win>
        {!p.results[cat] ? <RunBar inline={inline} label="Test again" onPress={() => test(p)} />
          : <div className="text-center"><Quiet label="↺ Change my choices" onClick={() => { setFixing(false); setAt(0); }} /></div>}
      </>}
    </Stage>
  );
}
const Need = ({ rows }: { rows: [string, string][] }) => (
  <ul className="flex justify-center gap-3">
    {rows.map(([e, x]) => <li key={x} className="flex items-center gap-2 rounded-2xl bg-violet-50 px-3.5 py-3 text-[14.5px] font-extrabold text-violet-900 dark:bg-violet-950 dark:text-violet-100"><span aria-hidden className="text-2xl">{e}</span>{x}</li>)}
  </ul>
);
/** A sample reply that ignores settings made on other screens. */
const sample = (p: BossProject, over: Partial<BossConfig> = {}) => draftReply({ ...p, settings: { ...p.settings, cap: CAPS.full, shape: null }, ...over }, sampleValue(p), null);

/* ---------- 3 model ---------- */
const ModelPanel: FC<PanelProps> = props => {
  const [p, set] = useBoss();
  const t = trackOf(p)!;
  const help = useCheckHelp(props.id, p, t);
  const [tried, setTried] = useState<ModelId | null>(null);
  const ok = !!p.results.model;
  const bad = evaluate(p, 'model').find(c => !c.ok);
  const pick = (model: ModelId) => {
    if (ok) return;
    const next = award(change(p, { model }), 'model');
    set(next); setTried(model);
    if (next.results.model) { good(); props.onPass(); } else help.miss(evaluate(next, 'model').find(c => !c.ok)!.id);
  };
  return (
    <Stage step="model">
      <Hero size={108}>{t.emoji}</Hero>
      <Need rows={[NEEDS[t.id].job, ['💰', budgetText(t)]]} />
      <ModelCards right={ok ? p.model : null} wrong={ok ? null : tried} onPick={pick} />
      {ok ? <Win>A perfect match for your app!</Win> : tried && bad && help.clue(bad.id)}
    </Stage>
  );
};

/* ---------- 4 connection ---------- */
const ApiPanel: FC<PanelProps> = props => (
  <Steps cat="api" props={props} win="Connected! Nobody can see the pass." fixAt={p => (!p.key.made || p.key.exposed ? 0 : 1)}
    asks={p => [
      { hero: '🎫', need: 'A pass opens the brain', checks: [], action: 'Make a demo pass', picked: p.key.made && !p.key.exposed ? 'made' : null, pick: makePass },
      { ask: 'Where should the pass live?', hero: '🎫', checks: ['reply', 'hidden'], picked: p.key.place, pick: (x, v) => placePass(x, v as 'page' | 'backend' | 'repo'),
        items: [{ id: 'page', emoji: '🌍', label: 'Web page' }, { id: 'backend', emoji: '🔒', label: 'Server' }, { id: 'repo', emoji: '📁', label: 'GitHub file' }] },
    ]}
    show={(_, bad) => (bad ? <Hero size={150} caption={bad.id === 'hidden' ? 'Everyone can see your pass!' : 'No answer yet'}>{bad.id === 'hidden' ? '👀' : '🔌'}</Hero>
      : <ChatBox title="Test message"><Bubble from="me">Explain gravity</Bubble><Bubble from="chikoo">{REPLIES.gravity.split('. ')[0]}.</Bubble></ChatBox>)} />
);

/* ---------- 5 interface ---------- */
const InterfacePanel: FC<PanelProps> = props => (
  <Steps cat="interface" props={props} win="One tap, one good reply!"
    asks={p => [
      { hero: '📤', checks: ['one'], picked: p.ui.input, pick: (x, v) => change(x, { ui: { ...x.ui, input: v as 'box' | 'title' } }), items: [{ id: 'title', emoji: '🏷️', label: 'Page title' }, { id: 'box', emoji: '⌨️', label: 'Question box' }] },
      { ask: 'How should the reply look?', hero: trackOf(p)!.emoji, need: NEEDS[p.track!].output, checks: ['shape'], picked: p.ui.output, pick: (x, v) => change(x, { ui: { ...x.ui, output: v as OutputId } }), items: tilesOf(OUTPUTS) },
      { ask: 'Someone taps Send with no words. Then?', hero: '💬', checks: ['empty'], picked: p.ui.blockEmpty ? 'stop' : 'send', pick: (x, v) => change(x, { ui: { ...x.ui, blockEmpty: v === 'stop' } }), items: [{ id: 'send', emoji: '💸', label: 'Send it anyway' }, { id: 'stop', emoji: '✋', label: 'Stop it' }] },
    ]}
    show={(p, bad) => {
      const t = trackOf(p)!;
      const draft = draftReply({ ...p, settings: { wording: t.wording, cap: CAPS.full, shape: p.ui.output === 'quizCard' ? 'json' : null }, persona: { ...p.persona, rule: t.rule } }, sampleValue(p), null);
      return (
        <ChatBox title={t.name}>
          <Bubble from="me">{bad?.id === 'one' ? 'My Website' : bad?.id === 'empty' ? '(nothing)' : questionFor(p, 'normal')}</Bubble>
          {bad?.id === 'one' ? <Bubble from="chikoo">Huh? That is not a question.</Bubble> : bad?.id === 'empty' ? <Bubble from="chikoo">Hmm… 💸</Bubble> : draft && <Reply key={p.ui.output} draft={draft} output={p.ui.output} />}
        </ChatBox>
      );
    }} />
);

/* ---------- 6 personality (the tone comes along from lesson 5) ---------- */
const PersonalityPanel: FC<PanelProps> = props => (
  <Steps cat="personality" props={props} win="It knows its job!"
    asks={p => [
      { hero: trackOf(p)!.emoji, need: NEEDS[p.track!].role, checks: ['role'], picked: p.persona.role, pick: (x, v) => change(x, { persona: { ...x.persona, role: v as BossRole } }), items: tilesOf(ROLES) },
      { ask: 'Now give it one rule.', hero: p.persona.role ? ROLES[p.persona.role].emoji : '📏', need: NEEDS[p.track!].rule, checks: ['rule'], picked: p.persona.rule, pick: (x, v) => change(x, { persona: { ...x.persona, rule: v as BossRule } }), items: tilesOf(RULES) },
    ]}
    show={(p, bad) => {
      const draft = sample(p);
      if (bad?.id === 'role') return <Hero size={150} caption={p.persona.role ? ROLES[p.persona.role].label : 'No role yet'}>{p.persona.role ? ROLES[p.persona.role].emoji : '🎭'}</Hero>;
      return <ChatBox title={p.persona.role ? `${ROLES[p.persona.role].emoji} ${ROLES[p.persona.role].label}` : 'My app'}><Bubble from="me">{questionFor(p, 'normal')}</Bubble>{draft && <Reply key={p.persona.rule} draft={draft} output="bubble" />}</ChatBox>;
    }} />
);

/* ---------- 7 settings ---------- */
const SettingsPanel: FC<PanelProps> = props => (
  <Steps cat="settings" props={props} win="A full reply, in the right form!"
    asks={p => [
      { hero: '🗣️', need: NEEDS[p.track!].wording, checks: ['wording'], picked: p.settings.wording, pick: (x, v) => change(x, { settings: { ...x.settings, wording: v as 'steady' | 'varied' } }), items: [{ id: 'varied', emoji: '🎲', label: 'Varied', sub: 'New words' }, { id: 'steady', emoji: '🎯', label: 'Steady', sub: 'Same words' }] },
      { ask: 'What form should the reply have?', hero: trackOf(p)!.emoji, need: NEEDS[p.track!].shape, checks: ['shape'], picked: p.settings.shape, pick: (x, v) => change(x, { settings: { ...x.settings, shape: v as BossShape } }), items: tilesOf(SHAPES) },
      { ask: 'How long may a reply be?', hero: '✂️', checks: ['cap'], picked: p.settings.cap === null ? null : String(p.settings.cap), pick: (x, v) => change(x, { settings: { ...x.settings, cap: Number(v) } }), items: [{ id: String(CAPS.short), emoji: '🐭', label: 'Short', sub: `${CAPS.short} pieces` }, { id: String(CAPS.full), emoji: '🐘', label: 'Long', sub: `${CAPS.full} pieces` }] },
    ]}
    show={(p, bad) => {
      const draft = p.settings.cap === null ? null : draftReply(p, sampleValue(p), null);
      if (bad?.id === 'wording' && p.settings.wording) return <ChatBox title="Two tries">{openings(p.settings.wording).map((x, i) => <Bubble key={i} from="chikoo">{x}</Bubble>)}</ChatBox>;
      return <ChatBox title={trackOf(p)!.name}><Bubble from="me">{questionFor(p, 'normal')}</Bubble>{draft && <Reply key={JSON.stringify(p.settings)} draft={draft} output={p.settings.shape === 'json' && draft.complete ? 'quizCard' : 'bubble'} />}</ChatBox>;
    }} />
);

/* ---------- 8 memory ---------- */
const MemoryPanel: FC<PanelProps> = props => (
  <Steps cat="memory" props={props} win="New chat, same language!"
    asks={p => {
      const lang = p.memory.saved ? LANGS[p.memory.saved].label : 'English';
      return [
        { hero: '🎒', checks: ['saved'], picked: p.memory.saved, pick: (x, v) => change(x, { memory: { saved: v as Lang, newChat: false, load: null } }), items: tilesOf(LANGS) },
        { art: <ChatBox title="Old chat"><Bubble from="me">Please use {lang}.</Bubble><Bubble from="chikoo">OK, saved! 💾</Bubble></ChatBox>, checks: ['new'], action: 'Start a new chat', picked: p.memory.newChat ? 'yes' : null, pick: x => change(x, { memory: { ...x.memory, newChat: true } }) },
        { ask: 'New chat! What should it carry over?', hero: '🎒', checks: ['used'], picked: p.memory.load, pick: (x, v) => change(x, { memory: { ...x.memory, load: v as 'nothing' | 'oldChat' | 'preference' } }), items: [{ id: 'nothing', emoji: '🚫', label: 'Nothing' }, { id: 'oldChat', emoji: '📚', label: 'Whole old chat' }, { id: 'preference', emoji: '💾', label: 'My language' }] },
      ];
    }}
    show={p => { const draft = sample(p); return <ChatBox title="New chat"><Bubble from="me">{questionFor(p, 'normal')}</Bubble>{draft && <Reply key={JSON.stringify(p.memory)} draft={draft} output="bubble" />}</ChatBox>; }} />
);

/* ---------- 9 knowledge ---------- */
const KnowledgePanel: FC<PanelProps> = props => {
  const [p, set] = useBoss();
  if (p.track === 'diary' && !diaryNoteFor(p)) return (
    <Stage step="diary">
      <Hero size={150} caption="Your diary has no place in it.">📔</Hero>
      <RunBar inline={props.inline} label="Use starter notes" onPress={() => { tapSound(); set(change(p, { diary: STARTER_DIARY.map(n => ({ ...n })) })); }} />
    </Stage>
  );
  return (
    <Steps cat="knowledge" props={props} win="The whole fact, with its page!"
      asks={x => [
        { hero: trackOf(x)!.emoji, need: NEEDS[x.track!].source, checks: ['source'], picked: x.knowledge.source, pick: (y, v) => change(y, { knowledge: { ...y.knowledge, source: v as SourceId } }), items: tilesOf(SOURCES) },
        { ask: 'Cut it into notes. Where?', hero: '✂️', checks: ['chunk'], picked: x.knowledge.split, pick: (y, v) => change(y, { knowledge: { ...y.knowledge, split: v as 'words' | 'topic' | 'glued' } }), items: [{ id: 'words', emoji: '🍚', label: 'Every 4 words' }, { id: 'topic', emoji: '📄', label: 'Each topic' }, { id: 'glued', emoji: '🧶', label: 'All in one' }] },
        { ask: 'Keep the page number on each note?', hero: '🏷️', checks: ['label'], picked: x.knowledge.labels ? 'keep' : 'drop', pick: (y, v) => change(y, { knowledge: { ...y.knowledge, labels: v === 'keep' } }), items: [{ id: 'drop', emoji: '🗑️', label: 'Drop it' }, { id: 'keep', emoji: '🏷️', label: 'Keep it' }] },
      ]}
      show={x => {
        const piece = lookUp(x, 'normal').piece ?? splitSource(x)[0];
        return (
          <div className="mx-auto w-full max-w-[280px] rounded-2xl border border-amber-200 bg-[#fffdf5] p-5 text-slate-800 shadow-sm">
            <p className="text-[16px] font-bold leading-relaxed">{piece?.text ?? 'No notes yet'}</p>
            <p className="mt-3 text-[14px] font-extrabold text-slate-500">🏷️ {piece?.label ?? 'No page'}</p>
          </div>
        );
      }} />
  );
};

/* ---------- 10 RAG ---------- */
const RAG_TILES: Record<RagPart, TileItem> = {
  answer: { id: 'answer', emoji: '✍️', label: 'Write the answer' }, search: { id: 'search', emoji: '🔎', label: 'Find a note' },
  source: { id: 'source', emoji: '📎', label: 'Show the source' }, pack: { id: 'pack', emoji: '📦', label: 'Add it to the question' },
};
const RAG_POOL: RagPart[] = ['answer', 'search', 'source', 'pack'];
/** Judged on its own: a fault on another screen must not hide this one. */
const alone = (p: BossProject): BossProject => ({ ...p, model: p.model ?? 'smart', key: { made: 1, place: 'backend', exposed: false }, ui: p.ui.input === 'box' && p.ui.output ? p.ui : { input: 'box', output: 'bubble', blockEmpty: true } });
type RagStep = 'order' | 'missing' | 'unknown' | 'fact' | 'page';
const RagPanel: FC<PanelProps> = props => {
  const { id, inline, sheet, onPass, onFix } = props;
  const [p, set] = useBoss();
  const { rag } = p;
  const start: RagStep = p.results.rag ? 'page' : 'order';
  const saved = useDraft<RagStep>(`${id}#at`, start);
  const local = useState<RagStep>(start);
  const [at, setAt] = sheet ? local : saved;
  const help = useCheckHelp(id, p, trackOf(p)!);
  const app = alone(p);
  const fact = runBuild(app);
  const go = (label: string, onPress: () => void) => <RunBar inline={inline} label={label} onPress={() => { tapSound(); onPress(); }} />;
  if (at === 'order') {
    const full = rag.links.length === RAG_ORDER.length;
    const stuck = full && ragStop(rag.links) !== null;
    const tap = (x: RagPart) => {
      const links = stuck ? [x] : rag.links.includes(x) ? rag.links.filter(y => y !== x) : [...rag.links, x];
      tapSound(); set(change(p, { rag: { ...rag, links } }));
      if (links.length < RAG_ORDER.length) return;
      if (ragStop(links) !== null) help.miss('route'); else { good(); setAt('missing'); }
    };
    return (
      <Stage step="order">
        <ol aria-label="Your order" className="flex items-center justify-center gap-2">
          {RAG_ORDER.map((_, i) => <li key={i} className={`flex h-[58px] w-[58px] items-center justify-center rounded-2xl text-[26px] ${rag.links[i] ? 'bg-violet-100 dark:bg-violet-900' : 'border-2 border-dashed border-slate-300 text-[17px] font-extrabold text-slate-400 dark:border-slate-600'}`}>{rag.links[i] ? <><span aria-hidden>{RAG_TILES[rag.links[i]].emoji}</span><span className="sr-only">{RAG_TILES[rag.links[i]].label}</span></> : i + 1}</li>)}
        </ol>
        <Tiles name="Steps" items={RAG_POOL.map(x => RAG_TILES[x])} done={stuck ? [] : rag.links} onPick={x => tap(x as RagPart)} />
        {full && !stuck ? go('Next', () => setAt('missing')) : stuck && help.clue('route')}
      </Stage>
    );
  }
  if (at === 'missing') return (
    <Stage step="missing" ask="Not in the notes! What should it say?">
      <ChatBox title={trackOf(p)!.name}><Bubble from="me">{questionFor(p, 'missing')}</Bubble></ChatBox>
      <Tiles items={[{ id: 'guess', emoji: '🎲', label: 'Guess' }, { id: 'honest', emoji: '🤷', label: 'Say “I don’t know”' }]}
        onPick={x => { const missing = x as 'guess' | 'honest'; set(change(p, { rag: { ...rag, missing } })); setAt('unknown'); if (missing === 'guess') help.miss('unknown'); else good(); }} />
    </Stage>
  );
  if (at === 'unknown') {
    const honest = rag.missing === 'honest';
    return (
      <Stage step={`unknown-${rag.missing}`}>
        <RunView p={app} run={runBuild(app, { kind: 'missing' })} />
        {honest ? <><Win>Honest! No made-up answers.</Win>{go('Ask a real question', () => setAt('fact'))}</> : <>{help.clue('unknown')}{go('🔧 Fix it', () => setAt('missing'))}</>}
      </Stage>
    );
  }
  // A shelf or a route that changed since then sends the learner back.
  if (!passes(p, 'rag')) {
    const own = ragStop(rag.links) !== null || rag.missing !== 'honest';
    return (
      <Stage step="broken">
        <Hero size={150} caption={own ? 'The route is not ready.' : 'It can’t find the fact.'}>{own ? '🧭' : '📚'}</Hero>
        {go('🔧 Fix it', () => { if (own) setAt(rag.missing === 'guess' ? 'missing' : 'order'); else onFix('knowledge'); })}
      </Stage>
    );
  }
  if (at === 'fact') return (
    <Stage step="fact" ask="Is it true? Tap the source!">
      <RunView p={app} run={fact} onOpen={() => { set(award(p, 'rag')); setAt('page'); good(); onPass(); }} />
    </Stage>
  );
  return (
    <Stage step="page">
      {fact.citation && <PageOf p={p} c={fact.citation} />}
      <Win>There it is. Your app has proof!</Win>
      {!p.results.rag ? <RunBar inline={inline} label="Test again" onPress={() => { set(award(p, 'rag')); good(); onPass(); }} /> : <div className="text-center"><Quiet label="↺ Change my choices" onClick={() => { set(change(p, { rag: { links: [], missing: null } })); setAt('order'); }} /></div>}
    </Stage>
  );
};

/* ---------- 11 visitors and protection ---------- */
type Lock = 'oneCall' | 'rate' | 'guard' | 'errors';
const LOCKS: Record<Lock, { says: string; emoji: string; answer: string; items: TileItem[]; patch: (v: string) => Partial<BossConfig['protection']> }> = {
  guard: { says: 'A private diary opened!', emoji: '📔', answer: 'checkOwner', patch: v => ({ guard: v as 'checkOwner' }), items: [{ id: 'hideButton', emoji: '🙈', label: 'Hide the button' }, { id: 'checkOwner', emoji: '👤', label: 'Check the owner' }, { id: 'politeWords', emoji: '🙏', label: 'Ask nicely' }] },
  errors: { says: 'The visitor is stuck.', emoji: '😕', answer: 'helpful', patch: v => ({ errors: v as 'helpful' }), items: [{ id: 'technical', emoji: '🔢', label: 'Show a code' }, { id: 'blank', emoji: '⬜', label: 'Empty screen' }, { id: 'helpful', emoji: '💬', label: 'Say what to do' }] },
  oneCall: { says: 'One tap, three replies!', emoji: '💸', answer: 'on', patch: v => ({ oneCall: v === 'on' }), items: [{ id: 'colour', emoji: '🎨', label: 'New colour' }, { id: 'on', emoji: '⏳', label: 'One send per tap' }, { id: 'off', emoji: '😴', label: 'Do nothing' }] },
  rate: { says: 'Nobody stopped fast questions!', emoji: '⚡', answer: 'on', patch: v => ({ rateLimit: v === 'on' }), items: [{ id: 'off', emoji: '🙏', label: 'Ask nicely' }, { id: 'colour', emoji: '🎨', label: 'New colour' }, { id: 'on', emoji: '🚦', label: 'Speed limit' }] },
};
const lockOf = (setting: string): Lock => (setting === 'Private records' ? 'guard' : setting === 'Error message' ? 'errors' : 'oneCall');
const VISIT_WIN: Record<VisitId, string> = { mira: 'A full answer, with proof!', kabir: 'Honest! It did not guess.', tara: 'The private diary stayed closed.', dropped: 'Offline, but still helpful.', rejected: 'Pass failed, but still helpful.' };
const VISIT_NAME: Record<VisitId, string> = { mira: '👧 Mira', kabir: '👦 Kabir', tara: '🧒 Tara', dropped: '📡 No internet', rejected: '🔑 Pass rejected' };
const plain = (s: string) => s.replace(/^“|”$/g, '');
const replyOf = (v: Visit) => (!v.ok ? (v.run?.stop && v.fix.cat !== 'protection' ? `⛔ Not ready yet. I need: ${CATEGORIES.find(c => c.id === v.fix.cat)!.name}.` : plain(v.saw)) : v.id === 'mira' ? <>{v.run?.draft?.first}{v.citation && <span className="mt-1 block text-[12.5px]">📎 {v.citation.label}</span>}</> : plain(v.saw));

const ProtectionPanel: FC<PanelProps> = props => {
  const { id, inline, onPass, onFix } = props;
  const [p, set] = useBoss();
  const done = VISIT_ORDER.every(v => v in p.visits);
  const [i, setI] = useDraft<number>(`${id}#visitor`, p.results.protection ? END : 0);
  const [round, setRound] = useDraft<number>(`${id}#round`, 0);
  const [found, setFound] = useDraft<boolean>(`${id}#found`, inline);
  const [lock, setLock] = useState<Lock | null>(null);
  const log = useMisses(`${id}#log`, { clues: ['That visitor got a reply.', 'Whose diary was not read?'], worked: 'Tara asked for another diary. Tap Tara.' });
  const [wrong, setWrong] = useState<string | null>(null);

  if (lock) {
    const L = LOCKS[lock];
    return (
      <Stage step={`lock-${lock}`} ask="What fixes this?">
        <Hero size={108} caption={L.says}>{L.emoji}</Hero>
        <PickOne id={`${id}#${lock}`} items={L.items} answer={L.answer} help={helpFor(lock, p, trackOf(p)!)} onRight={() => { set(change(p, { protection: { ...p.protection, ...L.patch(L.answer) } })); setLock(null); }} />
      </Stage>
    );
  }
  const visits = done ? VISIT_ORDER.map(v => runVisit(p, v)) : [];
  const burst = done && evaluate(p, 'protection').find(c => c.id === 'burst' && !c.ok);
  const replay = () => {
    const next = replayVisitors(p);
    const bad = VISIT_ORDER.findIndex(v => !next.visits[v]);
    set(next); setRound(round + 1);
    // The first time everyone is shown. After a repair only what still fails.
    setI(round === 0 && !inline ? 0 : bad < 0 ? END : bad);
    if (next.results.protection) { good(); if (inline) onPass(); } else tapSound();
  };
  if (!done) return (
    <Stage step={`start-${round}`}>
      <Hero size={160} caption={round ? 'Call the visitors back!' : 'Mira, Kabir and Tara are here'}><span className="flex text-[44px]">👧👦🧒</span></Hero>
      <RunBar inline={inline} label={round ? '↺ Replay visitors' : 'Let them in'} onPress={replay} />
    </Stage>
  );
  const v = visits[i];
  if (v) return (
    <Stage step={v.id}>
      <ChatBox title={VISIT_NAME[v.id]}><Bubble from="me">{v.asks}</Bubble><Bubble from="chikoo">{replyOf(v)}</Bubble></ChatBox>
      {v.ok ? <><Win>{VISIT_WIN[v.id]}</Win><RunBar inline={inline} label="Next" onPress={() => { tapSound(); setI(i + 1); }} /></>
        : <RunBar inline={inline} label="🔧 Fix it" onPress={() => { tapSound(); if (v.fix.cat === 'protection') setLock(lockOf(v.fix.setting)); else onFix(v.fix.cat); }} />}
    </Stage>
  );
  const bad = visits.find(x => !x.ok);
  if (bad || burst) return (
    <Stage step="burst">
      <Hero size={150} caption={bad ? `${bad.who}: not yet` : LOCKS.rate.says}>{bad ? bad.emoji : LOCKS.rate.emoji}</Hero>
      <RunBar inline={inline} label="🔧 Fix it" onPress={() => { tapSound(); if (bad) setI(visits.indexOf(bad)); else setLock('rate'); }} />
    </Stage>
  );
  if (!found) return (
    <Stage step="log" ask="Who was stopped? Check the log.">
      <Tiles name="Request log" wrong={wrong} onPick={x => { if (x === 'tara') { good(); setFound(true); onPass(); } else { setWrong(x); log.miss(); } }}
        items={visits.slice(0, 3).map(x => ({ id: x.id, emoji: x.emoji, label: x.who, sub: x.id === 'mira' ? 'Answer sent' : x.id === 'kabir' ? 'Fact missing' : 'Record not read' }))} />
      <Clue m={log} />
    </Stage>
  );
  return (
    <Stage step="safe">
      <Hero size={160}>🛡️</Hero>
      <Win>Every visitor is safe and happy!</Win>
      <div className="text-center"><Quiet label="↺ Replay visitors" onClick={() => { setRound(0); setI(0); }} /></div>
    </Stage>
  );
};

/* ---------- 12 practice deployment ---------- */
const FILES: (TileItem & { id: FileId })[] = [
  { id: 'app', emoji: '📱', label: 'App screens' }, { id: 'env', emoji: '🔑', label: 'Secret pass' }, { id: 'server', emoji: '⚙️', label: 'Server code' }, { id: 'notes', emoji: '📚', label: 'Notes' },
];
export const GATE_SAYS: Record<GateId, [string, string]> = {
  normal: ['💬', 'Mira needs a full answer'], citation: ['📎', 'The source must open'], honest: ['🤷', 'No made-up answers'], owner: ['📔', 'Diaries must stay private'],
  error: ['📡', 'Errors must help'], key: ['🎫', 'The pass must stay hidden'], preview: ['🚀', 'Test the preview'],
};
const DeployPanel: FC<PanelProps> = ({ id, inline, onPass, onFix }) => {
  const [p, set] = useBoss();
  const t = trackOf(p)!;
  const help = useCheckHelp(id, p, t);
  const [fault, setFault] = useState<string | null>(null);
  const { deploy } = p;
  const waiting = beforeBuild(p).find(g => g.fix !== 'deploy');
  if (waiting) return (
    <Stage step={waiting.id}>
      <Hero size={150} caption={GATE_SAYS[waiting.id][1]}>{GATE_SAYS[waiting.id][0]}</Hero>
      <RunBar inline={inline} label="🔧 Fix this first" onPress={() => { tapSound(); onFix(waiting.fix); }} />
    </Stage>
  );
  if (!deploy.committed) {
    const save = () => {
      const r = commitSnapshot(p);
      if (r.error) { const f = deploy.files.includes('env') ? 'files-secret' : 'files-missing'; setFault(f); help.miss(f); return; }
      good(); setFault(null); set(r.p);
    };
    return (
      <Stage step="files" ask="Which files go to GitHub?">
        <InOutTiles adding name="Files" items={FILES} on={deploy.files} onToggle={x => { tapSound(); setFault(null); const f = x as FileId; set(change(p, { deploy: { ...deploy, files: deploy.files.includes(f) ? deploy.files.filter(y => y !== f) : [...deploy.files, f] } })); }} />
        {fault && help.clue(fault)}
        <RunBar inline={inline} label="Save to GitHub" disabled={!deploy.files.length} onPress={save} />
      </Stage>
    );
  }
  if (!deploy.built) return (
    <Stage step="secret" ask="Saved! Where does the server keep its pass?">
      <Hero size={108}>🎫</Hero>
      <PickOne id={`${id}#server`} answer="server" help={helpFor('server', p, t)} items={[{ id: 'public', emoji: '🌍', label: 'Public setting' }, { id: 'server', emoji: '🔒', label: 'Private setting' }]}
        onRight={() => set(buildPreview(change(p, { deploy: { ...deploy, secret: 'server' } })).p)} />
    </Stage>
  );
  if (!deploy.tested) return (
    <Stage step="built">
      <Hero size={160} caption="Your app is built!">📦</Hero>
      <RunBar inline={inline} label="Test the preview" onPress={() => { const r = testPreview(p); if (r.error) { oops(); return; } set(r.p); good(); onPass(); }} />
    </Stage>
  );
  return (
    <Stage step="tested">
      <RunView p={p} run={runBuild(p)} />
      <Win>It works! Practice only, not online.</Win>
      {!p.results.deploy && <RunBar inline={inline} label="Test again" onPress={() => { set(testPreview(p).p); good(); onPass(); }} />}
    </Stage>
  );
};

export const PANELS: Record<CategoryId, FC<PanelProps>> = {
  model: ModelPanel, api: ApiPanel, interface: InterfacePanel, personality: PersonalityPanel, settings: SettingsPanel,
  memory: MemoryPanel, knowledge: KnowledgePanel, rag: RagPanel, protection: ProtectionPanel, deploy: DeployPanel,
};

/** Repairs one setting without leaving the screen. */
export function RepairSheet({ id, cat, onCat }: { id: string; cat: CategoryId | null; onCat: (c: CategoryId | null) => void }) {
  const c = CATEGORIES.find(x => x.id === cat);
  const Panel = cat ? PANELS[cat] : null;
  const [passed, setPassed] = useState<CategoryId | null>(null);
  return (
    <Sheet open={!!cat} title={c ? `🔧 ${c.name}` : ''} onClose={() => { setPassed(null); onCat(null); }}>
      {Panel && cat && <><Panel key={cat} id={`${id}#${cat}`} inline sheet onPass={() => setPassed(cat)} onFix={x => { setPassed(null); onCat(x); }} />
        {passed === cat && <div className="mt-4"><Btn full onClick={() => { setPassed(null); onCat(null); }}>Done</Btn></div>}</>}
    </Sheet>
  );
}
export const claim = (p: BossProject, badge: boolean) => patchBrain({ boss: p, badge });
