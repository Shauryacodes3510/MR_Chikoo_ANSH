import React from 'react';
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import type { Graphic, Scene, Timing } from '../types';
import { LEAD } from '../consts';

const sprite = (name: string) => staticFile(`assets/mascot/${name}.webp`);
const POSES = ['still', 'talk1', 'talk2', 'wink', 'shock', 'sarcastic', 'hand_on_head1'];

/** Picks the mouth/pose frame from the voice loudness around this frame. */
function pickSprite(frame: number, timing: Timing, pose?: string) {
  const lf = frame - LEAD;
  const L = timing.loudness;
  const idle = pose ?? 'still';
  if (lf < 0 || lf >= L.length) return idle;
  const win = L.slice(Math.max(0, lf - 4), lf + 2);
  if (Math.max(...win) < 0.15) return idle;
  // Flap between the two talking frames while sound is on, holding on quiet frames.
  if ((L[lf] ?? 0) < 0.1) return 'talk1';
  return Math.floor(frame / 4) % 2 ? 'talk1' : 'talk2';
}

const Pop: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties }> = ({ at, children, style }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = spring({ frame: frame - LEAD - Math.round(at * fps), fps, config: { damping: 10, stiffness: 190 } });
  return <div style={{ transform: `scale(${s})`, opacity: s > 0.01 ? 1 : 0, ...style }}>{children}</div>;
};

const card: React.CSSProperties = {
  background: 'rgba(255,255,255,0.94)', borderRadius: 40, border: '6px solid #10202e',
  boxShadow: '0 12px 0 #10202e', color: '#10202e', fontWeight: 700,
};

const GraphicView: React.FC<{ g: Graphic }> = ({ g }) => {
  const frame = useCurrentFrame();
  if (g.type === 'emoji') {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', gap: 40 }}>
        {g.items.map((e, i) => (
          <Pop key={i} at={0.3 + 1.1 * i}>
            <div style={{ ...card, fontSize: 130, width: 220, height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center',
              transform: `rotate(${Math.sin((frame + i * 10) / 12) * 6}deg)` }}>{e}</div>
          </Pop>
        ))}
      </div>
    );
  }
  if (g.type === 'title') {
    return (
      <Pop at={0.1} style={{ textAlign: 'center' }}>
        <div style={{
          fontSize: g.size ?? 300, fontWeight: 700, lineHeight: 1, color: '#2F80ED',
          WebkitTextStroke: '22px #fff', paintOrder: 'stroke fill', textShadow: '0 16px 0 #10202e',
        }}>{g.text}</div>
        {g.sub && <div style={{ ...card, display: 'inline-block', fontSize: 62, padding: '10px 36px', marginTop: 24 }}>{g.sub}</div>}
      </Pop>
    );
  }
  if (g.type === 'flow') {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
        {g.items.map((it, i) => (
          <React.Fragment key={i}>
            {i > 0 && <Pop at={0.3 + 0.6 * i - 0.2}><div style={{ fontSize: 80, color: '#fff', WebkitTextStroke: '6px #10202e', paintOrder: 'stroke fill', fontWeight: 700 }}>➜</div></Pop>}
            <Pop at={0.3 + 0.6 * i}>
              <div style={{ ...card, fontSize: 50, padding: '22px 24px', textAlign: 'center', width: 250,
                background: i === 1 ? '#FFD23F' : card.background }}>
                <div style={{ fontSize: 96 }}>{it.split(' ')[0]}</div>
                {it.split(' ').slice(1).join(' ')}
              </div>
            </Pop>
          </React.Fragment>
        ))}
      </div>
    );
  }
  // chips
  const colors = ['#FF8A5B', '#8E5CF7', '#2EC27E', '#FF4FA3'];
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 28, padding: '0 70px' }}>
      {g.items.map((it, i) => (
        <Pop key={i} at={0.5 + 0.8 * i}>
          <div style={{ ...card, background: colors[i % 4], color: '#fff', fontSize: 58, padding: '24px 10px', textAlign: 'center',
            WebkitTextStroke: '0px', textShadow: '0 4px 0 rgba(0,0,0,0.25)' }}>{it}</div>
        </Pop>
      ))}
    </div>
  );
};

export const TalkScene: React.FC<{ scene: Scene; timing: Timing; dur: number }> = ({ scene, timing, dur }) => {
  const frame = useCurrentFrame();
  const current = pickSprite(frame, timing, scene.pose);
  const loud = timing.loudness[frame - LEAD] ?? 0;
  const zoom = interpolate(frame, [0, dur], [1.0, 1.07]);
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#f3d9b5' }}>
      {/* All poses stay mounted so swapping frames never flashes while an image loads. */}
      {POSES.map((p) => (
        <Img key={p} src={sprite(p)} style={{
          position: 'absolute', width: '100%', height: '100%', objectFit: 'cover',
          transformOrigin: '50% 60%', transform: `scale(${zoom + loud * 0.012})`,
          opacity: p === current ? 1 : 0,
        }} />
      ))}
      {scene.graphic && (
        <div style={{ position: 'absolute', top: 170, left: 0, right: 0 }}>
          <GraphicView g={scene.graphic} />
        </div>
      )}
    </AbsoluteFill>
  );
};
