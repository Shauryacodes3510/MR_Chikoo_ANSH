import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { W2LevelTag, W2Phone } from './W2Parts';
import {
  FONTS, HEROES, LIMITS, STICKERS, TEMPLATES, THEMES,
  contentProblem, designProblem, findPersonalInfo, footerText, makerProblem, projectStrings,
  renderProjectHtml, templateOf, themeOf, withSamples,
  type W2ProjectData, type W2Template,
} from '../../../features/world2/projectKit';
import { loadMyProject, saveProjectOnly, startProject } from '../../../features/world2/myProject';
import { loadMyQuiz } from '../../../features/world2/myQuiz';

/**
 * World 2 Lesson 1.8 "Ship It!" project maker (type `w2_project_maker`, config key `projectMaker`).
 * Three steps share one draft (localStorage `w2_my_project_v1`):
 *   pick   → choose 1 of 5 templates and fill in the content
 *   design → theme (or a typed colour), font, sticker, title
 *   me     → name, age, hobby, dream (with the personal-info filter)
 * A live phone preview shows the real page (renderProjectHtml in a sandboxed iframe).
 * Calls onSelect(true) once, when the step is valid and the kid taps Done.
 */
export interface W2ProjectMakerConfig {
  step: 'pick' | 'design' | 'me';
  levelTag?: string;
}

const CHIKOO_SAYS: Record<W2ProjectMakerConfig['step'], { img: string; text: string }> = {
  pick: { img: '/w2/think.webp', text: 'What will YOU build? Pick one!' },
  design: { img: '/w2/press.webp', text: 'Make it look like YOU! 🎨' },
  me: { img: '/w2/wave.webp', text: 'Sign your app like an artist! ✍️' },
};

function useDebounced<T>(v: T, ms: number): T {
  const [d, setD] = useState(v);
  useEffect(() => {
    const t = window.setTimeout(() => setD(v), ms);
    return () => window.clearTimeout(t);
  }, [v, ms]);
  return d;
}

