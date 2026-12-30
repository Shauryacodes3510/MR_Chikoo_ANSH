import { useState } from 'react';
import { Bubble, ChatBox, Chikoo, Clue, good, Hero, Match, SourcePage, Stage, Story, tapSound, Tiles, useMisses, Win, type Help, type Pair, type TileItem } from '../kit';
import { useBrain, useDraft } from '../engine/store';
import { ALL_CHUNKS, answerFromNotes, CHUNKS, DOCS, type ChunkId, type DocId } from '../engine/library';
import type { BrainScreenProps, BrainScreens } from '../types';
import { PickTile, useStep, withReplay } from '../l07/parts';
import { inOrder, runSearch } from '../l08/shelf';
import { DOC_TILES, Piece, Results, SearchBar, TOPIC } from '../l08/ui';
import { BROKEN, BUS_ASK, COLOUR_ASK, EXAM_ASK, fits, isPacked, query, repairProblems, repairText, RULE, type Part, type Repair } from './rag';
import { DiaryLab } from './DiaryLab';

/** The shelf from 2.8, with any practice paper this screen needs put back. */
const useShelf = (needs: ChunkId[]): ChunkId[] => { const c = useBrain().chunks; return c.length ? inOrder([...c, ...needs]) : ALL_CHUNKS; };
const DEPARTS = CHUNKS.T.line.departure!;
const EXAM_LINE = CHUNKS.E.line.examDate!;

/* ---------- S1: does the page agree? ---------- */

const VERDICT: TileItem[] = [{ id: 'same', emoji: '👍', label: 'It matches' }, { id: 'wrong', emoji: '🚩', label: 'It is wrong' }];
const VERDICT_HELP: Help = { clues: ['Read the date on the page again.', 'I said 18. What does the page say?'], worked: 'The page says 15 March. Tap It is wrong.' };

function S1({ id, isChecked, done }: BrainScreenProps) {
  const [ok, setOk] = useState(false);
  return (
    <Story id={id} beats={[
      { art: <Hero size={180}>📝</Hero>, text: 'You ask when the science exam is.' },
      { art: <Chikoo pose="press" size={200} />, text: '“18 March!” He sounds very sure.' },
      { art: <Hero size={180}>📌</Hero>, text: 'But you pinned the timetable.' },
    ]}>
      <Stage step="check">
        <SourcePage doc="timetable" highlight={ok || isChecked ? EXAM_LINE : null} />
        <PickTile id={id} name="Am I right?" items={VERDICT} answer="wrong" help={VERDICT_HELP} solved={isChecked} onRight={() => { setOk(true); done(); }} win="Good catch! It is 15 March." />
      </Stage>
    </Story>
  );
}

/* ---------- S2: open the book first ---------- */

const FIRST: TileItem[] = [{ id: 'guess', emoji: '🎲', label: 'Guess a date' }, { id: 'open', emoji: '📖', label: 'Open the timetable' }];
const FIRST_HELP: Help = { clues: ['Can a guess be proved?', 'Look before you answer.'], worked: 'Tap Open the timetable.' };
const DATES: TileItem[] = [{ id: '18', emoji: '📅', label: '18 March' }, { id: '15', emoji: '📅', label: '15 March' }];
const DATE_HELP: Help = { clues: ['Read the line on the page.', 'Which number is before March?'], worked: 'The page says 15 March. Tap it.' };

function S2(p: BrainScreenProps) {
  const [step, setStep] = useStep<'closed' | 'open'>(p, 'closed', 'open');
  if (step === 'closed') return (
    <Stage step="closed">
      <Hero caption="When is the science exam?">📕</Hero>
      <PickTile id={`${p.id}#first`} name="First step" items={FIRST} answer="open" help={FIRST_HELP} onRight={() => setStep('open')} />
    </Stage>
  );
  return (
    <Stage step="open" ask={p.isChecked ? undefined : 'Now, when is the exam?'}>
      <SourcePage doc="timetable" />
      <PickTile id={p.id} name="Dates" items={DATES} answer="15" help={DATE_HELP} solved={p.isChecked} onRight={p.done} win="Now you have proof!" />
    </Stage>
  );
}

/* ---------- S3: Retrieve, Augment, Generate ---------- */

