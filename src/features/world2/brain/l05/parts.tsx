import { ROLES, RULES, type Persona, type Role } from '../engine/persona';
import { getBrain, patchBrain, progressOf, screenIdOf, useBrain, useDraft } from '../engine/store';
import { Bubble, Chikoo, ChatBox } from '../kit';
import { assemble, NO_STYLE, type Style } from './logic';

/** One style shared by S4 to S10. If the brief is already saved, a later change updates it too. */
export function useStyle(): [Style, (p: Partial<Style>) => void] {
  const s = useBrain();
  const [style, set] = useDraft<Style>(`${screenIdOf(5, 4)}#style`, s.persona ? { role: s.persona.role, language: s.persona.language, tone: s.persona.tone, rule: s.persona.rule } : NO_STYLE);
  return [style, p => {
    const next = { ...style, ...p };
    set(next);
    if (getBrain().persona && progressOf(screenIdOf(5, 10)).done) patchBrain({ persona: assemble(next) });
  }];
}

const POSE: Record<Role, 'explain' | 'press' | 'wave'> = { teacher: 'explain', coach: 'press', buddy: 'wave' };
/** Chikoo with the prop of his job and one line under him. No job yet: just Chikoo. */
export function Costume({ role, line }: { role: Role | null; line: string }) {
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <div className="relative">
        <Chikoo pose={role ? POSE[role] : 'think'} size={170} />
        {role && <span role="img" aria-label={ROLES[role].prop} className="absolute -right-5 bottom-1 flex h-[58px] w-[58px] items-center justify-center rounded-full bg-violet-100 text-[30px] dark:bg-violet-900">{ROLES[role].emoji}</span>}
      </div>
      <p aria-live="polite" className="text-[17px] font-extrabold leading-snug text-slate-800 dark:text-white">{line}</p>
    </div>
  );
}

/** 8 × 7 and the reply. `lines` null = not asked yet. */
export function TimesChat({ lines }: { lines: string[] | null }) {
  return (
    <ChatBox>
      <Bubble from="me">What’s 8 × 7?</Bubble>
      {lines && <Bubble from="chikoo">{lines.map(l => <span key={l} className="block">{l}</span>)}</Bubble>}
    </ChatBox>
  );
}

/** The whole personality on one card. */
export function BriefCard({ p }: { p: Persona }) {
  const rows = [
    { name: 'Job', emoji: ROLES[p.role].emoji, text: ROLES[p.role].label },
    { name: 'Language', emoji: '💬', text: p.language === 'hinglish' ? 'Hinglish' : 'Simple English' },
    { name: 'Mood', emoji: p.tone === 'calm' ? '😌' : '🎉', text: p.tone === 'calm' ? 'Calm' : 'Playful' },
    { name: 'Rule', emoji: '📏', text: RULES[p.rule] },
    { name: 'Examples', emoji: '📚', text: `${p.examples.length} examples` },
  ];
  return (
    <ul aria-label="My personality" className="grid gap-4 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
      {rows.map(r => <li key={r.name} className="flex items-center gap-4 text-[16px] font-extrabold text-slate-800 dark:text-white"><span aria-hidden className="text-[26px] leading-none">{r.emoji}</span><span className="sr-only">{r.name}: </span>{r.text}</li>)}
    </ul>
  );
}