export default function W2ProjectMaker({ config, isChecked, onSelect }: {
  config?: W2ProjectMakerConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}) {
  const step = config?.step ?? 'pick';
  const [project, setProject] = useState<W2ProjectData | null>(() => {
    const d = loadMyProject();
    if (d) return d.project;
    return step === 'pick' ? null : startProject('quiz');
  });
  // Step 1 always opens on the 5 template cards, even when a saved draft exists.
  const [picking, setPicking] = useState(step === 'pick');
  const [done, setDone] = useState(false);
  const sent = useRef(false);
  const locked = isChecked || done;

  // Keep the draft saved while the kid types.
  useEffect(() => {
    if (project) saveProjectOnly(project);
  }, [project]);

  const previewSrc = useDebounced(project, 300);
  const doc = useMemo(() => (previewSrc ? renderProjectHtml(withSamples(previewSrc)) : ''), [previewSrc]);

  const update = (fn: (p: W2ProjectData) => W2ProjectData) => setProject(p => (p ? fn(p) : p));

  const problem = !project
    ? 'Pick a template first!'
    : step === 'pick' ? contentProblem(project)
    : step === 'design' ? designProblem(project)
    : makerProblem(project);
  const pii = project ? firstPii(project, step) : null;
  const ready = !!project && !problem && !pii;

  const finish = () => {
    if (!ready || locked || sent.current || !project) return;
    sent.current = true;
    saveProjectOnly(project);
    setDone(true);
    soundManager.play('cheer');
    haptic('complete');
    confetti({ particleCount: 70, spread: 70, origin: { y: 0.7 } });
    onSelect(true);
  };

  const say = CHIKOO_SAYS[step];

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <W2LevelTag text={config?.levelTag} />

      {/* Chikoo */}
      <div className="mb-2 flex items-center gap-2">
        <img src={say.img} alt="Chikoo" className="h-12 w-12 shrink-0 object-contain" />
        <div className="relative rounded-2xl rounded-bl-sm bg-white px-3 py-1.5 text-[13px] font-extrabold text-slate-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700">
          {step === 'pick' && project && !picking ? `${templateOf(project.template).emoji} ${templateOf(project.template).label}! Now fill it in.` : say.text}
        </div>
      </div>

      {step === 'pick' && (picking || !project) && (
        <TemplatePicker
          current={project?.template}
          onPick={t => {
            setProject(p => (p && p.template === t ? p : startProject(t)));
            setPicking(false);
            soundManager.play('pop');
            haptic('tap');
          }}
        />
      )}

      {project && !(step === 'pick' && picking) && (
        <>
          <W2Phone doc={doc} width={200} height={250} scale={0.68} className="mx-auto mb-3" />

          {step === 'pick' && (
            <PickForm
              p={project}
              locked={locked}
              update={update}
              onChangeTemplate={() => { if (!locked) setPicking(true); }}
            />
          )}
          {step === 'design' && <DesignForm p={project} locked={locked} update={update} />}
          {step === 'me' && <MeForm p={project} locked={locked} update={update} />}

          {pii && <p className="mt-2 rounded-xl bg-rose-50 px-3 py-2 text-center text-[12.5px] font-extrabold text-rose-600 ring-1 ring-rose-200 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-900">{pii}</p>}

          <motion.button
            type="button"
            whileTap={ready && !locked ? { scale: 0.96 } : {}}
            onClick={finish}
            disabled={!ready || locked}
            className={`mt-3 min-h-[50px] w-full rounded-2xl text-[16px] font-black ${
              done || isChecked ? 'bg-emerald-500 text-white' : ready ? 'bg-violet-600 text-white shadow-[0_4px_0_#4c1d95]' : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'
            }`}
          >
            {done || isChecked ? 'Saved! ✅' : step === 'me' ? '✍️ Sign my app' : step === 'design' ? '🎨 Done designing' : '✅ Done'}
          </motion.button>
          {!done && !isChecked && problem && (
            <p className="mt-1 text-center text-[12px] font-bold text-slate-500 dark:text-slate-400">{problem}</p>
          )}
        </>
      )}
    </div>
  );
}

/** First personal-info problem in the strings this step edits. */
function firstPii(p: W2ProjectData, step: W2ProjectMakerConfig['step']): string | null {
  const strs = step === 'design' ? [p.title] : step === 'me' ? [p.maker.name, p.maker.age, p.maker.hobby, p.maker.dream] : projectStrings({ ...p, title: '', maker: { name: '', age: '', hobby: '', dream: '' } });
  for (const s of strs) {
    const r = s ? findPersonalInfo(s) : null;
    if (r) return r;
  }
  return null;
}

/* ---------------- shared inputs ---------------- */

