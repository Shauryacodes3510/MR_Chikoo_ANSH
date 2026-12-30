import { useState } from 'react';
import { Bubble, ChatBox, Chikoo, Clue, good, Hero, Match, PracticeTag, SourcePage, Stage, Story, tapSound, Tiles, useMisses, Win, type Help, type Pair, type TileItem } from '../kit';
import { getBrain, patchBrain, useBrain, useDraft } from '../engine/store';
import { ALL_CHUNKS, ALL_DOCS, CHUNKS, DOCS, findQuery, type ChunkId, type DocId } from '../engine/library';
import type { BrainScreenProps, BrainScreens } from '../types';
import { Main } from '../l01/shared';
import { PickTile, useStep, withReplay } from '../l07/parts';
import { cutIsRight, cutProblem, GOOD_CUT, inOrder, linkProblem, nearness, piecesOf, runSearch, SCROLL, shelve } from './shelf';
import { DOC_TILES, Piece, Results, SearchBar, TOPIC } from './ui';

/** The learner's own shelf. If they jumped in here, the practice shelf stands in. */
const useShelf = (): ChunkId[] => { const c = useBrain().chunks; return c.length ? inOrder(c) : ALL_CHUNKS; };
const BUS_LINE = CHUNKS.T.line.departure!;

/* ---------- S1: where is the answer? ---------- */

const PLACES: TileItem[] = [{ id: 'drawer', emoji: '🗄️', label: 'My drawer' }, { id: 'guess', emoji: '🎲', label: 'Just guess' }, { id: 'folder', emoji: '📁', label: 'School folder' }];
const PLACE_HELP: Help = { clues: ['No bus time there! Who planned the picnic?', 'The school sent papers home.'], worked: 'The school knows. Tap School folder.' };

function S1({ id, isChecked, done }: BrainScreenProps) {
  const [open, setOpen] = useState(false);
  return (
    <Story id={id} beats={[
      { art: <Hero size={180}>🚌</Hero>, text: 'Picnic day! When does the bus leave?' },
      { art: <Hero size={180}>🗄️</Hero>, text: 'Chikoo’s drawer only knows what you like.' },
      { art: <Chikoo pose="think" size={200} />, text: 'He won’t guess. Where is the answer?' },
    ]}>
      <Stage step="where">
        <ChatBox><Bubble from="me">When does the picnic bus leave?</Bubble>{(open || isChecked) && <Bubble from="chikoo">Let’s read the school papers!</Bubble>}</ChatBox>
        <PickTile id={id} name="Places to look" items={PLACES} answer="folder" help={PLACE_HELP} solved={isChecked} onRight={() => { setOpen(true); done(); }} win="No guessing. We look it up!" />
      </Stage>
    </Story>
  );
}

/* ---------- S2: fill the shelf ---------- */

function S2({ id, isChecked, done }: BrainScreenProps) {
  const [added, setAdded] = useDraft<DocId[]>(`${id}#docs`, isChecked ? ALL_DOCS : []);
  const all = ALL_DOCS.every(d => added.includes(d));
  const add = (x: string) => {
    const d = x as DocId;
    if (added.includes(d)) return;
    const next = [...added, d];
    setAdded(next); good();
    patchBrain({ docs: ALL_DOCS.filter(y => next.includes(y) || getBrain().docs.includes(y)) });
    if (ALL_DOCS.every(y => next.includes(y))) done();
  };
  return (
    <Stage step="shelf">
      <div aria-label="My shelf" role="img" className="mx-auto w-[260px] border-b-[10px] border-amber-700 px-3 dark:border-amber-800">
        <div className="flex min-h-[96px] items-end justify-around pb-1 text-[60px] leading-none">{added.length ? added.map(d => <span key={d}>{DOCS[d].emoji}</span>) : <span className="self-center text-[16px] font-bold text-slate-400">Empty shelf</span>}</div>
      </div>
      <Tiles name="School papers" items={DOC_TILES} done={added} onPick={add} />
      {all && <Win>This shelf is called a knowledge base.</Win>}
    </Stage>
  );
}

