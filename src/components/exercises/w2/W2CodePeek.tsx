import { useState } from 'react';
import { motion } from 'framer-motion';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { buildPageDoc, codeLinesFor, loadLastBuild, type W2Choice, type W2CodeKind, type W2CodeLine } from '../../../features/world2/pageKit';
import { liveDoc, type LiveBase } from '../../../features/world2/liveCode';
import { W2CodePanel, W2LevelTag, W2Phone } from './W2Parts';

/**
 * World 2 "read the code" screen (type `w2_code_peek`): the code of the kid's OWN page
 * (their last build in this lesson) is shown; they tap the line that does a job.
 * Right when the tapped line is of `correctKind`.
 *
 *   { "type": "w2_code_peek", "question": "Tap the line that makes the button DO something.",
 *     "codePeek": { "correctKind": "js", "levelTag": "...", "lines": [ ...optional fixed lines ] } }
 */

export interface W2CodePeekConfig {
  correctKind?: W2CodeKind;
  /** Exact line that is right (wins over correctKind, for when two lines share a kind). */
  correctLine?: number;
  levelTag?: string;
  lines?: W2CodeLine[];
  /** With fixed `lines`: the hidden rest of the page, so the phone shows exactly this code. */
  base?: LiveBase;
  page?: W2Choice;
}

export default function W2CodePeek({ config, isChecked, onSelect }: { config?: W2CodePeekConfig; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const [page] = useState<W2Choice>(() => config?.page || loadLastBuild() || { topic: 'pet', color: 'blue', vibe: 'fun' });
  const lines = config?.lines?.length ? config.lines : codeLinesFor(page);
  const correctKind = config?.correctKind || 'js';
  const isRight = (i: number) => (typeof config?.correctLine === 'number' ? i === config.correctLine : lines[i]?.kind === correctKind);
  const [tapped, setTapped] = useState<number | null>(null);

  const tap = (i: number) => {
    if (isChecked || tapped !== null) return;
    const ok = isRight(i);
    setTapped(i);
    haptic(ok ? 'correct' : 'wrong');
    soundManager.play('click');
    onSelect(ok);
  };

  const tapState: Record<number, 'right' | 'wrong'> = {};
  if (tapped !== null) {
    tapState[tapped] = isRight(tapped) ? 'right' : 'wrong';
    if (tapState[tapped] === 'wrong') lines.forEach((_, i) => { if (isRight(i)) tapState[i] = 'right'; });
  }

  // Coming back to an answered screen: still show which line is right.
  if (tapped === null && isChecked) lines.forEach((_, i) => { if (isRight(i)) tapState[i] = 'right'; });
  const missed = tapped !== null && !isRight(tapped);

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <W2LevelTag text={config?.levelTag} />
      <p className="mb-1.5 text-center text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Your page's code</p>
      <W2CodePanel lines={lines} hideKinds={tapped === null && !isChecked} onTapLine={tapped === null && !isChecked ? tap : undefined} tapState={tapState} />
      {missed && (
        <p className="mt-1.5 text-center text-[12.5px] font-extrabold text-emerald-600 dark:text-emerald-300">✅ The green line is the right answer.</p>
      )}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-3">
        <W2Phone doc={config?.base && config?.lines?.length ? liveDoc(config.base, config.lines) : buildPageDoc(page, 'js')} width={130} height={196} scale={0.6} />
      </motion.div>
    </div>
  );
}
