import type { ReactNode } from 'react';
import { Bubble, ChatBox, Chikoo, good, Hero, oops, Stage, tapSound, Tiles, Win, type Help, type TileItem } from '../kit';
import { patchBrain, useBrain, useDraft } from '../engine/store';
import { ALL_CHUNKS } from '../engine/library';
import { addNote, DIARY_EVENTS, editNote, noteText, STARTER_DIARY, type DiaryNote } from '../engine/diary';
import type { BrainScreenProps } from '../types';
import { Main } from '../l01/shared';
import { PickTile, useStep } from '../l07/parts';
import { shelve } from '../l08/shelf';
import { askMyDiary, cricketOf, diaryTests, freePlaces, schoolTests, WHERE_ASK } from './rag';

/** Write, ask, change, ask again, remove, honest unknown. One small question at a time. */
type Step = 'start' | 'tested' | 'day' | 'place' | 'notes' | 'ask' | 'check' | 'changed' | 'moved' | 'gone' | 'honest' | 'back' | 'end';

const SCHOOL = [['📝', 'Exam date'], ['🍱', 'Lunch'], ['🚌', 'Bus colour']];
const DAYS: TileItem[] = ['Monday', 'Wednesday', 'Friday'].map(d => ({ id: d, emoji: '📅', label: d }));
const PLACE_EMOJI: Record<string, string> = { 'Blue Ground': '🔵', 'Red Ground': '🔴' };
const placeTile = (p: string): TileItem => ({ id: p, emoji: PLACE_EMOJI[p] ?? '📍', label: p });
const UNKNOWN_HELP: Help = { clues: ['Read the note again. Is there a place in it?', 'An old place has no proof now.'], worked: 'The note has no place. Tap I don’t know.' };
/** The two notes that are already in the pretend diary. */
const OTHERS = STARTER_DIARY.filter(n => n.topic !== 'cricket');

/** One diary page. `mark` highlights the words an answer came from. */
function Page({ n, mark, children }: { n: DiaryNote; mark?: string | null; children?: ReactNode }) {
  const text = noteText(n);
  const [a, b] = mark && text.includes(mark) ? text.split(mark) : [text, ''];
  return (
    <div className="rounded-2xl border border-amber-200 bg-[#fffdf5] px-4 py-6 text-center text-slate-800 shadow-sm">
      <span aria-hidden className="text-[40px] leading-none">{DIARY_EVENTS[n.topic].emoji}</span>
      <p className="mt-3 text-[17px] font-extrabold leading-relaxed">{a}{mark && text.includes(mark) && <mark className="rounded bg-yellow-300 px-1 text-slate-900">{mark}</mark>}{b}</p>
      {children}
    </div>
  );
}

