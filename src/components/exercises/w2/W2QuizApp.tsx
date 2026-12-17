import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { W2LevelTag } from './W2Parts';
import { loadMyQuiz, saveMyQuiz, type MyQuiz } from '../../../features/world2/myQuiz';

/**
 * World 2 Quiz App (type `w2_quiz_app`, config key `quizApp`), Lesson 1.6 "Make It Alive".
 * mode 'json': the kid types their own question into real JSON; a live card shows it. Saved for later screens.
 * mode 'play': the finished app (HTML + CSS + JSON + JS) with the kid's question first. Play it to the end.
 */
export interface W2QuizAppConfig {
  levelTag?: string;
  mode: 'json' | 'play';
  /** Extra questions after the kid's own one (play mode). */
  extra?: MyQuiz[];
}

const DEFAULT_EXTRA: MyQuiz[] = [
  { question: 'Which part makes the button orange?', answer: 'CSS', wrong: 'JSON' },
  { question: 'Where do the quiz questions live?', answer: 'JSON', wrong: 'HTML' },
];

export default function W2QuizApp({ config, isChecked, onSelect }: {
  config?: W2QuizAppConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}) {
  return config?.mode === 'play'
    ? <QuizPlay config={config} isChecked={isChecked} onSelect={onSelect} />
    : <QuizJson config={config} isChecked={isChecked} onSelect={onSelect} />;
}

/* ---------------- JSON: write your own question ---------------- */

type Field = keyof MyQuiz;
const FIELDS: { key: Field; ph: string; note: string }[] = [
  { key: 'question', ph: 'your question', note: 'the question' },
  { key: 'answer', ph: 'right answer', note: 'the RIGHT answer' },
  { key: 'wrong', ph: 'wrong answer', note: 'a WRONG answer' },
];

