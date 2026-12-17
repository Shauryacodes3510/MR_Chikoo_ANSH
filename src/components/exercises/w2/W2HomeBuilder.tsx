import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { W2LevelTag, W2Phone } from './W2Parts';
import {
  FONTS, HOME_EMOJIS, HOME_FEATURES, HOME_PURPOSES, HOME_SECTIONS, LIMITS, STICKERS, THEMES,
  designProblem, findPersonalInfo, footerText, homePlanProblem, homeSectionProblem, makerProblem,
  projectProblem, renderProjectHtml, sanitizeProject, themeOf, withSamples,
  type W2HomeSection, type W2ProjectData,
} from '../../../features/world2/projectKit';
import { HOME_KEY, loadMyProject, saveProjectOnly, startHome } from '../../../features/world2/myProject';

/**
 * World 2 Lesson 1.10 BOSS "Chikoo's Home" (type `w2_home_builder`, config key `homeBuilder`).
 * The kid plans, builds and (with `w2_publish` + draftKey `w2_my_home_v1`) ships Chikoo's own site.
 *   plan  → what it is for (purpose), 3 sections, style (theme / font / sticker), title
 *   build → fill in the 3 sections + tagline, pick 1 interactive feature, sign it (PII filter)
 *   badge → the "Builder" certificate: Unit 1 complete 🏆
 * plan + build share the draft `w2_my_home_v1` (never the 1.8 draft). Live phone preview = renderProjectHtml.
 * Calls onSelect(true) once.
 */
export interface W2HomeBuilderConfig {
  step: 'plan' | 'build' | 'badge';
  levelTag?: string;
}

const BADGES_KEY = 'w2_badges_v1';

function useDebounced<T>(v: T, ms: number): T {
  const [d, setD] = useState(v);
  useEffect(() => {
    const t = window.setTimeout(() => setD(v), ms);
    return () => window.clearTimeout(t);
  }, [v, ms]);
  return d;
}

function loadHome(): W2ProjectData {
  const d = loadMyProject(HOME_KEY);
  if (!d) return startHome();
  const p = d.project;
  if (!p.maker.name) {
    const mine = loadMyProject()?.project.maker; // prefill the maker from the 1.8 project
    if (mine) return { ...p, maker: { ...mine } };
  }
  return p;
}

export default function W2HomeBuilder({ config, isChecked, onSelect }: {
  config?: W2HomeBuilderConfig;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}) {
  const step = config?.step ?? 'plan';
  if (step === 'badge') return <BadgeStep levelTag={config?.levelTag} isChecked={isChecked} onSelect={onSelect} />;
  return <MakeStep step={step} levelTag={config?.levelTag} isChecked={isChecked} onSelect={onSelect} />;
}

/* ================================================================== */
/* plan + build                                                        */
/* ================================================================== */

type Upd = (fn: (p: W2ProjectData) => W2ProjectData) => void;

