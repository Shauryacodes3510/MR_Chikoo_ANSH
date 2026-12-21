import React from 'react';
import { Composition } from 'remotion';
import { W2L2Opener, W2L2InsertH1, W2L2InsertJS, W2L2_OPENER_FRAMES, W2L2_H1_FRAMES, W2L2_JS_FRAMES } from './eli5/W2L2Fix';
import { W2L3Hook, L3_HOOK_FRAMES } from './eli5/W2L3Hook';
import { W2L3Opener, W2L3MG, W2L3_OPENER_FRAMES, W2L3_MG_FRAMES } from './eli5/W2L3Fix';
import { W2L4Cta, L4_CTA_FRAMES } from './eli5/W2L4Cta';
import { BedroomPreview } from './eli5/Bedroom';
import { W2L5Mid, L5_MID_FRAMES } from './eli5/W2L5Mid';
import { W2L4Opener, W2L5Opener, W2L4_OPEN_FRAMES, W2L5_OPEN_FRAMES } from './eli5/W2L45Open';
import { W2L4Likho, W2L4BadloPre, W2L5Milao, W2L4_LIKHO_FRAMES, W2L4_BADLO_PRE_FRAMES, W2L5_MILAO_FRAMES } from './eli5/W2L45Ins';
import { GaragePreview } from './eli5/Garage';
import { OfficePreview } from './eli5/DetectiveOffice';
import { W2L6Hook, W2L7Hook, W2L7Cta, L6_HOOK_FRAMES, L7_HOOK_FRAMES, L7_CTA_FRAMES } from './eli5/W2L67Skits';
import { W2L6MG, W2L7MG, W2L6Opener, W2L7Opener, W2L6_MG_FRAMES, W2L7_MG_FRAMES, W2L6_OPEN_FRAMES, W2L7_OPEN_FRAMES } from './eli5/W2L67MG';
import { RooftopPreview } from './eli5/Rooftop';
import { GamingPreview } from './eli5/GamingRoom';
import { RiversidePreview } from './eli5/Riverside';
import { W2L8Mid, W2L9Mid, W2L10Hook, W2L10Cta, L8_MID_FRAMES, L9_MID_FRAMES, L10_HOOK_FRAMES, L10_CTA_FRAMES } from './eli5/W2L810Skits';
import { W2L8Opener, W2L8MGA, W2L8MGB, W2L9Opener, W2L9MGA, W2L9MGB, W2L10Opener, W2L10MG, W2L10End, W2L10_END_FRAMES, W2L8_OPEN_FRAMES, W2L8_MGA_FRAMES, W2L8_MGB_FRAMES, W2L9_OPEN_FRAMES, W2L9_MGA_FRAMES, W2L9_MGB_FRAMES, W2L10_OPEN_FRAMES, W2L10_MG_FRAMES } from './eli5/W2L810MG';

export const FixRoot: React.FC = () => (
  <>
    <Composition id="w2l2-opener" component={W2L2Opener} durationInFrames={W2L2_OPENER_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l2-ins-h1" component={W2L2InsertH1} durationInFrames={W2L2_H1_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l2-ins-js" component={W2L2InsertJS} durationInFrames={W2L2_JS_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l3-hook" component={W2L3Hook} durationInFrames={L3_HOOK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l3-opener" component={W2L3Opener} durationInFrames={W2L3_OPENER_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l3-mg" component={W2L3MG} durationInFrames={W2L3_MG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l4-cta" component={W2L4Cta} durationInFrames={L4_CTA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l5-bedroom" component={BedroomPreview} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="w2l6-open" component={W2L6Opener} durationInFrames={W2L6_OPEN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l6-hook" component={W2L6Hook} durationInFrames={L6_HOOK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l6-mg" component={W2L6MG} durationInFrames={W2L6_MG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l7-open" component={W2L7Opener} durationInFrames={W2L7_OPEN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l7-hook" component={W2L7Hook} durationInFrames={L7_HOOK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l7-mg" component={W2L7MG} durationInFrames={W2L7_MG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l7-cta" component={W2L7Cta} durationInFrames={L7_CTA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l6-garage" component={GaragePreview} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="w2l7-office" component={OfficePreview} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="w2l8-roof" component={RooftopPreview} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="w2l9-gaming" component={GamingPreview} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="w2l10-river" component={RiversidePreview} durationInFrames={30} fps={30} width={1080} height={1920} />
    <Composition id="w2l8-mid" component={W2L8Mid} durationInFrames={L8_MID_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l9-mid" component={W2L9Mid} durationInFrames={L9_MID_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l10-hook" component={W2L10Hook} durationInFrames={L10_HOOK_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l10-cta" component={W2L10Cta} durationInFrames={L10_CTA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l5-mid" component={W2L5Mid} durationInFrames={L5_MID_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l4-open" component={W2L4Opener} durationInFrames={W2L4_OPEN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l5-open" component={W2L5Opener} durationInFrames={W2L5_OPEN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l4-likho" component={W2L4Likho} durationInFrames={W2L4_LIKHO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l4-badlo" component={W2L4BadloPre} durationInFrames={W2L4_BADLO_PRE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l5-milao" component={W2L5Milao} durationInFrames={W2L5_MILAO_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l8-open" component={W2L8Opener} durationInFrames={W2L8_OPEN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l8-mga" component={W2L8MGA} durationInFrames={W2L8_MGA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l8-mgb" component={W2L8MGB} durationInFrames={W2L8_MGB_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l9-open" component={W2L9Opener} durationInFrames={W2L9_OPEN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l9-mga" component={W2L9MGA} durationInFrames={W2L9_MGA_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l9-mgb" component={W2L9MGB} durationInFrames={W2L9_MGB_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l10-open" component={W2L10Opener} durationInFrames={W2L10_OPEN_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l10-mg" component={W2L10MG} durationInFrames={W2L10_MG_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="w2l10-end" component={W2L10End} durationInFrames={W2L10_END_FRAMES} fps={30} width={1080} height={1920} />
  </>
);
