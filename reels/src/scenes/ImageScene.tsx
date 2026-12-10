import React from 'react';
import { AbsoluteFill, Img, interpolate, staticFile, useCurrentFrame, Easing } from 'remotion';
import type { Scene } from '../types';
import { Fireflies, Glow, Lightning, Rain, Scan, Sparkles, Vignette } from '../parts/Fx';
import { Tag } from '../parts/Brand';

/** Camera move over the still: scale + translate as a function of scene progress. */
function camera(move: Scene['move'], t: number) {
  const e = Easing.inOut(Easing.cubic)(t);
  switch (move) {
    case 'zoomOut': return { s: interpolate(e, [0, 1], [1.28, 1.08]), x: 0, y: 0, o: '50% 50%' };
    case 'pushFace': return { s: interpolate(e, [0, 1], [1.05, 1.32]), x: 0, y: 0, o: '50% 52%' };
    case 'panDown': return { s: 1.24, x: 0, y: interpolate(e, [0, 1], [-5, 4]), o: '50% 50%' };
    case 'panUp': return { s: 1.24, x: 0, y: interpolate(e, [0, 1], [5, -4]), o: '50% 50%' };
    case 'panLeft': return { s: 1.26, x: interpolate(e, [0, 1], [5, -5]), y: 0, o: '50% 50%' };
    case 'zoomIn':
    default: return { s: interpolate(e, [0, 1], [1.06, 1.24]), x: 0, y: 0, o: '50% 55%' };
  }
}

export const ImageScene: React.FC<{ scene: Scene; dur: number }> = ({ scene, dur }) => {
  const f = useCurrentFrame();
  const cam = camera(scene.move, Math.min(1, f / dur));
  // A touch of hand-held drift so stills feel filmed.
  const dx = Math.sin(f / 23) * 4;
  const dy = Math.cos(f / 29) * 4;
  const fx = scene.fx ?? [];
  return (
    <AbsoluteFill style={{ overflow: 'hidden' }}>
      <Img
        src={staticFile(`assets/${scene.image}`)}
        style={{
          width: '100%', height: '100%', objectFit: 'cover', transformOrigin: cam.o,
          transform: `translate(${cam.x + dx / 10}%, ${cam.y + dy / 10}%) scale(${cam.s})`,
        }}
      />
      {fx.includes('glow') && <Glow />}
      {fx.includes('scan') && <Scan />}
      {fx.includes('fireflies') && <Fireflies />}
      {fx.includes('sparkle') && <Sparkles />}
      {fx.includes('rain') && <Rain />}
      <Vignette />
      {fx.includes('lightning') && <Lightning />}
      {scene.tag && <Tag text={scene.tag} />}
    </AbsoluteFill>
  );
};