function MakeStep({ step, levelTag, isChecked, onSelect }: {
  step: 'plan' | 'build';
  levelTag?: string;
  isChecked: boolean;
  onSelect: (ok: boolean) => void;
}) {
  const [project, setProject] = useState<W2ProjectData>(loadHome);
  const [done, setDone] = useState(false);
  const sent = useRef(false);
  const locked = isChecked || done;

  useEffect(() => { saveProjectOnly(project, HOME_KEY); }, [project]);

  const previewSrc = useDebounced(project, 300);
  const doc = useMemo(() => renderProjectHtml(withSamples(previewSrc), { assetBase: window.location.origin }), [previewSrc]);
  const update: Upd = fn => setProject(p => fn(p));

  const planIssue = homePlanProblem(project) ?? designProblem(project) ?? (project.title ? findPersonalInfo(project.title) : null);
  const problem = step === 'plan'
    ? planIssue
    : projectProblem(sanitizeProject(project)) ?? firstPii(project);
  const ready = !problem;

  const finish = () => {
    if (!ready || locked || sent.current) return;
    sent.current = true;
    saveProjectOnly(project, HOME_KEY);
    setDone(true);
    soundManager.play('cheer');
    haptic('complete');
    confetti({ particleCount: 90, spread: 80, origin: { y: 0.7 } });
    onSelect(true);
  };

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <W2LevelTag text={levelTag} />

      <div className="mb-2 flex items-center gap-2">
        <motion.img src={step === 'plan' ? '/w2/think.webp' : '/w2/press.webp'} alt="Chikoo" className="h-12 w-12 shrink-0 object-contain"
          animate={{ rotate: [0, -6, 6, 0] }} transition={{ type: 'tween', duration: 1.2, repeat: Infinity, repeatDelay: 1.5 }} />
        <div className="rounded-2xl rounded-bl-sm bg-white px-3 py-1.5 text-[13px] font-extrabold text-slate-700 shadow-sm ring-1 ring-slate-200 dark:bg-slate-800 dark:text-slate-100 dark:ring-slate-700">
          {step === 'plan' ? 'Boss time! Plan MY home first 🏠📝' : 'Now BUILD it! Fill every part ✍️'}
        </div>
      </div>

      <W2Phone doc={doc} width={210} height={280} scale={0.62} className="mx-auto mb-1" />
      <p className="mb-2.5 text-center text-[11.5px] font-bold text-slate-500 dark:text-slate-400">👆 It's live! Tap the tabs and buttons in the phone.</p>

      {step === 'plan' ? (
        <PlanForm p={project} locked={locked} update={update} />
      ) : (
        <BuildForm p={project} locked={locked} update={update} needPlan={!!planIssue} />
      )}

      <motion.button
        type="button"
        whileTap={ready && !locked ? { scale: 0.96 } : {}}
        onClick={finish}
        disabled={!ready || locked}
        className={`mt-3 min-h-[52px] w-full rounded-2xl text-[16px] font-black ${
          done || isChecked ? 'bg-emerald-500 text-white' : ready ? 'bg-gradient-to-r from-blue-600 to-red-500 text-white shadow-[0_4px_0_#1e3a8a]' : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'
        }`}
      >
        {done || isChecked ? 'Saved! ✅' : step === 'plan' ? '📝 Plan done!' : '🏗️ Build done!'}
      </motion.button>
      {!done && !isChecked && problem && (
        <p className="mt-1 text-center text-[12px] font-bold text-slate-500 dark:text-slate-400">{problem}</p>
      )}
    </div>
  );
}

/** Personal info in the raw draft (before sanitizing), so the kid sees the red box right away. */
function firstPii(p: W2ProjectData): string | null {
  const m = p.maker;
  for (const s of [p.title, m.name, m.hobby, m.dream]) {
    const r = s ? findPersonalInfo(s) : null;
    if (r) return r;
  }
  return null;
}

/* ---------------- small inputs ---------------- */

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
  const cls = `w-full rounded-xl border-2 bg-white px-2.5 text-[14px] font-bold text-slate-900 outline-none placeholder:font-semibold placeholder:text-slate-400 focus:border-blue-500 dark:bg-slate-900 dark:text-white ${
    bad ? 'border-rose-400' : value.trim() ? 'border-emerald-400' : 'border-slate-200 dark:border-slate-700'
  }`;
  return (
    <label className="block">
      {label && <span className="mb-0.5 block text-[11.5px] font-black uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</span>}
      {multiline ? (
        <textarea value={value} disabled={locked} maxLength={max} rows={2} placeholder={placeholder}
          onChange={e => onChange(e.target.value.replace(/\n/g, ' '))} className={`${cls} resize-none py-2`} />
      ) : (
        <input value={value} disabled={locked} maxLength={max} placeholder={placeholder} inputMode={inputMode}
          onChange={e => onChange(e.target.value)} className={`${cls} min-h-[40px]`} />
      )}
      {bad && <span className="mt-0.5 block text-[11.5px] font-extrabold text-rose-500">{bad}</span>}
    </label>
  );
}

