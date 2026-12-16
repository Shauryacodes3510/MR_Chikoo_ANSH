import { motion } from 'framer-motion';
import type { W2CodeKind, W2CodeLine, W2Stage } from '../../../features/world2/pageKit';

export const KIND_STYLE: Record<W2CodeKind, { label: string; pill: string; text: string; ring: string }> = {
  html: { label: 'HTML', pill: 'bg-orange-500 text-white', text: 'text-orange-300', ring: 'ring-orange-400' },
  css: { label: 'CSS', pill: 'bg-sky-500 text-white', text: 'text-sky-300', ring: 'ring-sky-400' },
  js: { label: 'JS', pill: 'bg-yellow-400 text-slate-900', text: 'text-yellow-200', ring: 'ring-yellow-300' },
};

/** A phone with a live page inside (sandboxed iframe, works offline). */
export function W2Phone({
  doc,
  width = 220,
  height = 330,
  scale = 1,
  interactive = true,
  glow,
  className = 'mx-auto',
}: {
  /** Outer spacing; centred by default. */
  className?: string;
  doc: string;
  width?: number;
  height?: number;
  /** Draw the page smaller (e.g. 0.5 for a thumbnail) while keeping its real layout. */
  scale?: number;
  interactive?: boolean;
  glow?: string;
}) {
  const innerW = width / scale;
  const innerH = height / scale;
  return (
    <div
      className={`relative shrink-0 rounded-[28px] bg-slate-900 p-[7px] shadow-xl ${className}`}
      style={{ width: width + 14, boxShadow: glow ? `0 0 0 3px ${glow}, 0 12px 30px rgba(0,0,0,.25)` : undefined }}
    >
      <div className="absolute left-1/2 top-[3px] h-[4px] w-10 -translate-x-1/2 rounded-full bg-slate-700" />
      <div className="overflow-hidden rounded-[22px] bg-white" style={{ width, height }}>
        <iframe
          title="Your page"
          srcDoc={doc}
          sandbox="allow-scripts"
          scrolling="no"
          className="block border-0"
          style={{
            width: innerW,
            height: innerH,
            transform: scale !== 1 ? `scale(${scale})` : undefined,
            transformOrigin: 'top left',
            pointerEvents: interactive ? 'auto' : 'none',
          }}
        />
      </div>
    </div>
  );
}

/** Dark code editor. `typedChars` reveals the code as if it is being typed. */
export function W2CodePanel({
  lines,
  typedChars = Infinity,
  highlight = [],
  onTapLine,
  tapState,
  compact,
  hideKinds,
}: {
  compact?: boolean;
  /** Hide the HTML/CSS/JS labels and colours (so a "tap the JS line" question isn't given away). */
  hideKinds?: boolean;
  lines: W2CodeLine[];
  typedChars?: number;
  /** Line indexes to mark as "changed". */
  highlight?: number[];
  onTapLine?: (idx: number) => void;
  tapState?: Record<number, 'right' | 'wrong'>;
}) {
  let left = typedChars;
  return (
    <div className={`rounded-2xl bg-[#111827] font-mono shadow-inner ${compact ? 'p-2 text-[10.5px] leading-[1.35]' : 'p-3 text-[11.5px] leading-[1.55]'}`}>
      <div className={`flex gap-1.5 ${compact ? 'mb-1' : 'mb-2'}`}>
        <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-yellow-400" />
        <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
      </div>
      {lines.map((ln, i) => {
        const shown = Math.max(0, Math.min(ln.code.length, left));
        left -= ln.code.length;
        // Lines not typed yet keep their space, so the editor doesn't grow while typing.
        const hidden = shown === 0 && typedChars !== Infinity;
        const st = KIND_STYLE[ln.kind];
        const state = tapState?.[i];
        const isTyping = shown < ln.code.length;
        const Tag: any = onTapLine ? 'button' : 'div';
        return (
          <Tag
            key={i}
            type={onTapLine ? 'button' : undefined}
            onClick={onTapLine ? () => onTapLine(i) : undefined}
            className={`flex w-full items-center gap-2 rounded-lg px-1.5 ${onTapLine || tapState ? 'my-0.5 py-2' : 'py-[3px]'} text-left transition-colors ${hidden ? 'invisible' : ''} ${
              state === 'right'
                ? 'bg-emerald-500/30 ring-2 ring-emerald-400'
                : state === 'wrong'
                ? 'bg-red-500/30 ring-2 ring-red-400'
                : highlight.includes(i)
                ? 'bg-yellow-300/20 ring-1 ring-yellow-300/70'
                : onTapLine
                ? 'hover:bg-white/10 active:bg-white/15 cursor-pointer'
                : ''
            }`}
          >
            {hideKinds ? (
              <span className="w-4 shrink-0 text-right text-[10px] font-bold text-slate-500">{i + 1}</span>
            ) : (
              <span className={`shrink-0 rounded px-1 text-[9px] font-black ${st.pill}`}>{st.label}</span>
            )}
            <span className={`min-w-0 break-all ${hideKinds ? 'text-slate-200' : st.text}`}>
              {hidden ? ln.code : ln.code.slice(0, shown)}
              {isTyping && !hidden && <span className="ml-px inline-block h-3 w-[6px] translate-y-[2px] animate-pulse bg-white/80" />}
            </span>
          </Tag>
        );
      })}
    </div>
  );
}

/** HTML -> CSS -> JS progress pills. */
export function W2LayerTracker({ stage, vertical }: { stage: W2Stage | null; vertical?: boolean }) {
  const order: W2Stage[] = ['html', 'css', 'js'];
  const reached = stage ? order.indexOf(stage) : -1;
  const caption: Record<W2Stage, string> = { html: 'the bones', css: 'the clothes', js: 'the brain' };
  return (
    <div className={vertical ? 'flex flex-col items-stretch gap-1' : 'flex items-center justify-center gap-1.5'}>
      {order.map((s, i) => {
        const on = i <= reached;
        const st = KIND_STYLE[s];
        return (
          <div key={s} className={vertical ? 'flex flex-col items-stretch gap-1' : 'flex items-center gap-1.5'}>
            <motion.div
              animate={on ? { scale: [0.8, 1.15, 1] } : { scale: 1 }}
              transition={{ duration: 0.35 }}
              className={`flex flex-col items-center rounded-xl px-2.5 py-1 ${on ? st.pill : 'bg-slate-200 text-slate-400 dark:bg-slate-700 dark:text-slate-500'}`}
            >
              <span className="text-[11px] font-black leading-none">{st.label}</span>
              <span className="text-[8.5px] font-bold leading-tight opacity-90">{caption[s]}</span>
            </motion.div>
            {i < 2 && <span className={`text-center text-xs font-black ${i < reached ? 'text-slate-500' : 'text-slate-300'}`}>{vertical ? '↓' : '→'}</span>}
          </div>
        );
      })}
    </div>
  );
}

export function W2LevelTag({ text }: { text?: string }) {
  if (!text) return null;
  return (
    <div className="mb-2 flex justify-center">
      <span className="rounded-full bg-gradient-to-r from-violet-600 to-fuchsia-500 px-3 py-1 text-[10px] font-black tracking-wider text-white shadow">
        {text}
      </span>
    </div>
  );
}
