import { useState } from 'react';
import { soundManager } from '../../../lib/sounds';
import { haptic } from '../../../lib/haptics';
import { W2LevelTag } from './W2Parts';
import { ChatPhone, ChikooBubble, KidBubble, PickCard, Say, say, useGame } from './W2BrainParts';
import { useW2FooterAction } from './w2Footer';

/**
 * World 2 Unit 2 quick judge (type `w2_verdict`, config key `verdict`): one chat line at a time, two big buttons.
 * A wrong tap only gives the reason and another try.
 */
export interface W2VerdictConfig {
  levelTag?: string;
  title?: string;
  buttons: [string, string];
  /** `ask` = the kid's line, `say` = Chikoo's. `right` = which button. `why` shows after the right tap, `hint` after a wrong one. */
  items: { ask?: string; say?: string; right: 0 | 1; why: string; hint?: string }[];
  /** The line stands in the middle; it jumps to the kid's side (button 0) or the AI's side (button 1). */
  sides?: boolean;
  win?: string;
}

export default function W2Verdict({ config, isChecked, onSelect }: { config?: W2VerdictConfig; isChecked: boolean; onSelect: (ok: boolean) => void }) {
  const items = config?.items || [];
  const g = useGame({ isChecked, onSelect });
  const [at, setAt] = useState(isChecked ? items.length - 1 : 0);
  const [done, setDone] = useState(isChecked);
  const [miss, setMiss] = useState(false);
  const last = at === items.length - 1;
  const it = items[at];
  useW2FooterAction(done && !last ? { label: 'Next ➜', onPress: () => { soundManager.play('click'); setAt(at + 1); setDone(false); setMiss(false); } } : null);
  if (!config || !it) return null;
  const pick = (i: number) => {
    if (done) return;
    if (i !== it.right) { soundManager.play('incorrect'); haptic('wrong'); setMiss(true); return; }
    setDone(true); setMiss(false);
    if (last) g.pass(); else { soundManager.play('correct'); haptic('correct'); }
  };
  const line = it.say || it.ask || '';
  return (
    <div className="mx-auto w-full max-w-[400px] select-none">
      <W2LevelTag text={config.levelTag} />
      <div className="flex justify-center">
        <ChatPhone width={264} height={190} title={config.title} glow={done ? '#34d399' : undefined}>
          <div key={at} className="my-auto grid gap-2.5">
            {config.sides
              ? done ? (it.right === 0 ? <KidBubble>{line}</KidBubble> : <ChikooBubble words={say(line)} />)
                : <p className="mx-auto rounded-2xl bg-slate-200 px-3 py-2 text-center text-[14.5px] font-extrabold text-slate-700">{line}</p>
              : <>{it.ask && <KidBubble>{it.ask}</KidBubble>}{it.say && <ChikooBubble words={say(it.say)} />}</>}
          </div>
        </ChatPhone>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-3">
        {config.buttons.map((b, i) => <PickCard key={`${at}${b}`} disabled={done || (miss && i !== it.right)} onClick={() => pick(i)} state={done && i === it.right ? 'right' : miss && i !== it.right ? 'wrong' : 'idle'} className="!min-h-[56px] text-center">{b}</PickCard>)}
      </div>
      <Say tone={done ? 'win' : miss ? 'hint' : 'plain'}>{done ? (last && config.win ? config.win : it.why) : miss ? it.hint || it.why : `${at + 1} of ${items.length}`}</Say>
    </div>
  );
}