function Chip({ on, onClick, children, locked, className = '', style }: {
  on: boolean; onClick: () => void; children: ReactNode; locked: boolean; className?: string; style?: CSSProperties;
}) {
  return (
    <motion.button type="button" whileTap={locked ? {} : { scale: 0.92 }} disabled={locked} onClick={onClick} style={style}
      className={`relative min-h-[38px] rounded-xl border-2 px-2 text-[13px] font-extrabold transition-colors ${
        on ? 'border-blue-500 bg-blue-100 text-blue-900 dark:bg-blue-900/50 dark:text-blue-100' : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
      } ${className}`}>
      {children}
    </motion.button>
  );
}

function Section({ title, children, done }: { title: string; children: ReactNode; done?: boolean }) {
  return (
    <div className={`mb-2.5 rounded-2xl p-2.5 ring-1 ${done ? 'bg-emerald-50 ring-emerald-200 dark:bg-emerald-950/30 dark:ring-emerald-900' : 'bg-slate-50 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700'}`}>
      <p className="mb-1.5 flex items-center justify-between text-[12px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">
        <span>{title}</span>{done && <span className="text-emerald-600 dark:text-emerald-400">✅</span>}
      </p>
      {children}
    </div>
  );
}

/* ---------------- plan pieces ---------------- */

function PurposePicker({ p, locked, update }: { p: W2ProjectData; locked: boolean; update: Upd }) {
  const c: any = p.content;
  return (
    <Section title="🎯 What is my home for?" done={!!c.purpose}>
      <div className="grid grid-cols-2 gap-1.5">
        {HOME_PURPOSES.map(o => (
          <Chip key={o.id} on={c.purpose === o.id} locked={locked}
            onClick={() => { update(x => ({ ...x, content: { ...x.content, purpose: o.id } })); soundManager.play('pop'); }}>
            {o.emoji} {o.label}
          </Chip>
        ))}
      </div>
    </Section>
  );
}

function SectionPicker({ p, locked, update }: { p: W2ProjectData; locked: boolean; update: Upd }) {
  const secs: W2HomeSection[] = (p.content as any).sections ?? [];
  const [warn, setWarn] = useState(false);
  const toggle = (id: W2HomeSection) => {
    if (secs.includes(id)) {
      update(x => ({ ...x, content: { ...x.content, sections: secs.filter(s => s !== id) } }));
      soundManager.play('click');
      setWarn(false);
      return;
    }
    if (secs.length >= 3) {
      setWarn(true);
      soundManager.play('incorrect');
      haptic('wrong');
      return;
    }
    update(x => ({ ...x, content: { ...x.content, sections: [...secs, id] } }));
    soundManager.play('pop');
    haptic('tap');
  };
  return (
    <Section title={`🧩 Pick 3 screens (${secs.length}/3)`} done={secs.length === 3}>
      <div className="grid grid-cols-2 gap-1.5">
        {HOME_SECTIONS.map(s => {
          const n = secs.indexOf(s.id);
          return (
            <Chip key={s.id} on={n >= 0} locked={locked} onClick={() => toggle(s.id)} className="flex flex-col items-start py-1 text-left">
              <span>{s.emoji} {s.label}</span>
              <span className="text-[10.5px] font-bold opacity-70">{s.blurb}</span>
              {n >= 0 && (
                <span className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[11px] font-black text-white shadow">{n + 1}</span>
              )}
            </Chip>
          );
        })}
      </div>
      {warn && <p className="mt-1.5 text-[12px] font-extrabold text-rose-500">Only 3! Tap one to remove it first.</p>}
      {!warn && <p className="mt-1.5 text-[11.5px] font-bold text-slate-500 dark:text-slate-400">The numbers are the order of the tabs.</p>}
    </Section>
  );
}

function TitleBox({ p, locked, update }: { p: W2ProjectData; locked: boolean; update: Upd }) {
  return (
    <Section title="🏷️ Title" done={!designProblem(p)}>
      <Box value={p.title} onChange={v => update(x => ({ ...x, title: v }))} placeholder="e.g. Chikoo's Cosy Home 🏠" max={LIMITS.title} locked={locked} />
    </Section>
  );
}

