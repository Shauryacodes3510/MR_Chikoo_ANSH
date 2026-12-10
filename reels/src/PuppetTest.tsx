import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Chikoo } from './chikoo/Chikoo';
import { pose } from './chikoo/anim';

// Pose sheet for tuning the puppet: `remotion still src/index.ts puppet-test`
const poses = [
  pose({ expr: 'happy', mouth: 0.6, ra: [150, 20] }),
  pose({ expr: 'worried', la: [-20, 120], ra: [-20, 120], look: { x: -1, y: 0 } }),
  pose({ expr: 'sad', ears: 25, headTilt: -8, look: { x: 0, y: 1 } }),
  pose({ expr: 'curious', ra: [95, 0], lean: 8, look: { x: 1, y: 0 }, headTilt: 10, headTurn: 0.6 }),
  pose({ expr: 'amazed', la: [-35, 140], ra: [-35, 140], mouth: 0.6 }),
  pose({ expr: 'worried', ra: [172, 128], look: { x: -1, y: -1 }, headTurn: -0.5 }),
  pose({ expr: 'happy', crouch: 1, la: [40, 30], ra: [60, 10] }),
];

export const PuppetTest: React.FC = () => (
  <AbsoluteFill style={{ background: '#cfe8ff', flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'center', gap: 30, padding: 40 }}>
    {poses.map((p, i) => <Chikoo key={i} pose={p} width={300} />)}
  </AbsoluteFill>
);