export function DiaryLab(p: BrainScreenProps) {
  const brain = useBrain();
  const shelf = brain.chunks.length ? brain.chunks : ALL_CHUNKS;
  const [step, setStep] = useStep<Step>(p, 'start', 'end');
  const [day, setDay] = useDraft<string>(`${p.id}#day`, 'Friday');
  const [notes, setNotes] = useDraft<DiaryNote[]>(`${p.id}#notes`, []);
  const [was, setWas] = useDraft<string>(`${p.id}#was`, 'Red Ground');
  const go = (s: Step) => { tapSound(); setStep(s); };
  const main = (label: string, onPress: () => void) => <Main checked={p.isChecked} label={label} onPress={onPress} />;
  const school = schoolTests(shelf);
  const cricket = cricketOf(notes);
  /** Always read again from the newest note. Answers are never kept. */
  const answer = notes.length ? askMyDiary(notes, WHERE_ASK) : null;
  const chat = <ChatBox title="My Diary"><Bubble from="me">{WHERE_ASK}</Bubble><Bubble from="chikoo">{answer?.answer}</Bubble></ChatBox>;

  if (step === 'start') return (
    <Stage step="start" ask="First, test your school helper.">
      <Hero size={150}>🏫</Hero>
      {main('Run 3 tests', () => go('tested'))}
    </Stage>
  );
  if (step === 'tested') {
    const ok = school.every(t => t.ok);
    return (
      <Stage step="tested" ask={ok ? 'All 3 work!' : 'A school paper is missing.'}>
        <ul className="grid gap-3">
          {SCHOOL.map(([e, t], i) => (
            <li key={t} className="flex min-h-[60px] items-center gap-4 rounded-2xl border-2 border-slate-200 bg-white px-4 text-[16px] font-extrabold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
              <span aria-hidden className="text-[28px]">{e}</span><span className="flex-1">{t}</span>{school[i].ok ? <span aria-label="passed">✅</span> : <span aria-label="failed">❌</span>}
            </li>
          ))}
        </ul>
        {ok ? main('Open my diary', () => go('day')) : main('Put the papers back', () => { tapSound(); patchBrain(shelve(brain.docs, brain.chunks, ALL_CHUNKS)); })}
      </Stage>
    );
  }
  if (step === 'day') return (
    <Stage step="day" ask="Pick a day for your match.">
      <Hero>🏏</Hero>
      <Tiles name="Day" items={DAYS} onPick={d => { setDay(d); go('place'); }} />
    </Stage>
  );
  if (step === 'place') return (
    <Stage step="place" ask="Where will you play?">
      <Hero caption={day}>🏏</Hero>
      <Tiles name="Place" items={freePlaces(OTHERS).map(placeTile)} onPick={place => {
        const r = addNote(OTHERS, 'cricket', day, place);
        if ('error' in r) { oops(); return; }
        good(); setNotes([r.notes[r.notes.length - 1], ...OTHERS]); setStep('notes');
      }} />
    </Stage>
  );
  if (step === 'notes') return (
    <Stage step="notes" ask="Your pretend diary is ready!">
      <ul className="grid divide-y divide-amber-200 rounded-2xl border border-amber-200 bg-[#fffdf5] px-4 text-slate-800 shadow-sm">
        {notes.map(n => <li key={n.id} className="flex min-h-[72px] items-center gap-4 text-[16px] font-extrabold"><span aria-hidden className="text-[30px]">{DIARY_EVENTS[n.topic].emoji}</span><span>{n.day}<span className="block text-[14px] font-bold text-slate-500">{n.place}</span></span></li>)}
      </ul>
      {main('Ask about my match', () => go('ask'))}
    </Stage>
  );
  if (step === 'ask') return <Stage step="ask">{chat}{main('Check the note', () => go('check'))}</Stage>;
  if (step === 'back') return (
    <Stage step="back" ask="Pick a new place.">
      <Hero caption={day}>🏏</Hero>
      <Tiles name="Place" items={freePlaces(notes).map(placeTile)} onPick={place => {
        if (!cricket) return;
        const next = editNote(notes, cricket.id, { place });
        if (![...school, ...diaryTests(next)].every(t => t.ok)) { oops(); return; }
        setNotes(next); patchBrain({ rag: true, diary: next }); good(); setStep('end'); p.done();
      }} />
    </Stage>
  );
  if (step === 'end' || !cricket) return (
    <Stage step="end">
      <Hero size={190} caption="Your diary helper is ready!"><Chikoo pose="jump" size={165} /></Hero>
      <Win>🏫 3 school tests ✅ 📔 3 diary tests ✅</Win>
    </Stage>
  );
  if (step === 'check') {
    const to = freePlaces(notes)[0];
    return (
      <Stage step="check" ask="He is right! But the match moved.">
        <Page n={cricket} mark={answer?.value} />
        {main(`Change to ${to}`, () => { setNotes(editNote(notes, cricket.id, { place: to })); go('changed'); })}
      </Stage>
    );
  }
  if (step === 'changed') return (
    <Stage step="changed" ask="New note! Will his answer change?">
      <Page n={cricket} />
      {main('Ask again', () => go('moved'))}
    </Stage>
  );
  if (step === 'moved') return (
    <Stage step="moved">
      {chat}
      <Win>New note, new answer. No training!</Win>
      {main('Rub out the place', () => { setWas(cricket.place ?? was); setNotes(editNote(notes, cricket.id, { place: null })); go('gone'); })}
    </Stage>
  );
  if (step === 'gone') return (
    <Stage step="gone" ask="Where is the match? What should I say?">
      <Page n={cricket} />
      <PickTile id={`${p.id}#unknown`} name="Answers" items={[placeTile(was), { id: 'unknown', emoji: '🤷', label: 'I don’t know' }]} answer="unknown" help={UNKNOWN_HELP} onRight={() => setStep('honest')} />
    </Stage>
  );
  return (
    <Stage step="honest">
      {chat}
      <Win>Honest! No old place, no guess.</Win>
      {main('Add a new place', () => go('back'))}
    </Stage>
  );
}
