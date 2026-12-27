import { motion, useReducedMotion } from 'framer-motion';
import { HOLIDAY_THEME } from '../../../lib/holiday';
import { isPerfLite } from '../../../lib/perfMode';
import { winterArt } from '../winter/Winter';

/** The real Chikoo cut-outs from Chikoo Talk (600 x 800, 100px of air on top). */
export type ChikooArtPose = 'talk1' | 'hype' | 'idle' | 'think1' | 'wink';

const FLAME = 'M12 1c1.2 4.2 7.5 7.4 7.5 14.2A7.5 7.5 0 0 1 12 23a7.5 7.5 0 0 1-7.5-7.8c0-3 1.6-5 3.1-6.7.3 1.6 1 2.6 2 3.1C9.300 7.600 10 4 12 1z';

/** The same mood in his Santa hat. */
const WINTER = { talk1: 'gift', hype: 'celebrate', idle: 'gift', think1: 'think', wink: 'hug' } as const;

/** Decorative: the words next to it say the same. */
export default function ChikooArt({ pose, width, flame = false, className = '' }: { pose: ChikooArtPose; width: number; flame?: boolean; className?: string }) {
  const reduced = useReducedMotion();
  const still = isPerfLite() || !!reduced;
  if (HOLIDAY_THEME) {
    return <img src={winterArt(`chikoo-${WINTER[pose]}`)} alt="" aria-hidden draggable={false} className={`block shrink-0 max-w-none object-contain object-bottom select-none ${className}`} style={{ width, height: width * 1.1 }} />;
  }
  return (
    <span aria-hidden className={`relative block shrink-0 ${className}`} style={{ width, height: width * 1.17 }}>
      <img
        src={`/mascot/talk/${pose}.webp`}
        alt=""
        draggable={false}
        className="absolute left-0 bottom-0 w-full h-auto max-w-none select-none"
      />
      {flame && (
        // Sits on his open hand.
        <motion.svg
          viewBox="0 0 24 24"
          className="absolute origin-bottom"
          style={{ width: width * 0.3, left: width * -0.085, top: width * 0.145 }}
          animate={still ? undefined : { scaleY: [1, 1.1, 0.96, 1], rotate: [0, -3, 3, 0] }}
          transition={{ duration: 1.3, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path d={FLAME} fill="#F97316" />
          <path d={FLAME} fill="#FBBF24" transform="translate(5.400 9.700) scale(.55)" />
          <path d={FLAME} fill="#FEF3C7" transform="translate(8.400 15.200) scale(.3)" />
        </motion.svg>
      )}
    </span>
  );
}
