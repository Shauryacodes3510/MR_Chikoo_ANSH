import { memo, useEffect, useState, type CSSProperties } from 'react';
import { useReducedMotion } from 'framer-motion';

interface OptionBurstProps {
  /** Number of particles (6–8 looks best). */
  count?: number;
  /** How far particles travel from the centre, in px. */
  distance?: number;
}

const LIFETIME_MS = 800;

/**
 * Small radial burst of green/yellow particles from the centre of its
 * (position: relative) parent. Transform/opacity only; unmounts itself.
 */
function OptionBurst({ count = 8, distance = 56 }: OptionBurstProps) {
  const reduceMotion = useReducedMotion();
  const [alive, setAlive] = useState(true);

  useEffect(() => {
    const t = window.setTimeout(() => setAlive(false), LIFETIME_MS);
    return () => window.clearTimeout(t);
  }, []);

  if (reduceMotion || !alive) return null;

  return (
    <span aria-hidden="true" className="opt-fx-burst">
      {Array.from({ length: count }, (_, i) => {
        const angle = (i / count) * Math.PI * 2 - Math.PI / 2;
        const d = distance * (i % 2 === 0 ? 1 : 0.72);
        const style = {
          '--tx': `${Math.round(Math.cos(angle) * d)}px`,
          '--ty': `${Math.round(Math.sin(angle) * d)}px`,
          animationDelay: `${(i % 3) * 20}ms`,
        } as CSSProperties;
        return (
          <span
            key={i}
            className={`opt-fx-particle ${i % 2 === 0 ? 'opt-fx-particle-green' : 'opt-fx-particle-yellow'}`}
            style={style}
          />
        );
      })}
    </span>
  );
}

export default memo(OptionBurst);