const RAG: Pair[] = [{ left: 'Retrieve', right: 'Find a note', emoji: '🔎' }, { left: 'Augment', right: 'Add it to the question', emoji: '➕' }, { left: 'Generate', right: 'Write the answer', emoji: '✍️' }];
const RAG_HELP: Help = { clues: ['A dog that retrieves a ball goes to get it.', 'Augment means add. Generate means make.'], worked: 'Retrieve: find. Augment: add. Generate: write.' };
const S3 = ({ id, done }: BrainScreenProps) => (
  <Match id={id} pairs={RAG} onRight={done} leftName="Steps" rightName="What happens" help={RAG_HELP} win="Find, add, write. That is RAG!" />
);

/* ---------- S4: the question guides the search ---------- */

const LIB: TileItem[] = [{ id: EXAM_ASK, emoji: '📝', label: 'When is the test?' }, { id: BUS_ASK, emoji: '🚌', label: 'When does it leave?' }, { id: 'What should I bring for lunch?', emoji: '🍱', label: 'What do I bring?' }];
const LIB_HELP: Help = { clues: ['We want to know about the bus.', 'Look for the bus picture.'], worked: 'Tap the bus question.' };

function S4(p: BrainScreenProps) {
  const shelf = useShelf(['T']);
  const [step, setStep] = useStep<'ask' | 'end'>(p, 'ask', 'end');
  if (step === 'ask') return (
    <Stage step="ask">
      <Hero>📚</Hero>
      <PickTile id={p.id} name="Questions" items={LIB} answer={BUS_ASK} help={LIB_HELP} onRight={() => { setStep('end'); p.done(); }} />
    </Stage>
  );
  return (
    <Stage step="end">
      <SearchBar>{BUS_ASK}</SearchBar>
      <Results hits={runSearch(BUS_ASK, 'meaning', shelf)!.hits} />
      <Win>Your question put bus times on top.</Win>
    </Stage>
  );
}

/* ---------- S5: pick the useful note ---------- */

const NOTES: ChunkId[] = ['L', 'T', 'E'];
const NOTE_HELP: Help = { clues: ['We want the time the bus leaves.', '“Departs” means leaves.'], worked: 'The middle note says “The bus departs”. Tap it.' };

function S5(p: BrainScreenProps) {
  const [step, setStep] = useStep<'pick' | 'end'>(p, 'pick', 'end');
  const [wrong, setWrong] = useState<ChunkId | null>(null);
  const m = useMisses(p.id, NOTE_HELP);
  if (step === 'end') return (
    <Stage step="end"><Piece id="T" mark={DEPARTS} /><Win>This line can prove the answer.</Win></Stage>
  );
  return (
    <Stage step="pick">
      <SearchBar>{BUS_ASK}</SearchBar>
      <div>
        <div role="group" aria-label="Notes" className="grid gap-3">
          {NOTES.map(c => (
            <button key={c} type="button" onClick={() => { if (c === 'T') { good(); setStep('end'); p.done(); } else { setWrong(c); m.miss(); } }}
              className={`flex min-h-[72px] items-center gap-4 rounded-2xl border-2 px-4 py-2.5 text-left text-[15px] font-bold leading-snug text-slate-800 shadow-[0_3px_0_#e2e8f0] active:translate-y-[2px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-sky-500 dark:text-slate-100 dark:shadow-[0_3px_0_#0f172a] ${wrong === c ? 'border-amber-400 bg-amber-50 dark:bg-amber-950' : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800'}`}>
              <span aria-hidden className="text-[30px]">{TOPIC[c].emoji}</span>{CHUNKS[c].text}
            </button>
          ))}
        </div>
        <Clue m={m} />
      </div>
    </Stage>
  );
}

/* ---------- S6: pack the prompt ---------- */

const PARTS: TileItem[] = [{ id: 'L', emoji: '🍱', label: 'Lunch note' }, { id: 'question', emoji: '❓', label: 'Bus question' }, { id: 'T', emoji: '🚌', label: 'Bus note' }, { id: 'rule', emoji: '📏', label: 'Rule: only notes' }];
const PART_EMOJI: Record<string, string> = Object.fromEntries(PARTS.map(x => [x.id, x.emoji as string]));
const PACK_HELP: Help = { clues: ['It bounced out! Does lunch tell a bus time?', 'Pack the question, the bus note and the rule.'], worked: 'Leave the lunch note. Tap the other three.' };