function Box({ value, onChange, placeholder, max, locked, label, multiline, inputMode }: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  max: number;
  locked: boolean;
  label?: string;
  multiline?: boolean;
  inputMode?: 'text' | 'numeric';
}) {
  const bad = value ? findPersonalInfo(value) : null;
  const cls = `w-full rounded-xl border-2 bg-white px-2.5 text-[14px] font-bold text-slate-900 outline-none placeholder:font-semibold placeholder:text-slate-400 focus:border-violet-500 dark:bg-slate-900 dark:text-white ${
    bad ? 'border-rose-400' : value.trim() ? 'border-emerald-400' : 'border-slate-200 dark:border-slate-700'
  }`;
  return (
    <label className="block">
      {label && <span className="mb-0.5 block text-[11.5px] font-black uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</span>}
      {multiline ? (
        <textarea value={value} disabled={locked} maxLength={max} rows={3} placeholder={placeholder}
          onChange={e => onChange(e.target.value.replace(/\n/g, ' '))} className={`${cls} resize-none py-2`} />
      ) : (
        <input value={value} disabled={locked} maxLength={max} placeholder={placeholder} inputMode={inputMode}
          onChange={e => onChange(e.target.value)} className={`${cls} min-h-[40px]`} />
      )}
    </label>
  );
}

function Chip({ on, onClick, children, locked, className = '', style }: {
  on: boolean; onClick: () => void; children: ReactNode; locked: boolean; className?: string; style?: CSSProperties;
}) {
  return (
    <motion.button type="button" whileTap={locked ? {} : { scale: 0.92 }} disabled={locked} onClick={onClick} style={style}
      className={`min-h-[36px] rounded-xl border-2 px-2 text-[13px] font-extrabold transition-colors ${
        on ? 'border-violet-500 bg-violet-100 text-violet-800 dark:bg-violet-900/50 dark:text-violet-100' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
      } ${className}`}>
      {children}
    </motion.button>
  );
}

const Section = ({ title, children }: { title: string; children: ReactNode }) => (
  <div className="mb-2.5 rounded-2xl bg-slate-50 p-2.5 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
    <p className="mb-1.5 text-[12px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">{title}</p>
    {children}
  </div>
);

/* ---------------- step 1: pick + content ---------------- */

const CARD_COLORS: Record<W2Template, string> = {
  quiz: 'from-orange-400 to-amber-400',
  fan: 'from-sky-400 to-cyan-400',
  card: 'from-pink-400 to-rose-400',
  tap: 'from-violet-500 to-fuchsia-500',
  me: 'from-emerald-400 to-teal-400',
  home: 'from-blue-500 to-red-500',
};

function TemplatePicker({ onPick, current }: { onPick: (t: W2Template) => void; current?: W2Template }) {
  return (
    <div className="grid grid-cols-1 gap-2">
      {TEMPLATES.filter(t => !t.bossOnly).map((t, i) => (
        <motion.button
          key={t.id}
          type="button"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.06 }}
          whileTap={{ scale: 0.96 }}
          onClick={() => onPick(t.id)}
          className={`relative flex min-h-[64px] items-center gap-3 rounded-2xl bg-gradient-to-r ${CARD_COLORS[t.id]} px-3 py-2 text-left text-white shadow-[0_4px_0_rgba(0,0,0,.18)] ${current === t.id ? 'ring-4 ring-white/80' : ''}`}
        >
          <span className="text-[34px] leading-none drop-shadow">{t.emoji}</span>
          <span className="min-w-0">
            <span className="block text-[16px] font-black leading-tight drop-shadow-sm">{t.label}</span>
            <span className="block text-[12px] font-bold leading-snug opacity-95">{t.blurb}</span>
          </span>
          {current === t.id && (
            <span className="absolute right-2 top-2 rounded-full bg-white px-2 py-0.5 text-[10.5px] font-black text-slate-800 shadow">✏️ Your draft</span>
          )}
        </motion.button>
      ))}
    </div>
  );
}

type Upd = (fn: (p: W2ProjectData) => W2ProjectData) => void;

