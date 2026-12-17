import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { W2LevelTag, W2Phone } from './W2Parts';
import {
  HOME_EMOJIS, HOME_FEATURES, HOME_PURPOSES, HOME_SECTIONS, LIMITS, THEMES,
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

  // Fixed at mount, so the card list does not jump when the plan becomes complete.
  const [needPlanAtStart] = useState(() => !!planIssue);
  const cards = step === 'plan'
    ? planCards(project, locked, update)
    : [...(needPlanAtStart ? planCards(project, locked, update) : []), ...buildCards(project, locked, update)];
  const [idx, setIdx] = useState(0);
  const at = Math.min(idx, cards.length - 1);
  const card = cards[at];
  const last = at === cards.length - 1;
  const go = (d: number) => { setIdx(i => Math.max(0, Math.min(cards.length - 1, i + d))); soundManager.play('click'); };

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <W2LevelTag text={levelTag} />

      <W2Phone doc={doc} width={190} height={250} scale={0.56} className="mx-auto mb-2" />

      <div className="mb-2 flex items-center justify-center gap-1.5">
        {cards.map((c, i) => (
          <span key={c.key} className={`h-2 rounded-full transition-all ${i === at ? 'w-6 bg-blue-600' : c.done ? 'w-2 bg-emerald-500' : 'w-2 bg-slate-300 dark:bg-slate-600'}`} />
        ))}
      </div>

      <AnimatePresence initial={false}>
        <motion.div key={card.key} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ type: 'tween', duration: 0.2 }}
          className="rounded-2xl bg-slate-50 p-3 ring-1 ring-slate-200 dark:bg-slate-800/60 dark:ring-slate-700">
          <div className="mb-2 flex items-start gap-2">
            <img src={card.pose ?? (step === 'plan' ? '/w2/think.webp' : '/w2/press.webp')} alt="Chikoo" className="h-11 w-11 shrink-0 object-contain" />
            <div>
              <p className="text-[11px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-300">Step {at + 1} of {cards.length}</p>
              <p className="text-[16px] font-black leading-snug text-slate-800 dark:text-white">{card.title}</p>
              {card.help && <p className="text-[12.5px] font-bold leading-snug text-slate-500 dark:text-slate-400">{card.help}</p>}
            </div>
          </div>
          {card.body}
        </motion.div>
      </AnimatePresence>

      <div className="mt-3 flex gap-2">
        {at > 0 && (
          <button type="button" onClick={() => go(-1)} className="min-h-[52px] rounded-2xl bg-slate-200 px-4 text-[15px] font-black text-slate-600 dark:bg-slate-700 dark:text-slate-200">←</button>
        )}
        {!last ? (
          <motion.button type="button" whileTap={card.done ? { scale: 0.96 } : {}} onClick={() => card.done && go(1)} disabled={!card.done}
            className={`min-h-[52px] flex-1 rounded-2xl text-[16px] font-black ${card.done ? 'bg-blue-600 text-white shadow-[0_4px_0_#1e3a8a]' : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'}`}>
            Next →
          </motion.button>
        ) : (
          <motion.button
            type="button"
            whileTap={ready && !locked ? { scale: 0.96 } : {}}
            onClick={finish}
            disabled={!ready || locked}
            className={`min-h-[52px] flex-1 rounded-2xl text-[16px] font-black ${
              done || isChecked ? 'bg-emerald-500 text-white' : ready ? 'bg-gradient-to-r from-blue-600 to-red-500 text-white shadow-[0_4px_0_#1e3a8a]' : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'
            }`}
          >
            {done || isChecked ? 'Saved! ✅' : step === 'plan' ? '📝 Plan done!' : '🏗️ Build done!'}
          </motion.button>
        )}
      </div>
      {!done && !isChecked && (last ? problem : !card.done && card.need) && (
        <p className="mt-1 text-center text-[12px] font-bold text-slate-500 dark:text-slate-400">{last ? problem : card.need}</p>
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

/* ---------------- plan pieces ---------------- */

function PurposePicker({ p, locked, update }: { p: W2ProjectData; locked: boolean; update: Upd }) {
  const c: any = p.content;
  return (
    <div>
      <div className="grid grid-cols-2 gap-1.5">
        {HOME_PURPOSES.map(o => (
          <Chip key={o.id} on={c.purpose === o.id} locked={locked}
            onClick={() => { update(x => ({ ...x, content: { ...x.content, purpose: o.id } })); soundManager.play('pop'); }}>
            {o.emoji} {o.label}
          </Chip>
        ))}
      </div>
    </div>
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
    <div>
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
      {!warn && <p className="mt-1.5 text-[11.5px] font-bold text-slate-500 dark:text-slate-400">Picked {secs.length}/3. Tap again to remove.</p>}
    </div>
  );
}

function TitleBox({ p, locked, update }: { p: W2ProjectData; locked: boolean; update: Upd }) {
  return (
    <div>
      <Box value={p.title} onChange={v => update(x => ({ ...x, title: v }))} placeholder="Type a name…" max={LIMITS.title} locked={locked} />
      <Ideas ideas={["Chikoo's Cosy Home 🏠", "Chikoo's Space Base 🚀", 'Otter Island 🌊']} onPick={v => update(x => ({ ...x, title: v }))} locked={locked} />
    </div>
  );
}

type Card = { key: string; title: string; help?: string; done: boolean; need?: string; body: ReactNode; pose?: string };

function planCards(p: W2ProjectData, locked: boolean, update: Upd): Card[] {
  const c: any = p.content;
  const secs: string[] = c.sections ?? [];
  return [
    { key: 'purpose', title: "What is Chikoo's home for? 🏠", help: 'Pick one.', done: !!c.purpose, need: 'Tap one card.',
      body: <PurposePicker p={p} locked={locked} update={update} /> },
    { key: 'sections', title: 'Pick 3 pages for it 🧩', help: 'They become tabs in the phone.', done: secs.length === 3, need: `Pick 3 pages (${secs.length}/3).`,
      body: <SectionPicker p={p} locked={locked} update={update} /> },
    { key: 'colour', title: 'Pick the colours 🎨', help: 'Watch the phone change!', done: true,
      body: <ThemePicker p={p} locked={locked} update={update} /> },
    { key: 'title', title: 'Give it a name 🏷️', help: 'Type a name, or tap an idea.', done: !designProblem(p), need: 'Type a name (3+ letters).',
      body: <TitleBox p={p} locked={locked} update={update} /> },
  ];
}

function ThemePicker({ p, locked, update }: { p: W2ProjectData; locked: boolean; update: Upd }) {
  return (
    <div className="grid grid-cols-4 gap-1.5">
      {THEMES.map(t => {
        const on = p.theme === t.id && !p.customColor;
        return (
          <motion.button key={t.id} type="button" disabled={locked} whileTap={locked ? {} : { scale: 0.92 }}
            onClick={() => { update(x => { const { customColor: _drop, ...rest } = x; return { ...rest, theme: t.id }; }); soundManager.play('pop'); }}
            className={`flex min-h-[54px] flex-col items-center justify-center gap-0.5 rounded-xl border-2 p-1 ${on ? 'border-blue-500 ring-2 ring-blue-300' : 'border-transparent'}`}
            style={{ background: t.bg }}>
            <span className="h-5 w-5 rounded-full shadow" style={{ background: t.accent }} />
            <span className="text-[10px] font-black leading-tight" style={{ color: t.text }}>{t.label}</span>
          </motion.button>
        );
      })}
    </div>
  );
}

/** Tap-to-use example ideas, so kids are never stuck on an empty box. */
function Ideas({ ideas, onPick, locked }: { ideas: string[]; onPick: (v: string) => void; locked: boolean }) {
  return (
    <div className="mt-1.5 flex flex-wrap gap-1">
      <span className="self-center text-[11px] font-black text-slate-400">💡 Ideas:</span>
      {ideas.map(i => (
        <button key={i} type="button" disabled={locked} onClick={() => { onPick(i); soundManager.play('pop'); }}
          className="min-h-[30px] rounded-full bg-amber-100 px-2.5 text-[12px] font-extrabold text-amber-800 dark:bg-amber-900/40 dark:text-amber-200">{i}</button>
      ))}
    </div>
  );
}

/* ---------------- build ---------------- */


const FAV_IDEAS = ['Fish 🐟', 'Music 🎧', 'Swimming 🏊', 'Coding 💻', 'Rockets 🚀'];
const FACT_IDEAS = ['Otters hold hands when they sleep 🤝', 'Otters have a favourite rock 🪨', 'Chikoo loves bugs… in code! 🐞', 'Otters can hold their breath for 4 minutes!'];

function buildCards(p: W2ProjectData, locked: boolean, update: Upd): Card[] {
  const c: any = p.content;
  const secs: W2HomeSection[] = c.sections ?? [];
  const setC = (patch: Record<string, any>) => update(x => ({ ...x, content: { ...x.content, ...patch } }));
  const setArr = (key: string, i: number, v: string) => update(x => {
    const arr = [...(x.content[key] ?? ['', '', ''])];
    arr[i] = v;
    return { ...x, content: { ...x.content, [key]: arr } };
  });
  /** Put an idea into the first empty box of a 3-box list. */
  const fillNext = (key: string, v: string) => update(x => {
    const arr = [...(x.content[key] ?? ['', '', ''])];
    const i = arr.findIndex((s: string) => !s || !s.trim());
    arr[i < 0 ? 2 : i] = v;
    return { ...x, content: { ...x.content, [key]: arr } };
  });
  const setM = (k: keyof W2ProjectData['maker'], v: string) => update(x => ({ ...x, maker: { ...x.maker, [k]: v } }));
  const th = themeOf(p.theme);
  const emojis: string[] = c.emojis ?? [];
  const info = (s: W2HomeSection) => HOME_SECTIONS.find(x => x.id === s)!;

  const cards: Card[] = [
    { key: 'tagline', title: 'What does Chikoo say? 💬', help: 'His welcome line at the top.', done: (c.tagline ?? '').trim().length >= 3, need: 'Type a line, or tap an idea.',
      body: (
        <div>
          <Box value={c.tagline ?? ''} onChange={v => setC({ tagline: v })} placeholder="Type Chikoo's welcome…" max={LIMITS.tagline} locked={locked} />
          <Ideas ideas={['Welcome to my home! 🏠', 'Hi friend! Come play 🎮', 'Let’s learn together 📚']} onPick={v => setC({ tagline: v })} locked={locked} />
        </div>
      ) },
  ];

  secs.forEach((s, i) => {
    const inf = info(s);
    const need = homeSectionProblem(c, s) ?? undefined;
    let help = '';
    let body: ReactNode = null;
    if (s === 'about') {
      help = 'Write 1 line about Chikoo.';
      body = (<div>
        <Box value={c.about ?? ''} onChange={v => setC({ about: v })} placeholder="Chikoo is…" max={LIMITS.about} locked={locked} multiline />
        <Ideas ideas={['Chikoo is a blue otter who loves to code! 💙', 'Chikoo is a robot otter in a red hoodie 🎧']} onPick={v => setC({ about: v })} locked={locked} />
      </div>);
    } else if (s === 'favs' || s === 'facts') {
      help = s === 'favs' ? "Fill 3 things Chikoo loves." : 'Fill 3 fun facts.';
      body = (<div className="space-y-1.5">
        {[0, 1, 2].map(k => (
          <Box key={k} value={c[s]?.[k] ?? ''} onChange={v => setArr(s, k, v)} placeholder={`${k + 1}.`} max={s === 'favs' ? LIMITS.fav : LIMITS.fact} locked={locked} />
        ))}
        <Ideas ideas={s === 'favs' ? FAV_IDEAS : FACT_IDEAS} onPick={v => fillNext(s, v)} locked={locked} />
      </div>);
    } else if (s === 'quiz') {
      help = 'Ask 1 question about Chikoo.';
      const q = c.quiz ?? { q: '', a: '', w: '' };
      body = (<div className="space-y-1.5">
        <Box value={q.q} placeholder="Question" max={LIMITS.question} locked={locked} onChange={v => setC({ quiz: { ...q, q: v } })} />
        <div className="grid grid-cols-2 gap-1.5">
          <Box value={q.a} placeholder="✅ Right answer" max={LIMITS.answer} locked={locked} onChange={v => setC({ quiz: { ...q, a: v } })} />
          <Box value={q.w} placeholder="❌ Wrong answer" max={LIMITS.answer} locked={locked} onChange={v => setC({ quiz: { ...q, w: v } })} />
        </div>
        <Ideas ideas={['Use an example']} onPick={() => setC({ quiz: { q: 'What colour is Chikoo?', a: 'Blue 💙', w: 'Green 💚' } })} locked={locked} />
      </div>);
    } else if (s === 'emojis') {
      help = `Tap ${LIMITS.minEmojis} to ${LIMITS.maxEmojis} emojis.`;
      body = (<div>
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
        <p className="mt-1 text-[11.5px] font-bold text-slate-500 dark:text-slate-400">{emojis.length}/{LIMITS.maxEmojis} picked</p>
      </div>);
    } else {
      help = 'Nothing to type! It already works.';
      body = <p className="text-[13px] font-bold text-slate-600 dark:text-slate-300">Tap the <b>{inf.label}</b> tab in the phone to try it. 🧪</p>;
    }
    cards.push({ key: s, title: `Page ${i + 1}: ${inf.emoji} ${inf.label}`, help, done: !need, need, body });
  });

  cards.push({ key: 'feature', title: 'Add 1 fun button ✨', help: 'This is the JS part! Try it in the phone.', done: !!c.feature, need: 'Tap one.',
    body: (
      <div className="grid grid-cols-2 gap-1.5">
        {HOME_FEATURES.map(f => (
          <Chip key={f.id} on={c.feature === f.id} locked={locked} className="flex flex-col items-start py-1 text-left"
            onClick={() => { setC({ feature: f.id }); soundManager.play('pop'); haptic('tap'); }}>
            <span>{f.emoji} {f.label}</span>
            <span className="text-[10.5px] font-bold opacity-70">{f.blurb}</span>
          </Chip>
        ))}
      </div>
    ) });

  cards.push({ key: 'sign', title: 'Sign your work ✍️', help: 'Like an artist signs a painting.', pose: '/w2/thumbs.webp', done: !makerProblem(p) && !firstPii(p), need: makerProblem(p) ?? undefined,
    body: (
      <div>
        <div className="mb-2 flex items-center gap-2 rounded-xl bg-amber-50 px-2.5 py-1.5 ring-1 ring-amber-200 dark:bg-amber-950/40 dark:ring-amber-900">
          <span className="text-[18px]">🔒</span>
          <p className="text-[11.5px] font-extrabold leading-snug text-amber-800 dark:text-amber-200">Only your first name! No phone, email, address or school.</p>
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
      </div>
    ) });
  return cards;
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
