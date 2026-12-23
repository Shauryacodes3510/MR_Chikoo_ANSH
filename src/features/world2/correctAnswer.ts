import { swapToken } from './liveCode';
import { colorOf, W2_TOPICS, W2_VIBES, type W2Choice } from './pageKit';
import type { MockSpec, W2CodeFixConfig, W2LiveEditConfig } from './w2Types';

/**
 * The right answer of a World 2 question, ready to show after a wrong try.
 * `ordered` = the lines are steps 1, 2, 3…; `code` = the lines are code.
 */
export interface CorrectAnswer { lines: string[]; ordered?: boolean; code?: boolean }

/** One value per edit that reaches every goal (edits no goal needs keep their starting value). */
export function liveEditSolution(config: W2LiveEditConfig): string[] {
  const values = config.edits.map(e => e.token);
  for (const g of config.goals || []) {
    if (g.edit !== undefined && (g.min !== undefined || g.max !== undefined)) {
      const n = g.max ?? g.min!;
      values[g.edit] = config.edits[g.edit]?.input === 'number' ? String(n) : `${n}px`;
    } else if (g.anyOf?.length) {
      const i = config.edits.findIndex(e => e.line === (g.line ?? 0));
      if (i >= 0) values[i] = g.anyOf[0];
    }
  }
  return values;
}

const fixedLine = (c: W2CodeFixConfig) =>
  c.answers?.length && c.badWord ? swapToken(c.lines[c.fixLine]?.code ?? '', c.badWord, c.answers[0]) : c.correct;

const pageWords = (c: W2Choice) => [
  `What: ${W2_TOPICS.find(t => t.id === c.topic)?.label ?? c.topic}`,
  `Colour: ${colorOf(c.color).label}`,
  `Vibe: ${W2_VIBES.find(v => v.id === c.vibe)?.label ?? c.vibe}`,
];

/** `null` when there is nothing to add (making/playing screens have no wrong answer). */
export function correctAnswerFor(ch: any): CorrectAnswer | null {
  const out = (lines: (string | undefined | null)[], extra: Omit<CorrectAnswer, 'lines'> = {}): CorrectAnswer | null => {
    const clean = lines.map(l => (l ?? '').trim()).filter(Boolean);
    return clean.length ? { lines: clean, ...extra } : null;
  };

  switch (ch?.type) {
    case 'c7_sequence_builder':
      return out((ch.correctOrder || []).map((id: string) => ch.steps?.find((s: any) => s.id === id)?.text), { ordered: true });
    case 'c4_concept_matcher':
      return out((ch.pairs || []).map((p: any) => {
        const left = p.left ?? p.concept ?? p.term;
        const right = p.right ?? p.definition;
        return left && right ? `${left} → ${right}` : null;
      }));
    case 'w2_code_fix':
      return ch.codeFix ? out([fixedLine(ch.codeFix)], { code: true }) : null;
    case 'w2_live_edit': {
      const c: W2LiveEditConfig | undefined = ch.liveEdit;
      if (!c?.goals?.length) return null;
      const values = liveEditSolution(c);
      const lines = [...new Set(c.edits.map(e => e.line))].map(li =>
        c.edits.reduce((code, e, i) => (e.line === li ? swapToken(code, e.token, values[i]) : code), c.lines[li]?.code ?? ''));
      return out(lines, { code: true });
    }
    case 'w2_code_peek': {
      const c = ch.codePeek;
      // Without fixed lines the code is the kid's own page; the screen itself marks the right line.
      const line = typeof c?.correctLine === 'number' ? c.lines?.[c.correctLine] : c?.lines?.find((l: any) => l.kind === (c.correctKind || 'js'));
      return out([line?.code], { code: true });
    }
    case 'w2_page_builder':
      return ch.pageBuilder?.target ? out(pageWords(ch.pageBuilder.target)) : null;
    case 'w2_prompt_ladder':
      return out((ch.promptLadder?.parts || []).map((p: any) => p.options?.find((o: any) => o.good)?.text));
    case 'w2_prompt_fix':
      return out((ch.promptFix?.segments || []).filter((s: any) => s.weak).map((s: any) => `${s.text} → ${s.correctFix}`));
    case 'w2_mockup_match': {
      const c = ch.mockupMatch;
      if (!c || c.useMine || !c.fixes) return null; // the kid's own mockup: the screen shows the fixes
      return out(c.fixes
        .filter((f: any) => f.change && (Object.keys(f.change) as (keyof MockSpec)[]).every(k => f.change[k] === c.target[k]))
        .map((f: any) => f.text));
    }
    case 'w2_spot_problems':
      return out((ch.spotProblems?.problems || []).map((p: any) => `${p.label}: ${p.fix}`));
    case 'w2_bug_hunt':
      return out((ch.bugHunt?.bugs || []).map((b: any) => `${b.bad} → ${b.answers?.[0]}`), { code: true });
    case 'w2_agent_sim':
      return ch.agentSim?.mode === 'safety'
        ? out((ch.agentSim.steps || []).filter((s: any) => !s.safe).map((s: any) => `Reject: ${s.text}`))
        : null;
    default:
      return typeof ch?.correctAnswer === 'string' ? out([ch.correctAnswer]) : null;
  }
}
