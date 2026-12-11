import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Fredoka';
import type { ReelData, Scene, Timing, Word } from './types';
import { ImageScene } from './scenes/ImageScene';
import { TalkScene } from './scenes/TalkScene';
import { EndScene } from './scenes/EndScene';
import { Captions } from './parts/Captions';
import { Vignette } from './parts/Fx';
import { R1_SCENES } from './scenes/r1/R1Scenes';

import { FPS, LEAD } from './consts';
export { FPS };
const TAIL = 5; // frames held after the voice ends
const OVERLAP = 8; // cross-fade between scenes

export const { fontFamily } = loadFont('normal', { weights: ['500', '600', '700'], subsets: ['latin'] });

export function layout({ reel, timing }: Pick<ReelData, 'reel' | 'timing'>) {
  let at = 0;
  const parts = reel.scenes.map((s, i) => {
    const voice = Math.ceil((timing[i]?.seconds ?? 2) * FPS);
    const dur = Math.max(s.kind === 'end' ? 120 : 60, LEAD + voice + TAIL);
    const part = { from: at, dur };
    at += dur - OVERLAP;
    return part;
  });
  return { parts, total: at + OVERLAP };
}

const SceneBody: React.FC<{ scene: Scene; timing: Timing; words: Word[]; dur: number }> = (props) => {
  const { scene } = props;
  if (scene.kind === 'talk') return <TalkScene {...props} />;
  if (scene.kind === 'end') return <EndScene {...props} />;
  if (scene.kind === 'coded') {
    const Coded = R1_SCENES[scene.code ?? ''];
    if (!Coded) throw new Error(`Unknown coded scene "${scene.code}"`);
    return (
      <>
        <Coded timing={props.timing} dur={props.dur} />
        <Vignette />
      </>
    );
  }
  return <ImageScene {...props} />;
};

const Fade: React.FC<{ first: boolean; children: React.ReactNode }> = ({ first, children }) => {
  const f = useCurrentFrame();
  const opacity = first ? 1 : interpolate(f, [0, OVERLAP], [0, 1], { extrapolateRight: 'clamp' });
  const scale = first ? 1 : interpolate(f, [0, OVERLAP], [1.06, 1], { extrapolateRight: 'clamp' });
  return <AbsoluteFill style={{ opacity, transform: `scale(${scale})` }}>{children}</AbsoluteFill>;
};

const StoryBar: React.FC<{ parts: { from: number; dur: number }[] }> = ({ parts }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ position: 'absolute', top: 54, left: 40, right: 40, display: 'flex', gap: 10 }}>
      {parts.map((p, i) => {
        const fill = interpolate(f, [p.from, p.from + p.dur], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
        return (
          <div key={i} style={{ flex: 1, height: 8, borderRadius: 4, background: 'rgba(255,255,255,0.35)', overflow: 'hidden' }}>
            <div style={{ width: `${fill}%`, height: '100%', background: '#fff' }} />
          </div>
        );
      })}
    </div>
  );
};

export const Reel: React.FC<ReelData> = ({ reel, timing, captions }) => {
  const { parts } = layout({ reel, timing });
  return (
    <AbsoluteFill style={{ background: '#0b1e2d', fontFamily }}>
      {reel.scenes.map((scene, i) => (
        <Sequence key={i} from={parts[i].from} durationInFrames={parts[i].dur}>
          <Fade first={i === 0}>
            <SceneBody scene={scene} timing={timing[i]} words={captions[i] ?? []} dur={parts[i].dur} />
            {scene.kind !== 'end' && <Captions words={captions[i] ?? []} offset={LEAD} />}
          </Fade>
          {timing[i]?.audio && (
            <Sequence from={LEAD}>
              <Audio src={staticFile(timing[i].audio!)} />
            </Sequence>
          )}
          {(scene.sfx ?? []).map((s, k) => (
            <Sequence key={k} from={Math.max(0, LEAD + Math.round(s.at * FPS))}>
              <Audio src={staticFile(`sfx/${s.name}.wav`)} volume={s.volume ?? 0.8} />
            </Sequence>
          ))}
        </Sequence>
      ))}
      {(reel.bed ?? []).map((b, i) => (
        <Audio key={i} src={staticFile(`sfx/${b.sfx}.wav`)} volume={b.volume} loop={b.loop} />
      ))}
      <StoryBar parts={parts} />
    </AbsoluteFill>
  );
};
