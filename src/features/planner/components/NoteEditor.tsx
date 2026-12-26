import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type TextareaHTMLAttributes } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Annoyed, Bookmark, Frown, Image as ImageIcon, Laugh, Link2, Loader2, Lock, Meh, Mic, Paperclip, Save, Smile, Trash2, X } from 'lucide-react';
import { MUTED, PAGE_BG } from '../../../components/profile/ProfileUi';
import { haptic } from '../../../lib/haptics';
import { soundManager } from '../../../lib/sounds';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { PlannerApiError, plannerApi } from '../lib/api';
import { useDictation } from '../lib/dictation';
import { usePlannerBack } from '../lib/PlannerContext';
import { shrinkPhoto } from '../lib/photo';
import { playMoment } from '../lib/plannerSounds';
import { CARE_MESSAGE } from '../lib/textChecks';
import { NOTE_BODY_MAX, NOTE_TITLE_MAX, TAKEAWAY_MAX, type NoteBody, type NoteKind, type PlannerNote, type PlannerTask } from '../plannerTypes';
import { PageTop } from './Focus';
import { ChunkyButton } from './PlannerTabs';
import { formatDay } from './Roadmap';

/** What to write: a new note (kind, day and maybe the task it is about), or an old one to change. */
export interface NoteDraft { kind: NoteKind; day: string; task?: PlannerTask; note?: PlannerNote }

const MOODS = [
  { Icon: Frown, name: 'Bad day' }, { Icon: Annoyed, name: 'Not so good' }, { Icon: Meh, name: 'Okay' }, { Icon: Smile, name: 'Good day' }, { Icon: Laugh, name: 'Great day' },
];
const MAX_LINES = 20;
const LINE_MAX = 190; // 20 of them always fit in NOTE_BODY_MAX
const RING = 'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B35E8]';
const FIELD = 'block w-full bg-transparent resize-none overflow-hidden outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500';