function PlanForm({ p, locked, update }: { p: W2ProjectData; locked: boolean; update: Upd }) {
  return (
    <div>
      <PurposePicker p={p} locked={locked} update={update} />
      <SectionPicker p={p} locked={locked} update={update} />

      <Section title="🎨 Style">
        <div className="grid grid-cols-4 gap-1.5">
          {THEMES.map(t => {
            const on = p.theme === t.id && !p.customColor;
            return (
              <motion.button key={t.id} type="button" disabled={locked} whileTap={locked ? {} : { scale: 0.92 }}
                onClick={() => { update(x => { const { customColor: _drop, ...rest } = x; return { ...rest, theme: t.id }; }); soundManager.play('pop'); }}
                className={`flex min-h-[50px] flex-col items-center justify-center gap-0.5 rounded-xl border-2 p-1 ${on ? 'border-blue-500 ring-2 ring-blue-300' : 'border-transparent'}`}
                style={{ background: t.bg }}>
                <span className="h-5 w-5 rounded-full shadow" style={{ background: t.accent }} />
                <span className="text-[10px] font-black leading-tight" style={{ color: t.text }}>{t.label}</span>
              </motion.button>
            );
          })}
        </div>
        <div className="mt-2 grid grid-cols-4 gap-1.5">
          {FONTS.map(f => (
            <Chip key={f.id} on={p.font === f.id} locked={locked} onClick={() => update(x => ({ ...x, font: f.id }))} style={{ fontFamily: f.css }} className="text-[12px]">
              Aa {f.label}
            </Chip>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-10 gap-1">
          {STICKERS.map(s => (
            <button key={s} type="button" disabled={locked} onClick={() => update(x => ({ ...x, sticker: s }))}
              className={`flex h-[32px] items-center justify-center rounded-lg text-[19px] ${p.sticker === s ? 'bg-blue-200 ring-2 ring-blue-500 dark:bg-blue-900' : 'bg-white dark:bg-slate-800'}`}>
              {s}
            </button>
          ))}
        </div>
      </Section>

      <TitleBox p={p} locked={locked} update={update} />
    </div>
  );
}

/* ---------------- build ---------------- */

const FAV_HINTS = ['e.g. Fish 🐟', 'e.g. Music 🎧', 'e.g. Swimming 🏊'];
const FACT_HINTS = ['e.g. Otters hold hands when they sleep 🤝', 'e.g. Chikoo loves bugs… in code! 🐞', 'e.g. Otters have a favourite rock 🪨'];

function BuildForm({ p, locked, update, needPlan }: { p: W2ProjectData; locked: boolean; update: Upd; needPlan: boolean }) {
  const c: any = p.content;
  const secs: W2HomeSection[] = c.sections ?? [];
  const setC = (patch: Record<string, any>) => update(x => ({ ...x, content: { ...x.content, ...patch } }));
  const setArr = (key: string, i: number, v: string) => update(x => {
    const arr = [...(x.content[key] ?? ['', '', ''])];
    arr[i] = v;
    return { ...x, content: { ...x.content, [key]: arr } };
  });
  const setM = (k: keyof W2ProjectData['maker'], v: string) => update(x => ({ ...x, maker: { ...x.maker, [k]: v } }));
  const th = themeOf(p.theme);
  const emojis: string[] = c.emojis ?? [];
  const info = (s: W2HomeSection) => HOME_SECTIONS.find(x => x.id === s)!;

  return (
    <div>
      {needPlan && (
        <>
          <p className="mb-1.5 text-center text-[12px] font-extrabold text-amber-600 dark:text-amber-300">Finish the plan first 👇</p>
          <PurposePicker p={p} locked={locked} update={update} />
          <SectionPicker p={p} locked={locked} update={update} />
          <TitleBox p={p} locked={locked} update={update} />
        </>
      )}

      <Section title="💬 Chikoo's tagline" done={(c.tagline ?? '').trim().length >= 3}>
        <Box value={c.tagline ?? ''} onChange={v => setC({ tagline: v })} placeholder="e.g. Welcome to my cosy home! 🏠" max={LIMITS.tagline} locked={locked} />
      </Section>

      {secs.map((s, i) => {
        const inf = info(s);
        const ok = !homeSectionProblem(c, s);
        const title = `${i + 1} · ${inf.emoji} ${inf.label}`;
        return (
          <Section key={s} title={title} done={ok}>
            {s === 'about' && (
              <Box value={c.about ?? ''} onChange={v => setC({ about: v })} placeholder="e.g. Chikoo is a blue otter who loves to code! 💙" max={LIMITS.about} locked={locked} multiline />
            )}
            {s === 'favs' && (
              <div className="space-y-1.5">
                {[0, 1, 2].map(k => (
                  <Box key={k} value={c.favs?.[k] ?? ''} onChange={v => setArr('favs', k, v)} placeholder={FAV_HINTS[k]} max={LIMITS.fav} locked={locked} />
                ))}
              </div>
            )}
            {s === 'facts' && (
              <div className="space-y-1.5">
                {[0, 1, 2].map(k => (
                  <Box key={k} value={c.facts?.[k] ?? ''} onChange={v => setArr('facts', k, v)} placeholder={FACT_HINTS[k]} max={LIMITS.fact} locked={locked} />
                ))}
              </div>
            )}
            {s === 'quiz' && (
              <div className="space-y-1.5">
                <Box value={c.quiz?.q ?? ''} placeholder="Your question about Chikoo" max={LIMITS.question} locked={locked}
                  onChange={v => setC({ quiz: { ...(c.quiz ?? { q: '', a: '', w: '' }), q: v } })} />
                <div className="grid grid-cols-2 gap-1.5">
                  <Box value={c.quiz?.a ?? ''} placeholder="✅ Right answer" max={LIMITS.answer} locked={locked}
                    onChange={v => setC({ quiz: { ...(c.quiz ?? { q: '', a: '', w: '' }), a: v } })} />
                  <Box value={c.quiz?.w ?? ''} placeholder="❌ Wrong answer" max={LIMITS.answer} locked={locked}
                    onChange={v => setC({ quiz: { ...(c.quiz ?? { q: '', a: '', w: '' }), w: v } })} />
                </div>
              </div>
            )}
            {s === 'emojis' && (
              <>
                <div className="grid grid-cols-8 gap-1">
                  {HOME_EMOJIS.map(e => {
                    const on = emojis.includes(e);
                    return (
                      <button key={e} type="button" disabled={locked}
                        onClick={() => {
                          if (on) setC({ emojis: emojis.filter(x => x !== e) });
                          else if (emojis.length < LIMITS.maxEmojis) { setC({ emojis: [...emojis, e] }); soundManager.play('pop'); }
                          else soundManager.play('incorrect');
                        }}
                        className={`flex h-[36px] items-center justify-center rounded-lg text-[20px] ${on ? 'bg-blue-200 ring-2 ring-blue-500 dark:bg-blue-900' : 'bg-white dark:bg-slate-800'}`}>
                        {e}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-[11.5px] font-bold text-slate-500 dark:text-slate-400">{emojis.length}/{LIMITS.maxEmojis} picked (at least {LIMITS.minEmojis})</p>
              </>
            )}
            {(s === 'tap' || s === 'hi') && (
              <p className="text-[12.5px] font-bold text-slate-600 dark:text-slate-300">
                Nothing to type, it's ready! Tap the <b>{inf.label}</b> tab in the phone to test it. 🧪
              </p>
            )}
          </Section>
        );
      })}

      <Section title="✨ 1 interactive feature (JS!)" done={!!c.feature}>
        <div className="grid grid-cols-2 gap-1.5">
          {HOME_FEATURES.map(f => (
            <Chip key={f.id} on={c.feature === f.id} locked={locked} className="flex flex-col items-start py-1 text-left"
              onClick={() => { setC({ feature: f.id }); soundManager.play('pop'); haptic('tap'); }}>
              <span>{f.emoji} {f.label}</span>
              <span className="text-[10.5px] font-bold opacity-70">{f.blurb}</span>
            </Chip>
          ))}
        </div>
        <p className="mt-1.5 text-[11.5px] font-bold text-slate-500 dark:text-slate-400">It sits under Chikoo. Test it in the phone! 👆</p>
      </Section>

      <Section title="✍️ Sign it" done={!makerProblem(p)}>
        <div className="mb-2 flex items-center gap-2 rounded-xl bg-amber-50 px-2.5 py-1.5 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-900">
          <span className="text-[18px]">🔒</span>
          <p className="text-[11.5px] font-extrabold leading-snug text-amber-800 dark:text-amber-200">No phone numbers, emails, address, school or links!</p>
        </div>
        <div className="space-y-1.5">
          <div className="grid grid-cols-[1fr_76px] gap-2">
            <Box label="First name" value={p.maker.name} onChange={v => setM('name', v)} placeholder="e.g. Aarav" max={LIMITS.name} locked={locked} />
            <Box label="Age" value={p.maker.age} onChange={v => setM('age', v.replace(/\D/g, '').slice(0, 2))} placeholder="11" max={2} locked={locked} inputMode="numeric" />
          </div>
          <Box label="I love…" value={p.maker.hobby} onChange={v => setM('hobby', v)} placeholder="e.g. cricket 🏏" max={LIMITS.hobby} locked={locked} />
          <Box label="My dream" value={p.maker.dream} onChange={v => setM('dream', v)} placeholder="e.g. astronaut 🚀" max={LIMITS.dream} locked={locked} />
        </div>
        <div className="mt-2 rounded-xl px-3 py-2 text-center text-[11.5px] font-bold leading-snug" style={{ background: th.bg, color: th.text }}>
          {footerText(p.maker)}
        </div>
      </Section>
    </div>
  );
}

/* ================================================================== */
/* badge                                                               */
/* ================================================================== */

const POWERS = [
  { emoji: '🗣️', text: 'Prompt like a pro' },
  { emoji: '🎨', text: 'Design with CSS' },
  { emoji: '🧠', text: 'Make it alive with JS' },
  { emoji: '🐞', text: 'Hunt and fix bugs' },
  { emoji: '🚀', text: 'Ship it with a real link' },
];

function BadgeStep({ levelTag, isChecked, onSelect }: { levelTag?: string; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const draft = useMemo(() => loadMyProject(HOME_KEY), []);
  const name = draft?.project.maker.name || loadMyProject()?.project.maker.name || 'Builder';
  const title = draft?.project.title || "Chikoo's Home 🏠";
  const url = draft?.url;
  const [claimed, setClaimed] = useState(isChecked);
  const sent = useRef(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(t => window.clearTimeout(t)), []);

  const claim = () => {
    if (sent.current || isChecked) return;
    sent.current = true;
    setClaimed(true);
    try {
      const raw = JSON.parse(localStorage.getItem(BADGES_KEY) || '[]');
      const list: string[] = Array.isArray(raw) ? raw.filter((x: unknown) => typeof x === 'string') : [];
      if (!list.includes('builder')) localStorage.setItem(BADGES_KEY, JSON.stringify([...list, 'builder']));
    } catch { /* private mode */ }
    soundManager.play('cheer');
    haptic('complete');
    confetti({ particleCount: 160, spread: 110, origin: { y: 0.5 }, colors: ['#facc15', '#f59e0b', '#3b82f6', '#ef4444', '#ffffff'] });
    timers.current.push(window.setTimeout(() => confetti({ particleCount: 90, angle: 60, spread: 70, origin: { x: 0, y: 0.7 } }), 250));
    timers.current.push(window.setTimeout(() => confetti({ particleCount: 90, angle: 120, spread: 70, origin: { x: 1, y: 0.7 } }), 450));
    timers.current.push(window.setTimeout(() => onSelect(true), 900));
  };

  return (
    <div className="mx-auto flex w-full max-w-[400px] flex-col items-center select-none">
      <W2LevelTag text={levelTag} />

      {/* The badge */}
      <div className="relative mb-1 mt-1 flex h-[150px] w-full items-center justify-center">
        <motion.div
          className="absolute h-[150px] w-[150px] rounded-full"
          style={{ background: 'conic-gradient(from 0deg, #fde68a, #f59e0b, #fde68a, #fbbf24, #fde68a)' }}
          animate={{ rotate: 360 }}
          transition={{ type: 'tween', ease: 'linear', duration: 8, repeat: Infinity }}
        />
        <motion.div
          initial={{ scale: 0.3, rotate: -20, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 220, damping: 13 }}
          className="relative flex h-[124px] w-[124px] flex-col items-center justify-center rounded-full bg-gradient-to-b from-amber-300 to-amber-500 shadow-[0_6px_0_#b45309] ring-4 ring-white dark:ring-slate-900"
        >
          <span className="text-[44px] leading-none drop-shadow">🏆</span>
          <span className="mt-1 text-[15px] font-black tracking-[0.18em] text-amber-900">BUILDER</span>
        </motion.div>
        <motion.img src="/w2/jump.webp" alt="Chikoo" className="absolute bottom-[-6px] right-0 h-[96px] w-auto object-contain"
          animate={{ y: [0, -10, 0] }} transition={{ type: 'tween', duration: 0.9, repeat: Infinity, repeatDelay: 0.4 }} />
      </div>

      {/* The certificate */}
      <div className="mt-2 w-full rounded-3xl bg-gradient-to-br from-blue-600 via-violet-500 to-red-500 p-[3px] shadow-lg">
        <div className="rounded-[21px] bg-white px-3 py-3 text-center dark:bg-slate-900">
          <p className="text-[10.5px] font-black uppercase tracking-[0.25em] text-slate-400">Unit 1 complete</p>
          <p className="mt-0.5 text-[20px] font-black leading-tight text-slate-800 dark:text-white">{name} is a Builder! 🎉</p>
          <p className="mt-0.5 text-[12.5px] font-bold text-slate-500 dark:text-slate-400">
            Planned, built, fixed and shipped <span className="text-blue-600 dark:text-blue-300">“{title}”</span>
          </p>
          <div className="mt-2 grid grid-cols-1 gap-1 text-left">
            {POWERS.map((pw, i) => (
              <motion.div key={pw.text} initial={{ opacity: 0, x: -14 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 + i * 0.18 }}
                className="flex min-h-[30px] items-center gap-2 rounded-xl bg-slate-50 px-2.5 text-[13px] font-extrabold text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <span className="text-[16px]">{pw.emoji}</span>
                <span className="flex-1">{pw.text}</span>
                <span className="text-emerald-500">✅</span>
              </motion.div>
            ))}
          </div>
          {url && (
            <a href={url} target="_blank" rel="noopener noreferrer"
              className="mt-2 flex min-h-[36px] items-center justify-center gap-1 truncate rounded-xl bg-blue-50 px-2 font-mono text-[12.5px] font-black text-blue-700 ring-1 ring-blue-200 dark:bg-blue-950/40 dark:text-blue-300 dark:ring-blue-900">
              🔗 {url.replace(/^https?:\/\//, '')}
            </a>
          )}
          <p className="mt-2 text-[12px] font-extrabold text-slate-600 dark:text-slate-300">🖥️ Chikoo's FACE is fully ON. Next: his BRAIN! 🧠</p>
        </div>
      </div>

      <div className="mt-3 h-[60px] w-full">
        <AnimatePresence mode="wait">
          {!claimed ? (
            <motion.button key="claim" type="button" onClick={claim}
              exit={{ opacity: 0, scale: 0.9 }}
              animate={{ scale: [1, 1.05, 1] }}
              transition={{ type: 'tween', duration: 1.1, repeat: Infinity }}
              className="min-h-[56px] w-full rounded-2xl bg-gradient-to-r from-amber-400 to-orange-500 text-[18px] font-black text-white shadow-[0_5px_0_#b45309]">
              🏆 Claim my Builder badge
            </motion.button>
          ) : (
            <motion.p key="ok" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
              className="text-center text-[16px] font-black text-emerald-600 dark:text-emerald-400">
              Badge claimed! You're a real Builder 🦦💙
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