/* ---------- S3: find the line by hand ---------- */

const LINE_HELP: Help = { clues: ['We want when the bus goes, not when you come.', 'Look for the word “departs”.'], worked: 'Departs means leaves. Tap “The bus departs at 8:00 am.”' };

function S3({ id, isChecked, done }: BrainScreenProps) {
  const [hit, setHit] = useState<string | null>(null);
  const m = useMisses(id, LINE_HELP);
  const ok = hit === BUS_LINE || isChecked;
  return (
    <Stage step="page">
      <SourcePage doc="picnic" highlight={ok ? BUS_LINE : hit} onLine={ok ? undefined : s => { setHit(s); if (s === BUS_LINE) { good(); done(); } else m.miss(); }} />
      {ok ? <Win>8:00 am! 7:45 am is only for reporting.</Win> : <Clue m={m} />}
    </Stage>
  );
}

/* ---------- S4: page to text, keep the label ---------- */

const LOST: TileItem[] = [{ id: 'time', emoji: '🕗', label: 'Bus time' }, { id: 'label', emoji: '🏷️', label: 'Title and page' }, { id: 'lunch', emoji: '🍱', label: 'Lunch' }];
const LOST_HELP: Help = { clues: ['Read the copy. Is that really missing?', 'Which paper is it from? The copy can’t say.'], worked: 'The times and lunch are there. Tap Title and page.' };

function S4(p: BrainScreenProps) {
  const [step, setStep] = useStep<'page' | 'copy' | 'end'>(p, 'page', 'end');
  if (step === 'page') return (
    <Stage step="page">
      <SourcePage doc="picnic" />
      <Main checked={p.isChecked} label="Copy the words" onPress={() => { tapSound(); setStep('copy'); }} />
    </Stage>
  );
  return (
    <Stage step="copy" ask={step === 'copy' ? 'What did this copy lose?' : undefined}>
      <div className="rounded-2xl border-2 border-slate-200 bg-white p-4 text-slate-800 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100">
        <p className="flex min-h-[20px] justify-between text-[13px] font-extrabold"><span>{step === 'end' && '🧺 Picnic Circular · Page 1'}</span><PracticeTag text="Demo copy" /></p>
        <p className="mt-2 text-[15px] font-bold leading-relaxed">{CHUNKS.T.text} {CHUNKS.L.text}</p>
      </div>
      {step === 'copy' ? <PickTile id={p.id} name="What is missing" items={LOST} answer="label" help={LOST_HELP} onRight={() => { setStep('end'); p.done(); }} />
        : <Win>Now the words remember their page.</Win>}
    </Stage>
  );
}

/* ---------- S5: cut into chunks ---------- */

const CUT_HELP: Help = { clues: ['Keep both times together. Where does lunch start?', 'Cut at the big gap.'], worked: 'Bus times end at 8:00 am. Cut right after that.' };

function S5({ id, isChecked, done }: BrainScreenProps) {
  const [cuts, setCuts] = useDraft<number[]>(`${id}#cuts`, isChecked ? [GOOD_CUT] : []);
  const m = useMisses(id, CUT_HELP);
  const ok = cutIsRight(cuts);
  if (cuts.length) return (
    <Stage step={ok ? 'good' : 'bad'} ask={ok ? undefined : cutProblem(cuts[0])}>
      <div className="grid gap-4">
        {piecesOf(cuts).map((t, i) => (
          <p key={i} className="flex items-center gap-4 rounded-2xl border border-amber-200 bg-[#fffdf5] p-4 text-[16px] font-extrabold leading-relaxed text-slate-800 shadow-sm">{ok && <span aria-hidden className="text-[34px]">{i ? '🍱' : '🚌'}</span>}{t}</p>
        ))}
      </div>
      {ok ? <Win>One topic each! These pieces are called chunks.</Win> : <Main checked={isChecked} label="Join and try again" onPress={() => { tapSound(); setCuts([]); }} />}
    </Stage>
  );
  return (
    <Stage step="cut">
      <div className="rounded-2xl border border-amber-200 bg-[#fffdf5] p-4 text-[16px] font-extrabold text-slate-800 shadow-sm">
        {SCROLL.map((t, i) => (
          <div key={i}>
            <p className="text-center">{t}</p>
            {i < SCROLL.length - 1 && (
              <button type="button" aria-label={`Cut after “${t}”`} onClick={() => { setCuts([i]); if (i === GOOD_CUT) { good(); done(); } else m.miss(); }}
                className={`flex w-full items-center gap-2 text-[20px] focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-sky-500 ${i === GOOD_CUT ? 'min-h-[76px]' : 'min-h-[48px]'}`}>
                <span aria-hidden>✂️</span><span aria-hidden className="flex-1 border-t-2 border-dashed border-violet-300" />
              </button>
            )}
          </div>
        ))}
      </div>
      <Clue m={m} />
    </Stage>
  );
}

