import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from '../../../lib/translation/TranslationContext';
import { isPerfLite, isPerfReduced } from '../../../lib/perfMode';
import { MAX_TILES, boardHeight, layoutBoard } from './layout';
import { boardWords, type TodayCount } from './boardWords';
import { clamp01, type BoardGoal } from './boardTypes';
import { prepareCanvas, useCanvasLoop } from './canvasLoop';
import { loadBoardFonts } from './fonts';
import { useArt } from './goalArt';
import { CHIKOO_URL, INTRO_DONE, STILL_TIME, paintBoard } from './paint';
import { getStyle } from './styles';
import { usePhotos } from './usePhotos';

const RISE_SECONDS = 2.2;
const INTRO_SECONDS = 2.6;
const easeOut = (x: number) => 1 - (1 - clamp01(x)) ** 3;

export interface VisionBoardProps {
  goals: BoardGoal[];
  styleId: string;
  firstName: string;
  /** The person's own word instead of "2027". */
  word?: string;
  /** 'dream' shows everything in full colour, 'progress' the real level (default). */
  mode?: 'dream' | 'progress';
  onOpenGoal?: (goalId: string) => void;
  /** Plays the colour rising on this goal, once per value. */
  riseGoalId?: string | null;
  /** Today's tasks, for the sticker. */
  today?: TodayCount;
  className?: string;
}

export default function VisionBoard({
  goals, styleId, firstName, word = '', mode = 'progress', onOpenGoal, riseGoalId = null, today, className = '',
}: VisionBoardProps) {
  const { t } = useTranslation();
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [width, setWidth] = useState(0);
  /** The look whose font is in. */
  const [fontsFor, setFontsFor] = useState<string | null>(null);
  const fontsReady = fontsFor !== null;
  const lite = isPerfLite();
  const reduced = isPerfReduced();
  // Weak phones get one still picture; only the short colour rise moves there.
  const [rising, setRising] = useState(false);

  const shown = useMemo(() => goals.slice(0, MAX_TILES), [goals]);
  const photos = usePhotos([getStyle(styleId).clean ? CHIKOO_URL : null, ...shown.map((g) => g.photoUrl)]);
  useArt(shown);
  const done = today?.done ?? 0;
  const total = today?.total ?? 0;
  const labels = useMemo(() => ({ ...boardWords(t, firstName, word, { done, total }), ...(getStyle(styleId).clean ? { footer: '' } : {}) }), [t, firstName, word, done, total, styleId]);
  const height = width ? boardHeight(width, shown.length, styleId, !!labels.progress) : 0;

  const layout = useMemo(
    () => (width ? layoutBoard({ goals: shown, styleId, labels, w: width, h: height }) : null),
    // Text has to be measured again once the fonts are in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shown, styleId, labels, width, height, fontsFor]
  );

  const levels = useRef(new Map<string, number>());
  const born = useRef<number | null>(null);
  const rise = useRef<{ id: string; time: number } | null>(null);
  const targetOf = (g: BoardGoal) => (mode === 'dream' ? 1 : clamp01(g.level));

  useEffect(() => {
    let live = true;
    void loadBoardFonts(styleId).then(() => live && setFontsFor(styleId));
    return () => {
      live = false;
    };
  }, [styleId]);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const measure = () => setWidth(Math.round(el.clientWidth));
    measure();
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure);
      return () => window.removeEventListener('resize', measure);
    }
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!riseGoalId || reduced) return;
    rise.current = { id: riseGoalId, time: 0 };
    setRising(true);
    return () => {
      rise.current = null;
      setRising(false);
    };
  }, [riseGoalId, reduced]);

  const paint = (time: number, intro: number) => {
    const canvas = canvasRef.current;
    if (!canvas || !layout) return;
    const c = prepareCanvas(canvas, layout.w, layout.h);
    if (!c) return;
    paintBoard(c, layout, time, { levels: shown.map((g) => levels.current.get(g.id) ?? 0), photos, intro, badges: mode !== 'dream' });
  };

  useCanvasLoop(canvasRef, !!layout && fontsReady && (!lite || rising), (now, dt) => {
    born.current ??= now;
    const intro = lite ? INTRO_DONE : now - born.current;
    const active = rise.current;
    if (active && intro > 1.2) active.time += dt;
    shown.forEach((g, i) => {
      const to = targetOf(g);
      if (active?.id === g.id) {
        levels.current.set(g.id, to * easeOut(active.time / RISE_SECONDS));
      } else if (lite) {
        levels.current.set(g.id, to);
      } else if (intro > 1.1 + i * 0.17) {
        const from = levels.current.get(g.id) ?? 0;
        levels.current.set(g.id, Math.abs(to - from) < 0.002 ? to : from + (to - from) * Math.min(1, dt * 2.4));
      }
    });
    if (active && active.time >= RISE_SECONDS) {
      rise.current = null;
      setRising(false);
    }
    // Keep the shine running after the entrance; INTRO_DONE is for stills.
    paint(lite ? STILL_TIME : now, lite ? INTRO_DONE : Math.min(intro, INTRO_SECONDS + 1));
  });

  // The still frame: drawn again when anything on it changes.
  useEffect(() => {
    if (!lite || rising) return;
    shown.forEach((g) => levels.current.set(g.id, targetOf(g)));
    paint(STILL_TIME, INTRO_DONE);
  });

  const label = [
    shown.length ? t('Vision board for 2027: {goals}', { goals: shown.map((g) => (mode === 'dream' ? g.title : `${g.title} (${labels.overall.replace('{percent}', String(Math.round(clamp01(g.level) * 100)))})`)).join(', ') }) : t('Vision board for 2027'),
    labels.progress,
  ].filter(Boolean).join('. ');

  return (
    <div ref={wrapRef} className={`relative w-full overflow-hidden rounded-2xl ${className}`} style={{ height: height || undefined, aspectRatio: height ? undefined : '1 / 1.2', backgroundColor: getStyle(styleId).bg }}>
      <canvas ref={canvasRef} role="img" aria-label={label} className="absolute inset-0 block h-full w-full" />
      {onOpenGoal &&
        layout?.tiles.map((tile) => (
          <button
            key={tile.goal.id}
            type="button"
            onClick={() => onOpenGoal(tile.goal.id)}
            aria-label={t('Open {goal}', { goal: tile.goal.title })}
            className="absolute min-h-11 min-w-11 cursor-pointer rounded-2xl bg-transparent transition-colors active:bg-white/20 focus:outline-none focus-visible:ring-4 focus-visible:ring-white"
            style={{ left: tile.x, top: tile.y, width: tile.w, height: tile.h + tile.below }}
          />
        ))}
    </div>
  );
}