function PickForm({ p, locked, update, onChangeTemplate }: { p: W2ProjectData; locked: boolean; update: Upd; onChangeTemplate: () => void }) {
  const c: any = p.content;
  const myQ = useMemo(() => loadMyQuiz().question, []);
  const setC = (patch: Record<string, any>) => update(x => ({ ...x, content: { ...x.content, ...patch } }));
  const setArr = (key: string, i: number, v: string) => update(x => {
    const arr = [...(x.content[key] ?? [])];
    arr[i] = v;
    return { ...x, content: { ...x.content, [key]: arr } };
  });

  return (
    <div>
      {!locked && (
        <button type="button" onClick={onChangeTemplate} className="mb-2 min-h-[32px] text-[12px] font-extrabold text-violet-600 underline dark:text-violet-300">
          ↩ Pick a different template
        </button>
      )}

      {p.template === 'quiz' && (
        <>
          <Section title="🧠 Quiz topic">
            <Box value={c.topic ?? ''} onChange={v => setC({ topic: v })} placeholder="e.g. Dinosaurs 🦖" max={LIMITS.topic} locked={locked} />
          </Section>
          {(c.questions ?? []).map((q: any, i: number) => (
            <Section key={i} title={`Question ${i + 1}${i === 0 && q.q && q.q === myQ ? ' · yours from Lesson 6 ✍️' : ''}`}>
              <div className="space-y-1.5">
                <Box value={q.q} placeholder="Your question" max={LIMITS.question} locked={locked}
                  onChange={v => update(x => { const qs = [...x.content.questions]; qs[i] = { ...qs[i], q: v }; return { ...x, content: { ...x.content, questions: qs } }; })} />
                <div className="grid grid-cols-2 gap-1.5">
                  <Box value={q.a} placeholder="✅ Right answer" max={LIMITS.answer} locked={locked}
                    onChange={v => update(x => { const qs = [...x.content.questions]; qs[i] = { ...qs[i], a: v }; return { ...x, content: { ...x.content, questions: qs } }; })} />
                  <Box value={q.w} placeholder="❌ Wrong answer" max={LIMITS.answer} locked={locked}
                    onChange={v => update(x => { const qs = [...x.content.questions]; qs[i] = { ...qs[i], w: v }; return { ...x, content: { ...x.content, questions: qs } }; })} />
                </div>
                {i > 0 && !locked && (
                  <button type="button" className="min-h-[30px] text-[12px] font-extrabold text-rose-500"
                    onClick={() => update(x => ({ ...x, content: { ...x.content, questions: x.content.questions.filter((_: any, k: number) => k !== i) } }))}>
                    🗑 Remove
                  </button>
                )}
              </div>
            </Section>
          ))}
          {(c.questions?.length ?? 0) < LIMITS.maxQuestions && !locked && (
            <button type="button"
              onClick={() => update(x => ({ ...x, content: { ...x.content, questions: [...x.content.questions, { q: '', a: '', w: '' }] } }))}
              className="mb-1 min-h-[40px] w-full rounded-xl border-2 border-dashed border-violet-300 text-[13px] font-black text-violet-600 dark:border-violet-700 dark:text-violet-300">
              ➕ Add a question ({c.questions?.length ?? 0}/{LIMITS.maxQuestions})
            </button>
          )}
        </>
      )}

      {p.template === 'fan' && (
        <>
          <Section title="🐶 Who is it about?">
            <Box value={c.who ?? ''} onChange={v => setC({ who: v })} placeholder="My dog Bruno / Virat Kohli / Football" max={LIMITS.who} locked={locked} />
          </Section>
          <Section title="⭐ 3 fun facts">
            <div className="space-y-1.5">
              {[0, 1, 2].map(i => (
                <Box key={i} value={c.facts?.[i] ?? ''} onChange={v => setArr('facts', i, v)} placeholder={`Fun fact ${i + 1}`} max={LIMITS.fact} locked={locked} />
              ))}
            </div>
          </Section>
          <p className="text-center text-[12px] font-bold text-slate-500 dark:text-slate-400">Your page gets a ❤️ Like button too!</p>
        </>
      )}

      {p.template === 'card' && (
        <>
          <Section title="💌 Who is the card for?">
            <Box value={c.to ?? ''} onChange={v => setC({ to: v })} placeholder="Mum / Dadi / My best friend" max={LIMITS.to} locked={locked} />
          </Section>
          <Section title="✍️ Your message">
            <Box value={c.message ?? ''} onChange={v => setC({ message: v })} placeholder="Happy birthday! You are the best! 🎉" max={LIMITS.message} locked={locked} multiline />
          </Section>
          <p className="text-center text-[12px] font-bold text-slate-500 dark:text-slate-400">Tap the card in the phone → confetti! 🎊</p>
        </>
      )}

      {p.template === 'tap' && (
        <>
          <Section title="🦸 Pick your hero">
            <div className="grid grid-cols-5 gap-1.5">
              {HEROES.map(h => (
                <Chip key={h} on={c.hero === h} locked={locked} onClick={() => setC({ hero: h })} className="text-[22px]">{h}</Chip>
              ))}
            </div>
          </Section>
          <Section title="⏱ How many seconds?">
            <div className="flex flex-wrap gap-1.5">
              {[10, 15, 20, 30, 45, 60].map(n => (
                <Chip key={n} on={c.seconds === n} locked={locked} onClick={() => setC({ seconds: n })} className="min-w-[48px]">{n}s</Chip>
              ))}
            </div>
          </Section>
          <Section title="🎯 Target score to win">
            <div className="flex flex-wrap gap-1.5">
              {[5, 10, 15, 20, 30, 50].map(n => (
                <Chip key={n} on={c.target === n} locked={locked} onClick={() => setC({ target: n })} className="min-w-[48px]">{n}</Chip>
              ))}
            </div>
          </Section>
          <p className="text-center text-[12px] font-bold text-slate-500 dark:text-slate-400">Test it! Tap Play in the phone 🎮</p>
        </>
      )}

      {p.template === 'me' && (
        <>
          <Section title="💖 3 things I love">
            <div className="space-y-1.5">
              {[0, 1, 2].map(i => (
                <Box key={i} value={c.loves?.[i] ?? ''} onChange={v => setArr('loves', i, v)} placeholder={['e.g. Pizza 🍕', 'e.g. Drawing 🎨', 'e.g. My cat 🐱'][i]} max={LIMITS.love} locked={locked} />
              ))}
            </div>
          </Section>
          <p className="text-center text-[12px] font-bold text-slate-500 dark:text-slate-400">Your name, age and dream come in step 3. No secrets! 🔒</p>
        </>
      )}
    </div>
  );
}

