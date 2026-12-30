import { useState, type ReactNode } from 'react';
import { DEMO_KEY, SECRET_NAME } from '../engine/api';
import { useDraft } from '../engine/store';
import { Btn, Clue, good, Hero, Note, PracticeTag, Sheet, Stage, tapSound, Tiles, useMisses, Win, type Help, type TileItem } from '../kit';
import { usePassAgain } from '../l01/shared';
import { CARD_TEXT, placeCard, type CardId, type FieldId, type Form } from './logic';

const FOCUS = 'focus-visible:outline focus-visible:outline-[3px] focus-visible:outline-offset-2 focus-visible:outline-sky-500';
const EMPTY = 'border-2 border-dashed border-slate-300 text-slate-400 dark:border-slate-600';
const NOW = 'border-2 border-dashed border-violet-400 bg-violet-50 text-violet-500 dark:bg-violet-950 dark:text-violet-300';
const FULL = 'border-2 border-violet-300 bg-violet-50 text-violet-900 dark:border-violet-700 dark:bg-violet-950 dark:text-violet-100';

/** One card at a time in the middle: tap the tile it belongs to. */
export function OneByOne({ id, cards, bins, help, win, isChecked, done }: {
  id: string; cards: { emoji: string; text: string; bin: string }[]; bins: TileItem[]; help: Help; win: ReactNode; isChecked: boolean; done: () => void;
}) {
  const m = useMisses(id, help);
  const [saved, setN] = useDraft<number>(`${id}#card`, 0);
  const [wrong, setWrong] = useState<string | null>(null);
  const end = isChecked || saved >= cards.length;
  usePassAgain(end, isChecked, done);
  const card = cards[end ? cards.length - 1 : saved];
  const pick = (bin: string) => {
    if (end) return;
    if (bin !== card.bin) { setWrong(bin); m.miss(); return; }
    good(); setWrong(null); setN(saved + 1);
    if (saved + 1 === cards.length) done();
  };
  return (
    <Stage step={card.text}>
      <Hero caption={`“${card.text}”`}>{card.emoji}</Hero>
      <Tiles items={bins} right={end ? card.bin : null} wrong={wrong} onPick={pick} />
      {end ? <Win>{win}</Win> : wrong && <Clue m={m} />}
    </Stage>
  );
}

/** The clearly fictional pass. */
export const KeyChip = () => (
  <span className="inline-flex items-center gap-2 rounded-xl bg-amber-200 px-3 py-2 text-[15px] font-extrabold text-amber-950"><span aria-hidden>🔑</span>{DEMO_KEY}</span>
);

/** The private place for the key: tap the key, lock it. Closing early changes nothing. */
export function BackendDrawer({ open, onClose, onLock }: { open: boolean; onClose: () => void; onLock: () => void }) {
  const [placed, setPlaced] = useState(false);
  return (
    <Sheet open={open} title="Backend Secrets" onClose={() => { setPlaced(false); onClose(); }}>
      <div className="grid gap-5 pb-2 text-center">
        <Note>The backend is the hidden part of your app.</Note>
        <div role="status" className={`flex min-h-[76px] flex-col items-center justify-center rounded-2xl text-[15px] font-extrabold ${placed ? FULL : EMPTY}`}>
          <span>{SECRET_NAME}</span><span>{placed ? <>••••••••<span className="sr-only"> hidden</span></> : 'empty'}</span>
        </div>
        {placed
          ? <Btn full tone="green" onClick={() => { setPlaced(false); onLock(); }}>🔒 Lock it</Btn>
          : <button type="button" onClick={() => { good(); setPlaced(true); }} className={`mx-auto grid min-h-[72px] justify-items-center gap-2 rounded-2xl px-4 py-1 text-[14px] font-extrabold ${FOCUS}`}><KeyChip />Tap to put it in</button>}
        <PracticeTag />
      </div>
    </Sheet>
  );
}

const CARDS: TileItem[] = [{ id: 'question', emoji: '💬', label: CARD_TEXT.question }, { id: 'smart', emoji: '🧠', label: CARD_TEXT.smart }];
const FIELDS: { id: FieldId; ask: string }[] = [{ id: 'model', ask: 'Who answers?' }, { id: 'message', ask: 'The question' }];
/** The highlighted line is filled next. Tap a filled line to empty it. */
export function RequestForm({ form, onChange }: { form: Form; onChange: (f: Form) => void }) {
  const next = FIELDS.find(f => !form[f.id])?.id;
  const used = FIELDS.flatMap(f => form[f.id] ?? []);
  return (
    <div className="grid gap-5">
      <div role="group" aria-label="Request form" className="grid gap-3">
        {FIELDS.map(f => (
          <button key={f.id} type="button" disabled={!form[f.id]} onClick={() => { tapSound(); onChange({ ...form, [f.id]: null }); }}
            className={`flex min-h-[60px] w-full items-center justify-between gap-2 rounded-2xl px-4 text-left text-[15px] font-extrabold ${FOCUS} ${form[f.id] ? FULL : next === f.id ? NOW : EMPTY}`}>
            <span className="text-slate-700 dark:text-slate-100">{f.ask}</span><span>{form[f.id] ? CARD_TEXT[form[f.id]!] : '?'}</span>
          </button>
        ))}
      </div>
      <Tiles name="Cards" items={CARDS} done={used} onPick={c => { if (next && !used.includes(c as CardId)) { tapSound(); onChange(placeCard(form, next, c as CardId)); } }} />
    </div>
  );
}

/** Three stops with the message above the one it has reached. */
export function Route({ stops, at, stuck }: { stops: { label: string; emoji: string }[]; at: number; stuck: boolean }) {
  return (
    <ol aria-label="Message path" className="relative mt-4 grid grid-cols-3">
      <li aria-hidden className="absolute left-[17%] right-[17%] top-[84px] border-t-[3px] border-dashed border-slate-300 dark:border-slate-600" />
      {stops.map((s, i) => (
        <li key={s.label} className="relative flex flex-col items-center gap-2 text-[14px] font-extrabold text-slate-700 dark:text-slate-100">
          <span aria-hidden className="h-[42px] text-[32px] leading-none">{at === i ? (stuck ? '⛔' : '✉️') : ''}</span>
          <span aria-hidden className={`flex h-[68px] w-[68px] items-center justify-center rounded-full text-[32px] ${at === i ? 'bg-violet-200 dark:bg-violet-800' : 'bg-violet-50 dark:bg-slate-800'}`}>{s.emoji}</span>
          {s.label}{at === i && <span className="sr-only">{stuck ? 'message stopped here' : 'message is here'}</span>}
        </li>
      ))}
    </ol>
  );
}