/* ---------- S6: same meaning ---------- */

const WORDS: Pair[] = [{ left: 'sets off', right: 'departs', emoji: '🚌' }, { left: 'midday meal', right: 'lunch', emoji: '🍱' }, { left: 'test', right: 'exam', emoji: '📝' }];
const WORD_HELP: Help = { clues: ['Say it another way. What could it mean?', 'Midday is the middle of the day.'], worked: 'Sets off: departs. Midday meal: lunch. Test: exam.' };
const S6 = ({ id, done }: BrainScreenProps) => (
  <Match id={id} pairs={WORDS} onRight={done} leftName="Words people say" rightName="Words on the page" help={WORD_HELP} win="Different words, same meaning!" />
);

/* ---------- S7: the meaning map ---------- */

const FALL = findQuery('Why do things fall?')!;
const SPOTS: TileItem[] = [{ id: 'L', ...TOPIC.L }, { id: 'G', ...TOPIC.G }];
const SPOT_HELP: Help = { clues: ['Lunch is food. What is falling about?', 'What pulls a ball down?'], worked: 'Gravity makes things fall. Tap Gravity.' };
const ROWS = [{ emoji: '❓', name: 'Question', v: FALL.vector }, { ...TOPIC.G, name: 'Gravity', v: CHUNKS.G.vector }, { ...TOPIC.L, name: 'Lunch', v: CHUNKS.L.vector }];

function S7(p: BrainScreenProps) {
  const [step, setStep] = useStep<'place' | 'map' | 'numbers'>(p, 'place', 'numbers');
  if (step === 'place') return (
    <Stage step="place">
      <Hero caption="Why do things fall?">❓</Hero>
      <PickTile id={p.id} name="Topics" items={SPOTS} answer="G" help={SPOT_HELP} onRight={() => setStep('map')} />
    </Stage>
  );
  if (step === 'map') return (
    <Stage step="map" ask="Close in meaning, close on the map!">
      <div role="img" aria-label="Map: the question is close to gravity and far from lunch" className="relative h-[240px] overflow-hidden rounded-3xl bg-gradient-to-br from-sky-100 to-violet-100 text-[46px] leading-none dark:from-sky-950 dark:to-violet-950">
        <span className="absolute left-[12%] top-[16%]">🍎</span><span className="absolute left-[30%] top-[30%]">❓</span><span className="absolute bottom-[14%] right-[12%]">🍱</span>
      </div>
      <Main checked={p.isChecked} label="Show the numbers" onPress={() => { good(); setStep('numbers'); p.done(); }} />
    </Stage>
  );
  return (
    <Stage step="numbers">
      <ul className="grid gap-3">
        {ROWS.map((r, i) => {
          const near = i < 2 && nearness(FALL.vector, r.v) === 'Close';
          return (
            <li key={r.name} className={`flex min-h-[64px] items-center gap-4 rounded-2xl border-2 px-4 text-[18px] font-extrabold text-slate-800 dark:text-white ${near ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-700 dark:bg-emerald-950' : 'border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-800'}`}>
              <span aria-hidden className="text-[30px]">{r.emoji}</span><span className="sr-only">{r.name}</span><span className="flex flex-1 justify-around">{r.v.map((x, k) => <span key={k}>{x}</span>)}</span>
            </li>
          );
        })}
      </ul>
      <Win>Close meaning, close numbers. That is an embedding!</Win>
    </Stage>
  );
}

