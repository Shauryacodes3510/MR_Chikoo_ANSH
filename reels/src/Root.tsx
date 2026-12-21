import React from 'react';
import { Composition } from 'remotion';
import { Reel, layout, FPS } from './Reel';
import type { ReelData, ReelDef } from './types';
import { PuppetTest } from './PuppetTest';
import { Eli5Test, ELI5_TEST_FRAMES } from './eli5/Eli5Test';
import { W2L1Opening, W2L1_OPEN_FRAMES } from './eli5/W2L1Opening';
import { Eli5Boy, ELI5_BOY_FRAMES } from './eli5/Eli5Boy';
import { Eli5Hook, ELI5_HOOK_FRAMES } from './eli5/Eli5Hook';
import { WebPreview, WEB_PREVIEW_FRAMES } from './w2web/WebPreview';

import r1 from './reels/r1-lost.json';
import t1 from '../audio/r1-lost/timing.json';
import c1 from '../audio/r1-lost/captions.json';
import r1p from './reels/r1-lost-photo.json';
import t1p from '../audio/r1-lost-photo/timing.json';
import c1p from '../audio/r1-lost-photo/captions.json';
import r2 from './reels/r2-what-is-ai.json';
import t2 from '../audio/r2-what-is-ai/timing.json';
import c2 from '../audio/r2-what-is-ai/captions.json';
import r3 from './reels/r3-ai-can-do.json';
import t3 from '../audio/r3-ai-can-do/timing.json';
import c3 from '../audio/r3-ai-can-do/captions.json';

import l1s1 from './reels/l1-s1-lost.json';
import tl1s1 from '../audio/l1-s1-lost/timing.json';
import cl1s1 from '../audio/l1-s1-lost/captions.json';
import l1s3 from './reels/l1-s3-what-is-ai.json';
import tl1s3 from '../audio/l1-s3-what-is-ai/timing.json';
import cl1s3 from '../audio/l1-s3-what-is-ai/captions.json';
import l1s6 from './reels/l1-s6-google-lens.json';
import tl1s6 from '../audio/l1-s6-google-lens/timing.json';
import cl1s6 from '../audio/l1-s6-google-lens/captions.json';

const reels: ReelData[] = [
  { reel: l1s1 as ReelDef, timing: tl1s1, captions: cl1s1 },
  { reel: l1s3 as ReelDef, timing: tl1s3, captions: cl1s3 },
  { reel: l1s6 as ReelDef, timing: tl1s6, captions: cl1s6 },
  { reel: r1 as ReelDef, timing: t1, captions: c1 },
  { reel: r1p as ReelDef, timing: t1p, captions: c1p },
  { reel: r2 as ReelDef, timing: t2, captions: c2 },
  { reel: r3 as ReelDef, timing: t3, captions: c3 },
];

export const Root: React.FC = () => (
  <>
    <Composition id="puppet-test" component={PuppetTest} durationInFrames={1} fps={FPS} width={1080} height={1920} />
    <Composition id="w2-web-preview" component={WebPreview} durationInFrames={WEB_PREVIEW_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="eli5-test" component={Eli5Test} durationInFrames={ELI5_TEST_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="eli5-boy" component={Eli5Boy} durationInFrames={ELI5_BOY_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="eli5-hook" component={Eli5Hook} durationInFrames={ELI5_HOOK_FRAMES} fps={FPS} width={1080} height={1920} />
    <Composition id="w2l1-opening" component={W2L1Opening} durationInFrames={W2L1_OPEN_FRAMES} fps={FPS} width={1080} height={1920} />
    {reels.map((data) => (
      <Composition
        key={data.reel.id}
        id={data.reel.id}
        component={Reel}
        defaultProps={data}
        durationInFrames={layout(data).total}
        fps={FPS}
        width={1080}
        height={1920}
      />
    ))}
  </>
);
