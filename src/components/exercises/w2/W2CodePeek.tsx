import { useState } from 'react';
import { motion } from 'framer-motion';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { buildPageDoc, codeLinesFor, loadLastBuild, type W2Choice, type W2CodeKind, type W2CodeLine } from '../../../features/world2/pageKit';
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
  correctKind: W2CodeKind;
  levelTag?: string;
  lines?: W2CodeLine[];
  page?: W2Choice;
}

export default function W2CodePeek({ config, isChecked, onSelect }: { config?: W2CodePeekConfig; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const [page] = useState<W2Choice>(() => config?.page || loadLastBuild() || { topic: 'pet', color: 'blue', vibe: 'fun' });
  const lines = config?.lines?.length ? config.lines : codeLinesFor(page);
  const correctKind = config?.correctKind || 'js';
  const [tapped, setTapped] = useState<number | null>(null);

  const tap = (i: number) => {
    if (isChecked || tapped !== null) return;
    const ok = lines[i]?.kind === correctKind;
    setTapped(i);
    haptic(ok ? 'correct' : 'wrong');
    soundManager.play('click');
    onSelect(ok);
  };

  const tapState: Record<number, 'right' | 'wrong'> = {};
  if (tapped !== null) {
    tapState[tapped] = lines[tapped]?.kind === correctKind ? 'right' : 'wrong';
    if (tapState[tapped] === 'wrong') lines.forEach((l, i) => { if (l.kind === correctKind) tapState[i] = 'right'; });
  }

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <W2LevelTag text={config?.levelTag} />
      <p className="mb-1.5 text-center text-[11px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400">Your page's code</p>
      <W2CodePanel lines={lines} hideKinds={tapped === null && !isChecked} onTapLine={tapped === null && !isChecked ? tap : undefined} tapState={tapState} />
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="mt-3">
        <W2Phone doc={buildPageDoc(page, 'js')} width={130} height={196} scale={0.6} />
      </motion.div>
    </div>
  );
}