/* ---------- S8: every piece keeps its page ---------- */

const QUEUE: ChunkId[] = ['E', 'T', 'G', 'L'];
const FROM_HELP: Help = { clues: ['What is this piece about?', 'Bus and lunch are for the picnic.'], worked: 'Exam: Exams. Bus and lunch: Picnic. Gravity: Science.' };

function S8({ id, isChecked, done }: BrainScreenProps) {
  const [stored, setStored] = useDraft<ChunkId[]>(`${id}#stored`, isChecked ? QUEUE : []);
  const [wrong, setWrong] = useState<string | null>(null);
  const m = useMisses(id, FROM_HELP);
  const now = QUEUE.find(c => !stored.includes(c));
  if (!now) return (
    <Stage step="end">
      <Hero size={150} caption={<span className="text-[30px] tracking-widest">{QUEUE.map(c => TOPIC[c].emoji).join('')}</span>}>🗃️</Hero>
      <Win>All stored! Each piece knows its page.</Win>
    </Stage>
  );
  const store = (d: string) => {
    if (linkProblem(now, d as DocId, now)) { setWrong(d); m.miss(); return; }
    const next = [...stored, now];
    good(); setWrong(null); setStored(next);
    const s = getBrain();
    patchBrain(shelve(s.docs, s.chunks, next));
    if (next.length === QUEUE.length) done();
  };
  return (
    <Stage step={now}>
      <Piece id={now} stamp={false} />
      <div><Tiles name="Papers" items={DOC_TILES} wrong={wrong} onPick={store} />{wrong && <Clue m={m} />}</div>
    </Stage>
  );
}

/* ---------- S9: search by meaning ---------- */

const FALL_DOWN = 'Why do things fall down?';
const TOP_HELP: Help = { clues: ['The longest bar is the closest meaning.', 'Which piece is about falling?'], worked: 'Gravity is on top. Tap Gravity.' };
const SHELF_TILES = (shelf: ChunkId[]): string => shelf.map(c => TOPIC[c].emoji).join(' ');

function S9(p: BrainScreenProps) {
  const shelf = inOrder([...useShelf(), 'G']);
  const [step, setStep] = useStep<'ask' | 'found' | 'end'>(p, 'ask', 'end');
  const [wrong, setWrong] = useState<ChunkId | null>(null);
  const m = useMisses(p.id, TOP_HELP);
  const found = runSearch(FALL_DOWN, 'meaning', shelf)!;
  if (step === 'end') return (
    <Stage step="end">
      <SourcePage doc="science" highlight={found.line} />
      <Win>Different words, but this line is the proof!</Win>
    </Stage>
  );
  return (
    <Stage step={step}>
      <SearchBar>{FALL_DOWN}</SearchBar>
      {step === 'ask' ? <>
        <Hero caption={<span className="text-[28px]">{SHELF_TILES(shelf)}</span>}>📚</Hero>
        <Main checked={p.isChecked} label="Search by meaning" onPress={() => { tapSound(); setStep('found'); }} />
      </> : <div>
        <Results hits={found.hits} wrong={wrong} onOpen={c => { if (c === found.top?.id) { good(); setStep('end'); p.done(); } else { setWrong(c); m.miss(); } }} />
        <Clue m={m} />
      </div>}
    </Stage>
  );
}

/* ---------- S10: exact words or meaning ---------- */

const MEAL = 'midday meal';
type Look = 'exact' | 'meaning';