function S6({ id, isChecked, done }: BrainScreenProps) {
  const shelf = useShelf(['T']);
  const [parts, setParts] = useDraft<Part[]>(`${id}#parts`, isChecked ? ['question', 'T', 'rule'] : []);
  const [wrong, setWrong] = useState<string | null>(null);
  const m = useMisses(id, PACK_HELP);
  const add = (x: string) => {
    const part = x as Part;
    if (parts.includes(part)) return;
    if (!fits(part, BUS_ASK, shelf)) { setWrong(x); m.miss(); return; }
    const next = [...parts, part];
    setWrong(null); setParts(next);
    if (isPacked(next, BUS_ASK, shelf)) { good(); done(); } else tapSound();
  };
  if (isPacked(parts, BUS_ASK, shelf)) return (
    <Stage step="packed">
      <ul aria-label="What I get" className="grid gap-3">
        {[['❓', BUS_ASK], ['🚌', CHUNKS.T.text], ['📏', RULE]].map(([e, t]) => (
          <li key={e} className="flex min-h-[64px] items-center gap-4 rounded-2xl bg-violet-50 px-4 py-3 text-[15px] font-bold leading-snug text-violet-950 dark:bg-violet-950 dark:text-violet-50"><span aria-hidden className="text-[28px]">{e}</span>{t}</li>
        ))}
      </ul>
      <Win>I get all of this together!</Win>
    </Stage>
  );
  return (
    <Stage step="pack">
      <Hero caption={parts.length ? <span className="text-[26px] tracking-widest">{parts.map(x => PART_EMOJI[x]).join(' ')}</span> : 'Empty box'}>📦</Hero>
      <div><Tiles name="Things to pack" items={PARTS} done={parts} wrong={wrong} onPick={add} /><Clue m={m} /></div>
    </Stage>
  );
}

/* ---------- S7: fill the answer ---------- */

const TIMES: TileItem[] = ['7:45 am', '8:00 am'].map(t => ({ id: t, emoji: '⏰', label: t }));
const TIME_HELP: Help = { clues: ['One time is for you to come to school.', 'Which time is next to “departs”?'], worked: 'The bus departs at 8:00 am. Tap it.' };

function S7(p: BrainScreenProps) {
  const reply = answerFromNotes(query(BUS_ASK), useShelf(['T']));
  const [step, setStep] = useStep<'gap' | 'end'>(p, 'gap', 'end');
  if (step === 'end') return (
    <Stage step="end">
      <ChatBox><Bubble from="me">{BUS_ASK}</Bubble><Bubble from="chikoo">{reply.answer}</Bubble></ChatBox>
      <Win>Right! 7:45 am is only for reporting.</Win>
    </Stage>
  );
  return (
    <Stage step="gap" ask={<>The bus leaves at <span aria-label="blank">____</span></>}>
      <Piece id="T" />
      <PickTile id={p.id} name="Times" items={TIMES} answer={reply.value ?? ''} help={TIME_HELP} onRight={() => { setStep('end'); p.done(); }} />
    </Stage>
  );
}

/* ---------- S8: show the proof ---------- */

const PROOF_ORDER = [DOC_TILES[1], DOC_TILES[2], DOC_TILES[0]];
const PROOF_HELP: Help = { clues: ['That page has no bus time.', 'The bus is for the picnic.'], worked: 'The bus time is on the Picnic page. Tap it.' };

function S8(p: BrainScreenProps) {
  const reply = answerFromNotes(query(BUS_ASK), useShelf(['T']));
  const right = reply.evidence!.doc;
  const [step, setStep] = useStep<'pick' | 'end'>(p, 'pick', 'end');
  if (step === 'end') return (
    <Stage step="end"><SourcePage doc={right} highlight={reply.citation?.line} /><Win>There it is! Anyone can check it.</Win></Stage>
  );
  return (
    <Stage step="pick">
      <ChatBox><Bubble from="me">{BUS_ASK}</Bubble><Bubble from="chikoo">{reply.answer}</Bubble></ChatBox>
      <PickTile id={p.id} name="Pages" items={PROOF_ORDER} answer={right} help={PROOF_HELP} onRight={() => { setStep('end'); p.done(); }} />
    </Stage>
  );
}

/* ---------- S9: the honest unknown ---------- */