/** A text box as tall as its text. */
function Grow({ value, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & { value: string }) {
  const box = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return <textarea ref={box} rows={1} value={value} {...rest} />;
}

/** One note on the whole screen: points about a task, or a page of the diary. */
export default function NoteEditor({ draft, onClose, onSaved }: { draft: NoteDraft; onClose: () => void; onSaved: (change: 'saved' | 'deleted') => void }) {
  const { t, language } = useTranslation();
  const reduced = !!useReducedMotion();
  const titleId = useId();
  const { kind, day, note } = draft;
  const about = draft.task?.goalTitle ?? note?.goalTitle ?? null;

  const [first] = useState(() => ({
    title: note?.title ?? draft.task?.title.slice(0, NOTE_TITLE_MAX) ?? '',
    body: note?.body ?? '', takeaway: note?.takeaway ?? '', mood: note?.mood ?? null, saved: note?.saved ?? false,
  }));
  const [title, setTitle] = useState(first.title);
  const [body, setBody] = useState(first.body);
  const [lines, setLines] = useState<string[]>(() => {
    const old = first.body ? first.body.split('\n') : [];
    return old.length < 3 ? [...old, ...Array(3 - old.length).fill('')] : old;
  });
  const [takeaway, setTakeaway] = useState(first.takeaway);
  const [mood, setMood] = useState<number | null>(first.mood);
  const [marked, setMarked] = useState(first.saved);
  /** undefined = not touched, null = taken away. */
  const [photo, setPhoto] = useState<string | null | undefined>(undefined);
  const [busy, setBusy] = useState<'save' | 'delete' | 'photo' | null>(null);
  const [error, setError] = useState<{ care?: boolean; text: string } | null>(null);
  const [ask, setAsk] = useState<'leave' | 'delete' | null>(null);

  const text = kind === 'task' ? lines.map((x) => x.trim()).filter(Boolean).join('\n') : body.trim();
  const picture = photo === undefined ? note?.photoUrl ?? null : photo;
  const changed = title.trim() !== first.title || text !== first.body || takeaway.trim() !== first.takeaway || mood !== first.mood || marked !== first.saved || photo !== undefined;
  // A new task note already has the task's name as its title. That alone is not a note yet.
  const written = !!(text || takeaway.trim() || mood || picture || (title.trim() && title.trim() !== (note ? '' : first.title)));
  const canSave = written && (changed || !note);

  const tryClose = () => {
    if (busy === 'save' || busy === 'delete') return;
    if (ask) setAsk(null);
    else if (changed) setAsk('leave');
    else onClose();
  };
  usePlannerBack(true, tryClose);
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const before = document.activeElement as HTMLElement | null;
    panel.current?.focus({ preventScroll: true });
    return () => { if (before?.isConnected) before.focus({ preventScroll: true }); };
  }, []);

  /* Lines of a task note */
  const lineBoxes = useRef<(HTMLLIElement | null)[]>([]);
  const goLine = (i: number) => requestAnimationFrame(() => {
    const el = lineBoxes.current[i]?.querySelector('textarea');
    el?.focus();
    el?.setSelectionRange(el.value.length, el.value.length);
  });
  const setLine = (i: number, value: string) => {
    if (!value.includes('\n')) { setLines((x) => x.map((y, k) => (k === i ? value : y))); return; }
    const parts = value.split(/\r?\n/).map((x) => x.slice(0, LINE_MAX)); // pasted list
    setLines((x) => [...x.slice(0, i), ...parts, ...x.slice(i + 1).filter(Boolean)].slice(0, MAX_LINES));
    goLine(Math.min(MAX_LINES, i + parts.length) - 1);
  };
  const lineKey = (e: KeyboardEvent<HTMLTextAreaElement>, i: number) => {
    if (e.nativeEvent.isComposing) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      if (lines[i + 1] === '') goLine(i + 1);
      else if (lines.length < MAX_LINES) { setLines((x) => [...x.slice(0, i + 1), '', ...x.slice(i + 1)]); goLine(i + 1); }
    } else if (e.key === 'Backspace' && !lines[i] && lines.length > 1) {
      e.preventDefault();
      setLines((x) => x.filter((_, k) => k !== i));
      goLine(Math.max(0, i - 1));
    }
  };

  /* Speaking writes where the person was typing last. */
  const target = useRef<'title' | 'body' | 'takeaway' | number>(kind === 'task' ? 0 : 'body');
  const join = (a: string, b: string, max: number) => `${a}${a && !/\s$/.test(a) ? ' ' : ''}${b}`.slice(0, max);
  const mic = useDictation(language, (words) => {
    const at = target.current;
    if (at === 'title') setTitle((x) => join(x, words, NOTE_TITLE_MAX));
    else if (at === 'takeaway') setTakeaway((x) => join(x, words, TAKEAWAY_MAX));
    else if (at === 'body') setBody((x) => join(x, words, NOTE_BODY_MAX));
    else setLines((x) => x.map((y, k) => (k === Math.min(at, x.length - 1) ? join(y, words, LINE_MAX) : y)));
  }, () => setError({ text: 'The mic did not work. Please type instead.' }));

  const file = useRef<HTMLInputElement>(null);
  const pickPhoto = async (f: File | undefined) => {
    if (!f) return;
    setBusy('photo');
    setError(null);
    try { setPhoto(await shrinkPhoto(f)); } catch { setError({ text: 'This photo did not open. Please try another one.' }); } finally { setBusy(null); }
  };

  const fail = (e: unknown) => {
    setBusy(null);
    if (e instanceof PlannerApiError && e.code === 'care') setError({ care: true, text: '' });
    else if (e instanceof PlannerApiError && e.code === 'offline') setError({ text: 'No internet. That was not saved, please try again.' });
    else setError({ text: e instanceof Error ? e.message : 'That did not work. Please try again.' });
  };
  const save = async () => {
    if (busy || !canSave) return;
    mic.stop();
    setBusy('save');
    setError(null);
    const fields: NoteBody = { title: title.trim(), body: text, saved: marked, ...(photo !== undefined ? { photo } : {}), ...(kind === 'task' ? { takeaway: takeaway.trim() } : { mood }) };
    try {
      if (note) await plannerApi.updateNote(note.id, fields);
      else await plannerApi.addNote({ ...fields, kind, ...(kind === 'task' ? { taskId: draft.task?.id } : { day }) });
      playMoment('task');
      haptic('correct');
      onSaved('saved');
    } catch (e) { fail(e); }
  };
  const remove = async () => {
    if (!note || busy) return;
    setAsk(null);
    setBusy('delete');
    setError(null);
    try { await plannerApi.deleteNote(note.id); onSaved('deleted'); } catch (e) { fail(e); }
  };

  const tool = (on = false) => `w-12 h-12 rounded-xl flex items-center justify-center cursor-pointer active:scale-90 transition disabled:opacity-50 ${RING} ${on ? 'text-[#8B35E8] dark:text-[#C08BFF]' : ''}`;
  const photoTool = (
    <button type="button" aria-label={t('Add a photo')} disabled={!!busy} onClick={() => file.current?.click()} className={tool()}>
      {busy === 'photo' ? <Loader2 size={22} className="animate-spin" aria-hidden /> : kind === 'task' ? <Paperclip size={22} aria-hidden /> : <ImageIcon size={22} aria-hidden />}
    </button>
  );
  const micTool = mic.can && (
    <button type="button" aria-label={mic.listening ? t('Stop listening') : t('Speak instead of typing')} aria-pressed={mic.listening} onClick={() => { haptic('tap'); setError(null); mic.toggle(); }} className={`${tool()} ${mic.listening ? '!bg-rose-600 !text-white motion-safe:animate-pulse' : ''}`}>
      <Mic size={22} aria-hidden />
    </button>
  );
  const markTool = (
    <button type="button" aria-label={t('Bookmark')} aria-pressed={marked} onClick={() => { soundManager.play('click'); haptic('tap'); setMarked(!marked); }} className={tool(marked)}>
      <Bookmark size={22} className={marked ? 'fill-current' : ''} aria-hidden />
    </button>
  );
  const heading = kind === 'task' ? t('Task note') : t('My diary');

  return (
    <motion.div
      ref={panel}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      tabIndex={-1}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); tryClose(); } }}
      initial={reduced ? { opacity: 0 } : { x: '100%' }}
      animate={reduced ? { opacity: 1 } : { x: 0 }}
      exit={reduced ? { opacity: 0 } : { x: '100%' }}
      transition={reduced ? { duration: 0.12 } : { type: 'spring', damping: 34, stiffness: 340 }}
      className={`absolute inset-0 z-[39] flex flex-col focus:outline-none ${PAGE_BG} text-[#172033] dark:text-white`}
    >
      <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
        <div className="w-full max-w-md mx-auto px-4 pb-4" style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 12px)' }}>
          <div className="flex items-center justify-between">
            <h2 id={titleId}><PageTop label={heading} onBack={tryClose} /></h2>
            {note && (
              <button type="button" aria-label={t('Delete')} disabled={!!busy} onClick={() => setAsk('delete')} className={`${tool()} -mr-2 ${MUTED}`}>
                {busy === 'delete' ? <Loader2 size={20} className="animate-spin" aria-hidden /> : <Trash2 size={20} aria-hidden />}
              </button>
            )}
          </div>
          <p className={`mt-1 text-[15px] font-semibold ${MUTED}`}>
            {formatDay(day, language, kind === 'task' ? { weekday: 'short', day: 'numeric', month: 'short' } : { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>

          {kind === 'task' && about && (
            <p className="mt-3 inline-flex max-w-full items-center gap-2 rounded-xl border border-[#8B35E8]/50 dark:border-[#A65BF5] bg-[#F1E7FE] dark:bg-[#2E1F47] px-3 py-1.5 font-display font-extrabold text-[14.5px] text-[#6420AD] dark:text-[#D3ABFF]">
              <Link2 size={17} className="shrink-0" aria-hidden /> <span className="truncate">{about}</span>
            </p>
          )}
          {kind === 'diary' && (
            <div role="group" aria-label={t('How was your day?')} className="mt-3 flex justify-between">
              {MOODS.map(({ Icon, name }, i) => {
                const on = mood === i + 1;
                return (
                  <button key={name} type="button" aria-label={t(name)} aria-pressed={on} onClick={() => { soundManager.play('click'); haptic('tap'); setMood(on ? null : i + 1); }} className={`w-14 h-14 rounded-full flex items-center justify-center cursor-pointer active:scale-90 transition ${RING} ${on ? 'text-[#8B35E8] dark:text-[#C08BFF]' : 'text-slate-400 dark:text-slate-400'}`}>
                    <Icon size={on ? 46 : 40} strokeWidth={on ? 2.1 : 1.6} aria-hidden />
                  </button>
                );
              })}
            </div>
          )}

          <Grow
            value={title}
            maxLength={NOTE_TITLE_MAX}
            aria-label={t('Title')}
            placeholder={t('Title')}
            onFocus={() => { target.current = 'title'; }}
            onChange={(e) => setTitle(e.target.value.replace(/\n/g, ' '))}
            onKeyDown={(e) => { if (e.key === 'Enter') e.preventDefault(); }}
            className={`mt-3 font-display font-black text-[23px] leading-tight ${FIELD}`}
          />

          {kind === 'task' ? (
            <>
              <ol aria-label={t('What did you find out?')} className="mt-3">
                {lines.map((line, i) => (
                  <li key={i} ref={(el) => { lineBoxes.current[i] = el; }} className="flex items-start gap-3.5 py-1">
                    <span aria-hidden className="mt-1.5 w-8 h-8 shrink-0 rounded-full bg-[#8B35E8]/15 dark:bg-[#5B3A86] text-[#6420AD] dark:text-white flex items-center justify-center font-display font-black text-[15px]">{i + 1}</span>
                    <Grow
                      value={line}
                      maxLength={LINE_MAX}
                      aria-label={t('Point {count}', { count: i + 1 })}
                      placeholder={i === 0 ? t('Write what you found out') : ''}
                      enterKeyHint="next"
                      onFocus={() => { target.current = i; }}
                      onChange={(e) => setLine(i, e.target.value)}
                      onKeyDown={(e) => lineKey(e, i)}
                      className={`min-w-0 flex-1 border-b border-slate-300 dark:border-white/20 focus:border-[#8B35E8] dark:focus:border-[#A65BF5] py-2.5 text-[16px] leading-snug ${FIELD}`}
                    />
                  </li>
                ))}
              </ol>
              {lines.length < MAX_LINES && (
                <button type="button" onClick={() => { setLines((x) => [...x, '']); goLine(lines.length); }} className={`min-h-[44px] pl-[46px] font-display font-extrabold text-[14.5px] text-[#7A28D3] dark:text-[#C79BFA] cursor-pointer rounded-lg ${RING}`}>
                  + {t('Add a line')}
                </button>
              )}
              <div className="mt-3 pt-4 border-t border-slate-300 dark:border-white/20">
                <h3 id={`${titleId}-take`} className="font-display font-black text-[18px]">{t('My takeaway')}</h3>
                <Grow value={takeaway} maxLength={TAKEAWAY_MAX} aria-labelledby={`${titleId}-take`} placeholder={t('What will you remember from this?')} onFocus={() => { target.current = 'takeaway'; }} onChange={(e) => setTakeaway(e.target.value)} className={`mt-1 text-[16px] leading-relaxed ${FIELD}`} />
              </div>
            </>
          ) : (
            <Grow value={body} maxLength={NOTE_BODY_MAX} aria-label={t('Your day')} placeholder={t('Write about your day...')} onFocus={() => { target.current = 'body'; }} onChange={(e) => setBody(e.target.value)} className={`mt-2 min-h-[130px] text-[16px] leading-relaxed ${FIELD}`} />
          )}

          {picture && (
            <div className="mt-3 relative">
              <img src={picture} alt={t('Photo in this note')} className="w-full max-h-[340px] object-cover rounded-2xl" />
              <button type="button" aria-label={t('Remove photo')} disabled={!!busy} onClick={() => setPhoto(note?.photoUrl ? null : undefined)} className={`absolute top-2 right-2 w-11 h-11 rounded-full bg-black/65 text-white flex items-center justify-center cursor-pointer ${RING}`}><X size={20} aria-hidden /></button>
            </div>
          )}

          <div className="mt-4 rounded-2xl border border-[#E0E4EC] dark:border-white/20 bg-white dark:bg-[#242426] px-2 py-0.5 flex items-center justify-between">
            {photoTool}
            {mic.listening ? <span role="status" className="font-display font-extrabold text-[14px]">{t('Listening...')}</span> : kind === 'task' && micTool ? markTool : null}
            {micTool || (kind === 'task' && markTool)}
            {kind === 'diary' && markTool}
          </div>
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { void pickPhoto(e.target.files?.[0]); e.target.value = ''; }} />

          <p className={`mt-3 flex items-center gap-3 text-[13.5px] font-semibold ${MUTED} before:h-px before:flex-1 before:bg-current before:opacity-30 after:h-px after:flex-1 after:bg-current after:opacity-30`}>
            <span className="flex items-center gap-1.5"><Lock size={15} aria-hidden /> {t('Only you can see this')}</span>
          </p>
        </div>
      </div>

      <div className="shrink-0 w-full max-w-md mx-auto px-4 pt-2" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 18px)' }}>
        {error && (error.care ? (
          <div role="alert" className="mb-3 max-h-[40vh] overflow-y-auto rounded-2xl bg-sky-50 dark:bg-sky-950 px-4 py-3 text-[14px] leading-relaxed">
            <p className="font-display font-black">{t(CARE_MESSAGE.title)}</p>
            <p className="mt-1 whitespace-pre-line">{t(CARE_MESSAGE.body)}</p>
          </div>
        ) : <p role="alert" className="mb-2.5 text-center text-[14px] font-semibold text-rose-600 dark:text-rose-400">{t(error.text)}</p>)}
        <ChunkyButton className="w-full !min-h-[56px] !text-[18px]" busy={busy === 'save'} disabled={!canSave || !!busy} onClick={() => void save()}>
          {busy !== 'save' && <Save size={21} aria-hidden />} {kind === 'task' ? t('Save note') : t('Save entry')}
        </ChunkyButton>
      </div>

      {ask && (
        <div className="absolute inset-0 z-10 flex items-end bg-[#172033]/60" onClick={() => setAsk(null)}>
          <div role="alertdialog" aria-modal="true" aria-labelledby={`${titleId}-ask`} onClick={(e) => e.stopPropagation()} className="w-full max-w-md mx-auto rounded-t-[2rem] bg-white dark:bg-[#242424] px-5 pt-6 text-center" style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 18px)' }}>
            <h3 id={`${titleId}-ask`} className="font-display font-black text-[20px]">{ask === 'leave' ? t('Leave without saving?') : t('Delete this note?')}</h3>
            <p className={`mt-1 text-[14px] font-semibold ${MUTED}`}>{ask === 'leave' ? t('What you wrote now will be gone.') : t('You cannot get it back.')}</p>
            <ChunkyButton autoFocus className="mt-4 w-full" onClick={() => setAsk(null)}>{ask === 'leave' ? t('Keep writing') : t('Keep it')}</ChunkyButton>
            <button type="button" onClick={() => (ask === 'leave' ? onClose() : void remove())} className={`mt-2 w-full min-h-[44px] rounded-xl font-display font-extrabold text-[15px] text-rose-600 dark:text-rose-400 cursor-pointer ${RING}`}>{ask === 'leave' ? t('Leave') : t('Delete')}</button>
          </div>
        </div>
      )}
    </motion.div>
  );
}
