import React from 'react';
import { Composition } from 'remotion';
import { Promo, PROMO_FRAMES } from './Promo';

// Separate entry point so the promo renders on its own: `remotion studio src/promo/index.ts`.
export const PromoRoot: React.FC = () => (
  <Composition id="chikoo-promo" component={Promo} durationInFrames={PROMO_FRAMES} fps={30} width={1080} height={1920} />
);