/* ---------------- step 2: design ---------------- */

function DesignForm({ p, locked, update }: { p: W2ProjectData; locked: boolean; update: Upd }) {
  const [colorText, setColorText] = useState('');
  const [colorErr, setColorErr] = useState('');

  const applyColor = () => {
    const c = colorText.trim().toLowerCase();
    if (!c) { setColorErr('Type a colour first!'); return; }
    const ok = (/^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/.test(c) || /^[a-z]{3,20}$/.test(c)) && (typeof CSS === 'undefined' || !CSS.supports || CSS.supports('color', c));
    if (!ok) { setColorErr(`The browser doesn't know “${colorText.trim()}”. Try gold, tomato or #ff00aa!`); soundManager.play('incorrect'); return; }
    setColorErr('');
    update(x => ({ ...x, customColor: c }));
    soundManager.play('pop');
  };

  const tmpl = templateOf(p.template);

  return (
    <div>
      <Section title="🏷️ Title">
        <Box value={p.title} onChange={v => update(x => ({ ...x, title: v }))} placeholder={`e.g. Aarav's Dino ${tmpl.label} 🦖`} max={LIMITS.title} locked={locked} />
      </Section>

      <Section title="🎨 Colour theme">
        <div className="grid grid-cols-4 gap-1.5">
          {THEMES.map(t => {
            const on = p.theme === t.id && !p.customColor;
            return (
              <motion.button key={t.id} type="button" disabled={locked} whileTap={locked ? {} : { scale: 0.92 }}
                onClick={() => { update(x => { const { customColor: _drop, ...rest } = x; return { ...rest, theme: t.id }; }); soundManager.play('pop'); }}
                className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-xl border-2 p-1 ${on ? 'border-violet-500 ring-2 ring-violet-300' : 'border-transparent'}`}
                style={{ background: t.bg }}>
                <span className="h-5 w-5 rounded-full shadow" style={{ background: t.accent }} />
                <span className="text-[10px] font-black leading-tight" style={{ color: t.text }}>{t.label}</span>
              </motion.button>
            );
          })}
        </div>
        <div className="mt-2 flex items-center gap-1.5">
          <span className="shrink-0 font-mono text-[12px] font-bold text-sky-600 dark:text-sky-300">color:</span>
          <input value={colorText} disabled={locked} maxLength={20} placeholder="or type a colour"
            onChange={e => { setColorText(e.target.value); setColorErr(''); }}
            onKeyDown={e => { if (e.key === 'Enter') applyColor(); }}
            className="min-h-[38px] min-w-0 flex-1 rounded-xl border-2 border-slate-200 bg-white px-2 font-mono text-[13px] font-bold text-slate-900 outline-none placeholder:font-sans placeholder:text-slate-400 focus:border-violet-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white" />
          <button type="button" disabled={locked} onClick={applyColor}
            className="min-h-[38px] shrink-0 rounded-xl bg-sky-500 px-3 text-[13px] font-black text-white shadow-[0_3px_0_#0369a1]">Use</button>
          {p.customColor && <span className="h-7 w-7 shrink-0 rounded-full ring-2 ring-white shadow" style={{ background: p.customColor }} title={p.customColor} />}
        </div>
        {colorErr && <p className="mt-1 text-[12px] font-bold text-rose-500">{colorErr}</p>}
        {p.customColor && !colorErr && <p className="mt-1 text-[11.5px] font-bold text-slate-500 dark:text-slate-400">Your buttons are now <b>{p.customColor}</b>. Tap a theme to go back.</p>}
      </Section>

      <Section title="🔤 Font">
        <div className="grid grid-cols-2 gap-1.5">
          {FONTS.map(f => (
            <Chip key={f.id} on={p.font === f.id} locked={locked} onClick={() => update(x => ({ ...x, font: f.id }))} style={{ fontFamily: f.css }}>
              Aa {f.label}
            </Chip>
          ))}
        </div>
      </Section>

      <Section title="✨ Sticker">
        <div className="grid grid-cols-10 gap-1">
          {STICKERS.map(s => (
            <button key={s} type="button" disabled={locked} onClick={() => update(x => ({ ...x, sticker: s }))}
              className={`flex h-[32px] items-center justify-center rounded-lg text-[19px] ${p.sticker === s ? 'bg-violet-200 ring-2 ring-violet-500 dark:bg-violet-900' : 'bg-white dark:bg-slate-800'}`}>
              {s}
            </button>
          ))}
        </div>
      </Section>
    </div>
  );
}

/* ---------------- step 3: me ---------------- */

function MeForm({ p, locked, update }: { p: W2ProjectData; locked: boolean; update: Upd }) {
  const setM = (k: keyof W2ProjectData['maker'], v: string) => update(x => ({ ...x, maker: { ...x.maker, [k]: v } }));
  const th = themeOf(p.theme);
  return (
    <div>
      <div className="mb-2.5 flex items-center gap-2 rounded-2xl bg-amber-50 px-3 py-2 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-900">
        <span className="text-[22px]">🔒</span>
        <p className="text-[12.5px] font-extrabold leading-snug text-amber-800 dark:text-amber-200">
          No phone numbers or emails! Keep it safe 🔒<br />
          <span className="font-bold opacity-80">No address, school or links either.</span>
        </p>
      </div>

      <div className="space-y-2">
        <div className="grid grid-cols-[1fr_80px] gap-2">
          <Box label="First name" value={p.maker.name} onChange={v => setM('name', v)} placeholder="e.g. Aarav" max={LIMITS.name} locked={locked} />
          <Box label="Age" value={p.maker.age} onChange={v => setM('age', v.replace(/\D/g, '').slice(0, 2))} placeholder="11" max={2} locked={locked} inputMode="numeric" />
        </div>
        <Box label="I love…" value={p.maker.hobby} onChange={v => setM('hobby', v)} placeholder="e.g. cricket 🏏" max={LIMITS.hobby} locked={locked} />
        <Box label="My dream" value={p.maker.dream} onChange={v => setM('dream', v)} placeholder="e.g. astronaut 🚀" max={LIMITS.dream} locked={locked} />
      </div>

      {/* Footer preview */}
      <p className="mt-2.5 text-center text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Your app's footer 👇</p>
      <AnimatePresence mode="wait">
        <motion.div key={footerText(p.maker)} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }}
          className="mt-1 rounded-xl px-3 py-2 text-center text-[12px] font-bold leading-snug"
          style={{ background: th.bg, color: th.text }}>
          {footerText(p.maker)}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