function QuizJson({ config, isChecked, onSelect }: { config?: W2QuizAppConfig; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const [q, setQ] = useState<MyQuiz>({ question: '', answer: '', wrong: '' });
  const [saved, setSaved] = useState(false);
  const clean = (s: string) => s.replace(/["\\{}<>]/g, '');
  const ok = (k: Field) => q[k].trim().length >= (k === 'question' ? 4 : 1);
  const same = q.answer.trim() !== '' && q.answer.trim().toLowerCase() === q.wrong.trim().toLowerCase();
  const ready = FIELDS.every(f => ok(f.key)) && !same;
  const locked = isChecked || saved;

  const save = () => {
    if (!ready || locked) return;
    const v = { question: q.question.trim(), answer: q.answer.trim(), wrong: q.wrong.trim() };
    saveMyQuiz(v);
    setSaved(true);
    soundManager.play('cheer');
    haptic('complete');
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.6 } });
    onSelect(true);
  };

  const show = (k: Field, fallback: string) => q[k].trim() || fallback;

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <W2LevelTag text={config?.levelTag} />

      {/* The JSON notebook */}
      <div className="rounded-2xl bg-[#111827] p-2.5 font-mono text-[12.5px] leading-[1.5] text-emerald-200 ring-1 ring-white/5">
        <div className="mb-1 flex items-center gap-2">
          <span className="rounded bg-emerald-500 px-1 text-[9px] font-black text-white">JSON</span>
          <span className="font-sans text-[10.5px] font-bold text-slate-400">quiz.json · the app's notebook 📒</span>
        </div>
        <div>{'{'}</div>
        {FIELDS.map((f, i) => (
          <div key={f.key} className="pl-3">
            <div className="flex items-center gap-1">
              <span className="shrink-0 text-sky-300">"{f.key}":</span>
              <span className="shrink-0">"</span>
              <input
                value={q[f.key]}
                disabled={locked}
                onChange={e => setQ(p => ({ ...p, [f.key]: clean(e.target.value).slice(0, f.key === 'question' ? 60 : 24) }))}
                placeholder={f.ph}
                className={`min-h-[32px] min-w-0 flex-1 rounded-md border-2 bg-white px-1.5 font-mono text-[13px] font-bold text-slate-900 outline-none placeholder:font-sans placeholder:font-semibold placeholder:text-slate-400 ${ok(f.key) ? 'border-emerald-400' : 'border-yellow-300'}`}
              />
              <span className="shrink-0">"{i < FIELDS.length - 1 ? ',' : ''}</span>
            </div>
            <p className="font-sans text-[10.5px] font-bold text-slate-400">↳ {f.note}</p>
          </div>
        ))}
        <div>{'}'}</div>
      </div>

      {same && <p className="mt-1.5 text-center text-[12px] font-bold text-rose-500">The right and wrong answers can't be the same!</p>}

      {/* Live card: the app reads the notebook */}
      <p className="mt-2 text-center text-[11.5px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Your app reads it 👇</p>
      <div className="mt-1 rounded-2xl bg-amber-50 p-3 text-center shadow-inner ring-1 ring-amber-200">
        <p className="text-[15px] font-black text-amber-900">{show('question', 'Your question…')}</p>
        <div className="mt-2 grid grid-cols-2 gap-2">
          <span className="truncate rounded-full bg-orange-500 px-2 py-2 text-[13px] font-black text-white shadow-[0_3px_0_#c2410c]">{show('answer', '✅ …')}</span>
          <span className="truncate rounded-full bg-orange-500 px-2 py-2 text-[13px] font-black text-white shadow-[0_3px_0_#c2410c]">{show('wrong', '❌ …')}</span>
        </div>
      </div>

      <motion.button
        type="button"
        whileTap={ready && !locked ? { scale: 0.96 } : {}}
        onClick={save}
        disabled={!ready || locked}
        className={`mt-3 min-h-[48px] w-full rounded-2xl text-[15px] font-black ${saved ? 'bg-emerald-500 text-white' : ready ? 'bg-violet-600 text-white shadow-[0_4px_0_#4c1d95]' : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'}`}
      >
        {saved ? 'Saved in your app! 📒✅' : '💾 Save to my app'}
      </motion.button>
      {!saved && !ready && <p className="mt-1 text-center text-[11.5px] font-bold text-slate-500 dark:text-slate-400">Fill all 3 white boxes.</p>}
    </div>
  );
}

/* ---------------- PLAY: the finished Quiz App ---------------- */

const BUILDERS = [
  { tag: 'HTML', cls: 'bg-orange-500 text-white', did: 'put the buttons on the screen' },
  { tag: 'CSS', cls: 'bg-sky-500 text-white', did: 'made them orange and round' },
  { tag: 'JSON', cls: 'bg-emerald-500 text-white', did: 'kept YOUR question' },
  { tag: 'JS', cls: 'bg-yellow-400 text-slate-900', did: 'checked answers and counted points' },
];