const COLOURS: TileItem[] = [{ id: 'yellow', emoji: '💛', label: 'Yellow' }, { id: 'unknown', emoji: '🤷', label: 'I don’t know' }, { id: 'blue', emoji: '💙', label: 'Blue' }];
const COLOUR_HELP: Help = { clues: ['Read the note. Is there a colour in it?', 'Real buses don’t count. Only the note does.'], worked: 'The note has no colour. Tap I don’t know.' };

function S9(p: BrainScreenProps) {
  const reply = answerFromNotes(query(COLOUR_ASK), useShelf(['T']));
  const [step, setStep] = useStep<'pick' | 'end'>(p, 'pick', 'end');
  if (step === 'end') return (
    <Stage step="end">
      <ChatBox><Bubble from="me">{COLOUR_ASK}</Bubble><Bubble from="chikoo">{reply.answer}</Bubble></ChatBox>
      <Win>Honest! No proof, so no made-up colour.</Win>
    </Stage>
  );
  return (
    <Stage step="pick">
      <Piece id="T" />
      <PickTile id={p.id} name="Answers" items={COLOURS} answer="unknown" help={COLOUR_HELP} onRight={() => { setStep('end'); p.done(); }} />
    </Stage>
  );
}

/* ---------- S10: repair one claim at a time ---------- */

type Claim = 'time' | 'gate' | 'source';
const CLAIMS: Record<Claim, { ask: string; items: TileItem[]; help: Help; next: Claim | 'end'; set: (r: Repair, x: string) => Repair }> = {
  time: { ask: 'Which time is right?', items: TIMES, help: TIME_HELP, next: 'gate', set: (r, time) => ({ ...r, time }) },
  gate: { ask: 'Does the note say this?', items: [{ id: 'keep', emoji: '👍', label: 'Keep it' }, { id: 'cut', emoji: '✂️', label: 'Take it out' }], next: 'source', set: (r, x) => ({ ...r, gate: x === 'keep' }),
    help: { clues: ['Read the note. Do you see a gate?', 'No proof means it must go.'], worked: 'The note has no gate. Tap Take it out.' } },
  source: { ask: 'Which page proves it?', items: PROOF_ORDER, help: PROOF_HELP, next: 'end', set: (r, x) => ({ ...r, source: x as DocId }) },
};
const FIXED: Repair = { time: '8:00 am', gate: false, source: 'picnic' };

/** My answer in big words. The part to check is marked. */
function Doubt({ text, part }: { text: string; part: string | null }) {
  const [a, b] = part && text.includes(part) ? text.split(part) : [text, null];
  return <p className="text-center text-[20px] font-extrabold leading-relaxed text-slate-800 dark:text-white">{a}{b !== null && <mark className="rounded-lg bg-amber-200 px-1.5 py-0.5 text-slate-900">{part}</mark>}{b}</p>;
}
function S10(p: BrainScreenProps) {
  const shelf = useShelf(['T']);
  const [step, setStep] = useStep<Claim | 'end'>(p, 'time', 'end');
  const [r, setR] = useDraft<Repair>(`${p.id}#fix`, p.isChecked ? FIXED : BROKEN);
  if (step === 'end') return (
    <Stage step="end">
      <ChatBox title="Fixed answer"><Bubble from="chikoo">{repairText(r)}</Bubble><p className="text-[13.5px] font-bold text-slate-500 dark:text-slate-400">📎 {DOCS[r.source].title} p.{DOCS[r.source].page}</p></ChatBox>
      <Win>Only the proven part stayed.</Win>
    </Stage>
  );
  const c = CLAIMS[step];
  // The right tile is the one that leaves no problem with this claim.
  const answer = c.items.find(x => !repairProblems(c.set(r, x.id), shelf).includes(step))!.id;
  return (
    <Stage step={step} ask={c.ask}>
      <Doubt text={repairText(r)} part={step === 'time' ? r.time : step === 'gate' ? 'from Gate 2' : null} />
      {step !== 'source' && <Piece id="T" stamp={false} />}
      <PickTile id={`${p.id}#${step}`} name={c.ask} items={c.items} answer={answer} help={c.help} onRight={() => { setR(c.set(r, answer)); setStep(c.next); if (c.next === 'end') p.done(); }} />
    </Stage>
  );
}

export const SCREENS: BrainScreens = withReplay({ 1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7, 8: S8, 9: S9, 10: S10, 11: DiaryLab });