function S10(p: BrainScreenProps) {
  const full = inOrder([...useShelf(), 'L']);
  const [step, setStep] = useStep<'both' | 'gone' | 'none' | 'end'>(p, 'both', 'end');
  const [tried, setTried] = useDraft<Look[]>(`${p.id}#tried`, []);
  // Lunch is only taken off this practice shelf. The saved library is never changed here.
  const shelf = step === 'gone' || step === 'none' ? full.filter(c => c !== 'L') : full;
  const last = tried[tried.length - 1];
  const found = step === 'both' ? (last ? runSearch(MEAL, last, shelf) : null) : step === 'gone' ? null : runSearch(MEAL, 'meaning', shelf);
  const go = (s: typeof step) => { tapSound(); setStep(s); };
  const hero = !found ? <Hero caption={step === 'gone' ? 'The lunch page is gone!' : `“${MEAL}”`}>{step === 'gone' ? '📭' : '🔎'}</Hero>
    : found.top ? <Hero caption="Found: lunch!">🍱</Hero> : <Hero caption="Nothing found">🤷</Hero>;
  return (
    <Stage step={step === 'both' ? 'both' : step}>
      {hero}
      {step === 'both' && <Tiles name="Ways to search" done={tried} items={[{ id: 'exact', emoji: '🔤', label: 'Same words' }, { id: 'meaning', emoji: '💡', label: 'Same meaning' }]}
        onPick={x => { tapSound(); setTried([...tried.filter(t => t !== x), x as Look]); }} />}
      {step === 'both' && tried.length === 2 && <Main checked={p.isChecked} label="Take the lunch page away" onPress={() => go('gone')} />}
      {step === 'gone' && <Main checked={p.isChecked} label="Search by meaning" onPress={() => go('none')} />}
      {step === 'none' && <Main checked={p.isChecked} label="Put the page back" onPress={() => { good(); setStep('end'); p.done(); }} />}
      {step === 'end' && <Win>Meaning works, but only if the page is there!</Win>}
    </Stage>
  );
}

/* ---------- S11: pin the evidence ---------- */

const ASKS: TileItem[] = [{ id: 'Midday meal', emoji: '🍱', label: 'Midday meal' }, { id: 'When is the science test?', emoji: '📝', label: 'Science test' }, { id: FALL_DOWN, emoji: '🍎', label: 'Falling things' }];
const ASK_HELP: Help = { clues: ['Your friend wants a test date.', 'Search for the science test.'], worked: 'Tap Science test.' };
const PIN_HELP: Help = { clues: ['Test and exam mean the same.', 'The longest bar is the closest meaning.'], worked: 'The Exam piece has the date. Tap Exam.' };

function S11(p: BrainScreenProps) {
  const s = useBrain();
  const shelf = inOrder([...useShelf(), 'E']);
  const [step, setStep] = useStep<'ask' | 'pin' | 'end'>(p, 'ask', 'end');
  const [wrong, setWrong] = useState<ChunkId | null>(null);
  const m = useMisses(`${p.id}#pin`, PIN_HELP);
  const text = 'When is the science test?';
  const found = runSearch(text, 'meaning', shelf)!;
  const pin = (c: ChunkId) => {
    if (c !== found.top?.id) { setWrong(c); m.miss(); return; }
    patchBrain({ ...shelve(s.docs, s.chunks, ['E']), pinned: 'E' });
    good(); setStep('end'); p.done();
  };
  if (step === 'ask') return (
    <Stage step="ask">
      <Hero>🔎</Hero>
      <PickTile id={p.id} name="What to search" items={ASKS} answer={text} help={ASK_HELP} onRight={() => setStep('pin')} />
    </Stage>
  );
  if (step === 'pin') return (
    <Stage step="pin" ask="Tap the piece to pin.">
      <SearchBar>{text}</SearchBar>
      <div><Results hits={found.hits} wrong={wrong} onOpen={pin} /><Clue m={m} /></div>
    </Stage>
  );
  return (
    <Stage step="end">
      <div className="relative"><span aria-hidden className="absolute -top-5 right-3 z-10 text-[34px]">📌</span><Piece id="E" mark={found.line} /></div>
      <Win>Pinned! Next, I use it to answer.</Win>
    </Stage>
  );
}

export const SCREENS: BrainScreens = withReplay({ 1: S1, 2: S2, 3: S3, 4: S4, 5: S5, 6: S6, 7: S7, 8: S8, 9: S9, 10: S10, 11: S11 });