function QuizPlay({ config, isChecked, onSelect }: { config: W2QuizAppConfig; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const questions = useMemo(() => {
    const all = [loadMyQuiz(), ...(config.extra ?? DEFAULT_EXTRA)];
    return all.map(q => ({ ...q, opts: Math.random() < 0.5 ? [q.answer, q.wrong] : [q.wrong, q.answer] }));
  }, [config.extra]);
  const [phase, setPhase] = useState<'start' | 'q' | 'end'>(isChecked ? 'end' : 'start');
  const [i, setI] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);

  const pick = (o: string) => {
    if (picked) return;
    setPicked(o);
    const right = o === questions[i].answer;
    if (right) { setScore(s => s + 10); soundManager.play('correct'); haptic('correct'); }
    else { soundManager.play('incorrect'); haptic('wrong'); }
  };

  const next = () => {
    if (i + 1 < questions.length) { setI(i + 1); setPicked(null); return; }
    setPhase('end');
    confetti({ particleCount: 110, spread: 80, origin: { y: 0.6 } });
    soundManager.play('cheer');
    onSelect(true);
  };

  const q = questions[i];

  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config.levelTag} />

      {/* Phone */}
      <div className="mx-auto w-[260px] rounded-[30px] bg-slate-900 p-2 shadow-xl ring-1 ring-black/20">
        <div className="flex min-h-[330px] flex-col rounded-[24px] bg-amber-50 p-3 text-center">
          <div className="flex items-center justify-between text-[11px] font-black text-amber-800">
            <span>Chikoo Quiz 🦦</span>
            <span className="rounded-full bg-amber-200 px-2 py-0.5">⭐ {score}</span>
          </div>

          {phase === 'start' && (
            <div className="flex flex-1 flex-col items-center justify-center gap-3">
              <img src="/w2/jump.webp" alt="" className="h-24 w-24 object-contain" />
              <p className="text-[17px] font-black text-amber-900">My Quiz App</p>
              <motion.button type="button" whileTap={{ scale: 0.95 }} onClick={() => { setPhase('q'); soundManager.play('pop'); }}
                className="min-h-[46px] rounded-full bg-orange-500 px-7 text-[16px] font-black text-white shadow-[0_4px_0_#c2410c]">
                Start Quiz
              </motion.button>
            </div>
          )}

          {phase === 'q' && (
            <div className="flex flex-1 flex-col justify-center gap-3">
              <p className="text-[11px] font-black uppercase tracking-wider text-amber-700">
                Question {i + 1} of {questions.length}{i === 0 ? ' · YOURS! ✍️' : ''}
              </p>
              <p className="text-[16px] font-black leading-snug text-amber-900">{q.question}</p>
              <div className="flex flex-col gap-2">
                {q.opts.map(o => {
                  const state = !picked ? '' : o === q.answer ? 'bg-emerald-500 shadow-[0_3px_0_#047857]' : o === picked ? 'bg-rose-500 shadow-[0_3px_0_#be123c]' : 'opacity-50';
                  return (
                    <motion.button key={o} type="button" whileTap={!picked ? { scale: 0.96 } : {}} onClick={() => pick(o)}
                      className={`min-h-[44px] rounded-full bg-orange-500 px-3 text-[14px] font-black text-white shadow-[0_3px_0_#c2410c] ${state}`}>
                      {o}
                    </motion.button>
                  );
                })}
              </div>
              {picked && (
                <>
                  <p className="text-[13px] font-black text-amber-900">{picked === q.answer ? 'Right! +10 ⭐' : `Oops! It's ${q.answer}`}</p>
                  <motion.button type="button" whileTap={{ scale: 0.95 }} onClick={next}
                    className="mx-auto min-h-[40px] rounded-full bg-violet-600 px-6 text-[14px] font-black text-white shadow-[0_3px_0_#4c1d95]">
                    {i + 1 < questions.length ? 'Next ➜' : 'Finish 🏁'}
                  </motion.button>
                </>
              )}
            </div>
          )}

          {phase === 'end' && (
            <div className="flex flex-1 flex-col items-center justify-center gap-2">
              <img src="/w2/wow.webp" alt="" className="h-20 w-20 object-contain" />
              <p className="text-[17px] font-black text-amber-900">Score: {score} ⭐</p>
              <p className="text-[13px] font-bold text-amber-800">You built this app! 🎉</p>
            </div>
          )}
        </div>
      </div>

      {phase === 'end' && (
        <div className="mt-3 space-y-1.5">
          <p className="text-center text-[12px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Your 4 builders</p>
          {BUILDERS.map(b => (
            <div key={b.tag} className="flex items-center gap-2 rounded-xl bg-white px-2.5 py-1.5 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
              <span className={`w-12 shrink-0 rounded-md py-0.5 text-center text-[11px] font-black ${b.cls}`}>{b.tag}</span>
              <span className="text-[12.5px] font-bold text-slate-700 dark:text-slate-200">{b.did}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
