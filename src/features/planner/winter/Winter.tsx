import { useEffect, useState, type CSSProperties } from 'react';
import { ChikooMascot as PlainMascot, type ChikooPose } from '../../../components/ChikooMascot';
import { isLowEndDevice } from '../../../lib/devicePerformance';
import { HOLIDAY_THEME } from '../../../lib/holiday';
import './winter.css';

/*
 * The Christmas and New Year 2027 look of the planner. Everything here is decoration: it renders nothing
 * (or the normal art) when HOLIDAY_THEME is off, and never takes a tap.
 */

const BASE = '/winter/';
export const winterArt = (name: string): string => `${BASE}${name}.webp`;

/** For the outermost element of the planner, and of anything it opens outside itself. The look is always the dark one. */
export const WINTER_ROOT = HOLIDAY_THEME ? 'winter dark' : '';

type SantaPose = 'gift' | 'celebrate' | 'hug' | 'journal' | 'point' | 'think';

/** Falling snow behind the page. Two planes that only move by transform, one on weak phones. */
export function WinterSnow({ paused }: { paused: boolean }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!HOLIDAY_THEME) return;
    const check = () => setHidden(document.hidden);
    document.addEventListener('visibilitychange', check);
    return () => document.removeEventListener('visibilitychange', check);
  }, []);
  if (!HOLIDAY_THEME) return null;
  return (
    <div aria-hidden className={`winter-snow ${paused || hidden ? 'is-paused' : ''} ${isLowEndDevice() ? 'is-light' : ''}`} />
  );
}

/** A small ornament. Its place comes from className. */
export function Ornament({ name, className = '', width }: { name: 'garland' | 'bells' | 'present' | 'snowman' | 'firework'; className?: string; width: number }) {
  if (!HOLIDAY_THEME) return null;
  return <img src={winterArt(name)} alt="" aria-hidden draggable={false} className={`pointer-events-none select-none h-auto max-w-none shrink-0 ${className}`} style={{ width }} />;
}

/** The garland that hangs over the title of a tab. */
export const TitleGarland = () => <Ornament name="garland" width={104} className="absolute left-1/2 -translate-x-1/2 top-[env(safe-area-inset-top,0px)] max-[339px]:hidden" />;

const POSES: Record<ChikooPose, SantaPose> = {
  waving: 'gift', jumping: 'celebrate', pointing: 'point', celebrating: 'celebrate', running: 'celebrate', encouraging: 'hug', thinking: 'think', scholar: 'journal',
};
const SIZES = { sm: 64, md: 104, lg: 144, xl: 192, hero: 256 };

/** The drawn mascot of empty pages. In winter it is Santa Chikoo. */
export function ChikooMascot(props: { pose?: ChikooPose; size?: keyof typeof SIZES; className?: string; animate?: boolean }) {
  if (!HOLIDAY_THEME) return <PlainMascot {...props} />;
  const size = SIZES[props.size ?? 'md'];
  return <img src={winterArt(`chikoo-${POSES[props.pose ?? 'waving']}`)} alt="" draggable={false} className={`object-contain select-none ${props.className ?? ''}`} style={{ width: size, height: size }} />;
}

/** The gift opens once per visit to the planner, after that Home shows the open box. */
let opened = false;
let rigLoaded = false;
const RIG = ['body', 'head', 'face-down', 'face-blink', 'lid', 'arm', 'atom', 'gold-glow', 'gift-sparks', 'firework'];

/**
 * Santa Chikoo opens the gift: he looks down, blinks, lifts the lid, and follows the atom with his eyes. About 8 seconds, once.
 * All parts lie in one 941 x 634 frame, so their places in winter.css are percentages of it. Without animation it shows the last frame.
 */
export function SantaGift({ className = '', style }: { className?: string; style?: CSSProperties }) {
  const [play] = useState(() => !opened);
  const [state, setState] = useState<'loading' | 'ready' | 'broken'>(() => (rigLoaded ? 'ready' : 'loading'));
  useEffect(() => {
    if (state !== 'loading') return;
    // Shown when every part is here: on a slow line he must not stand there without his head.
    let live = true;
    Promise.all(RIG.map((name) => new Promise((done, fail) => {
      const img = new Image();
      img.onload = done;
      img.onerror = fail;
      img.src = winterArt(name);
    }))).then(() => { rigLoaded = true; if (live) setState('ready'); }, () => { if (live) setState('broken'); });
    return () => { live = false; };
  }, [state]);
  useEffect(() => {
    if (state !== 'ready') return;
    // Only once it was really watched: a quick look at Home and back starts it again.
    const id = setTimeout(() => { opened = true; }, 3000);
    return () => clearTimeout(id);
  }, [state]);
  if (state !== 'ready') {
    return (
      <div aria-hidden className={`santa-gift ${className}`} style={style}>
        {state === 'broken' && <img src={winterArt('chikoo-gift')} alt="" className="sg-single" onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
      </div>
    );
  }
  const part = (name: string, file = name) => <img src={winterArt(file)} alt="" draggable={false} className={`sg-${name}`} />;
  return (
    <div aria-hidden className={`santa-gift is-in ${play ? 'is-playing' : ''} ${className}`} style={style}>
      {part('fw1', 'firework')}
      {part('fw2', 'firework')}
      {part('arm')}
      {part('body')}
      {part('glow', 'gold-glow')}
      <div className="sg-head">
        {part('face', 'head')}
        {part('down', 'face-down')}
        {part('blink', 'face-blink')}
      </div>
      {part('sparks', 'gift-sparks')}
      {part('atom')}
      {part('lid')}
    </div>
  );
}
