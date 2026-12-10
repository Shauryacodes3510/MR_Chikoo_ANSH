import React from 'react';
import { AbsoluteFill, Audio, Easing, Img, Sequence, interpolate, random, staticFile, useCurrentFrame } from 'remotion';
import {
  Bolt, C, Chikoo, Chip, Confetti, Heart, Phone, Rays, Shockwave, SkyBG, SlamWord, Star4, StarWipe, Text3D, Twinkles,
  body, clamp, display, icon, lerp, ui, useShake, useSpring,
} from './kit';

// Scene starts (frames @30fps). Chikoo lands on T.land, where the music drops.
export const T = { spark: 0, entry: 75, land: 145, wink: 245, learn: 305, earn: 425, rank: 545, kin: 695, outro: 815, end: 1050 };
export const PROMO_FRAMES = T.end;
const BRAND = ['#FF5A5F', '#FFB020', '#2EC27E', '#2F80ED', '#FF4FA3', '#8E5CF7'];

/* ───────────── 1. Spark ───────────── */
const Spark: React.FC = () => {
  const f = useCurrentFrame();
  const grid = lerp(f, [0, 22], [0, 1]);
  const s = useSpring(8, { damping: 8, stiffness: 120 });
  const grow = lerp(f, [50, 75], [1, 16], Easing.in(Easing.cubic));
  return (
    <AbsoluteFill>
      <SkyBG />
      <div style={{ position: 'absolute', left: 540, top: 960 - 1000 * grid, width: 3, height: 2000 * grid, background: 'rgba(31,111,255,0.25)' }} />
      <div style={{ position: 'absolute', top: 960, left: 540 - 600 * grid, height: 3, width: 1200 * grid, background: 'rgba(31,111,255,0.25)' }} />
      {[-1, 1].map((d) => (
        <div key={d} style={{ position: 'absolute', left: 540 + d * 330 * grid, top: 0, bottom: 0, width: 2, background: 'rgba(31,111,255,0.12)' }} />
      ))}
      <div style={{
        position: 'absolute', top: 1180, width: '100%', textAlign: 'center', fontFamily: body, fontWeight: 600, fontSize: 54, color: C.navy,
        opacity: lerp(f, [14, 24], [0, 1]) * lerp(f, [50, 58], [1, 0]), transform: `translateY(${lerp(f, [14, 30], [30, 0])}px)`,
      }}>psst… someone epic is coming</div>
      {[0, 1, 2].map((i) => {
        const a = f / 8 + (i * Math.PI * 2) / 3;
        return (
          <div key={i} style={{ position: 'absolute', left: 540 + Math.cos(a) * 230 * s - 30, top: 960 + Math.sin(a) * 230 * s - 30, opacity: lerp(f, [44, 52], [1, 0]) }}>
            <Star4 size={60} color={[C.gold, C.pink, C.green][i]} color2="#fff" />
          </div>
        );
      })}
      <AbsoluteFill style={{ alignItems: 'center', justifyContent: 'center' }}>
        <Star4 size={260} color={C.sky} color2={C.blue} style={{ transform: `scale(${s * grow}) rotate(${f * 6 + grow * 25}deg)`, filter: 'drop-shadow(0 0 30px rgba(86,194,255,0.8))' }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────────── shared dark stage for the entry ───────────── */
const Stage: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(circle at 50% 50%, #2A6BFF 0%, #0E3AB3 40%, #071A55 100%)', overflow: 'hidden' }}>
      <Rays x={540} y={1000} color="rgba(255,255,255,0.09)" speed={0.4} />
      {Array.from({ length: 40 }, (_, i) => (
        <div key={i} style={{
          position: 'absolute', left: random(`st${i}`) * 1080, top: random(`sy${i}`) * 1920, width: 6, height: 6, borderRadius: 3,
          background: '#fff', opacity: 0.25 + 0.5 * Math.abs(Math.sin(f / 9 + i)),
        }} />
      ))}
      {children}
    </AbsoluteFill>
  );
};

/* ───────────── 2. Grand entry ───────────── */
const Entry: React.FC = () => {
  const f = useCurrentFrame();
  const land = T.land - T.entry; // 70
  const shake = useShake([land], 30);
  // Anticipation: the lights dim, a spotlight clicks on, a shadow grows on the floor... then he drops straight in.
  const floor = 1720;
  const light = lerp(f, [6, 12], [0, 1]) * (f < 16 ? (f % 3 === 0 ? 0.6 : 1) : 1);
  const fallAt = (fr: number) => lerp(fr, [44, land], [0, 1], Easing.in(Easing.quad));
  const bottomAt = (fr: number) => interpolate(fallAt(fr), [0, 1], [-200, floor]);
  const falling = f < land;
  const fall = fallAt(f);
  const shadowS = falling ? lerp(f, [12, land], [0.08, 1], Easing.in(Easing.quad)) : 1;
  const t = f - land;
  const sq = t >= 0 ? 0.26 * Math.exp(-t / 6) * Math.cos(t / 2.1) : 0;
  const stretch = falling ? 0.14 * fall : 0;
  const flash = t >= 0 ? lerp(t, [0, 10], [0.85, 0]) : 0;
  const dark = falling ? 0.55 : lerp(t, [0, 12], [0.55, 0]);
  return (
    <Stage>
      <AbsoluteFill style={{ background: '#020818', opacity: dark }} />
      <AbsoluteFill style={{ transform: shake }}>
        {/* spotlight from above */}
        <div style={{
          position: 'absolute', left: 0, top: 0, width: 1080, height: floor + 60, opacity: light * (falling ? 1 : lerp(t, [0, 20], [1, 0.35])),
          background: 'linear-gradient(180deg, rgba(210,245,255,0.55) 0%, rgba(155,231,255,0.18) 100%)',
          clipPath: 'polygon(43% 0, 57% 0, 88% 100%, 12% 100%)',
        }} />
        <div style={{
          position: 'absolute', left: 540 - 420, top: floor - 90, width: 840, height: 180, borderRadius: '50%', opacity: light,
          background: 'radial-gradient(ellipse, rgba(200,240,255,0.65) 0%, rgba(155,231,255,0.15) 55%, transparent 70%)',
        }} />
        {/* his shadow grows as he comes down */}
        {falling && (
          <div style={{
            position: 'absolute', left: 540 - 300 * shadowS, top: floor - 40 * shadowS - 10, width: 600 * shadowS, height: 80 * shadowS,
            borderRadius: '50%', background: 'rgba(2,8,30,0.55)', filter: 'blur(8px)',
          }} />
        )}
        {/* falling speed streaks */}
        {falling && f > 40 && Array.from({ length: 18 }, (_, i) => (
          <div key={i} style={{
            position: 'absolute', left: 220 + random(`fx${i}`) * 640, top: (((random(`fy${i}`) * 1900 - f * 90) % 1900) + 1900) % 1900,
            width: 5, height: 160 + random(`fh${i}`) * 200, borderRadius: 3, background: 'rgba(255,255,255,0.55)',
          }} />
        ))}
        <Shockwave at={land} x={540} y={floor - 10} flat={0.26} size={1700} color="#9BE7FF" />
        <Shockwave at={land + 2} x={540} y={1150} size={2300} color="#fff" rings={2} />
        {/* dust kicked up by the landing */}
        {t >= 0 && t < 45 && Array.from({ length: 14 }, (_, i) => {
          const dir = i % 2 ? 1 : -1;
          const k = lerp(t, [0, 40], [0, 1], Easing.out(Easing.cubic));
          const r = 120 + random(`dr${i}`) * 140;
          return (
            <div key={i} style={{
              position: 'absolute', left: 540 + dir * (120 + k * (250 + random(`dd${i}`) * 380)) - r / 2,
              top: floor - 60 - k * (40 + random(`du${i}`) * 160) - r / 2, width: r * (0.6 + k), height: r * (0.6 + k) * 0.8,
              borderRadius: '50%', background: `radial-gradient(circle, ${i % 3 ? 'rgba(225,242,255,0.9)' : 'rgba(165,205,255,0.85)'} 0%, rgba(200,230,255,0.4) 45%, transparent 70%)`,
              opacity: lerp(t, [0, 8, 45], [0, 0.9, 0]),
            }} />
          );
        })}
        {/* motion-trail ghosts while falling */}
        {falling && f > 46 && [4, 2].map((d, i) => (
          <Chikoo key={d} pose="jump" x={540} y={bottomAt(f - d)} h={1150} sx={1 - stretch * 0.5} sy={1 + stretch} opacity={[0.15, 0.3][i]} shadow={false} idle={false} />
        ))}
        {f > 42 && (
          <Chikoo
            pose={falling ? 'jump' : 'tada'} x={540} y={falling ? bottomAt(f) : floor} h={1150}
            rot={falling ? 3 : 0} sx={falling ? 1 - stretch * 0.5 : 1 + sq * 0.8} sy={falling ? 1 + stretch : 1 - sq}
            glow={falling ? 'rgba(155,231,255,0.6)' : 'rgba(155,231,255,0.35)'} shadow={!falling} idle={!falling}
          />
        )}
        <Confetti at={land + 1} x={540} y={1250} n={110} power={1.2} seed="land" />
        {/* title */}
        <div style={{ position: 'absolute', top: 110, width: '100%' }}>
          <div style={{ textAlign: 'center', transform: `scale(${useSpring(128, { damping: 8 })})` }}>
            <Text3D text="MR." size={110} color={C.gold} side="#B36B00" depth={10} />
          </div>
          <div style={{ marginTop: 6 }}>
            <SlamWord text="CHIKOO" size={210} delay={90} colors={BRAND} side={C.navy} stroke="#fff" stagger={6} />
          </div>
        </div>
        <div style={{ position: 'absolute', top: 545, width: '100%', textAlign: 'center' }}>
          <Chip text="HAS ARRIVED!" bg={C.pink} color="#fff" size={58} s={useSpring(138, { damping: 9 })} rot={-4} />
        </div>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: '#fff', opacity: flash }} />
    </Stage>
  );
};

/* ───────────── 3. Wink ───────────── */
const Wink: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = lerp(f, [0, 50], [1, 1.32], Easing.inOut(Easing.cubic));
  const ping = useSpring(8, { damping: 7 });
  return (
    <Stage>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: '50% 48%' }}>
        <Chikoo pose={f < 6 ? 'tada' : 'wink'} x={540} y={1720} h={1150} glow="rgba(155,231,255,0.35)" />
        <div style={{ position: 'absolute', left: 300, top: 640, transform: `scale(${ping}) rotate(${f * 5}deg)` }}>
          <Star4 size={120} color="#fff" color2={C.gold} />
        </div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', top: 170, width: '100%', textAlign: 'center' }}>
        <Chip text="Your AI learning buddy ✨" bg="#fff" color={C.navy} size={64} s={useSpring(10, { damping: 9 })} rot={-3} />
      </div>
    </Stage>
  );
};

/* ───────────── 4. Learn: phone flips in with the real lesson map ───────────── */
const PopOut: React.FC<{ at: number; from: [number, number]; to: [number, number]; children: React.ReactNode; spin?: number }> = ({ at, from, to, children, spin = 0 }) => {
  const s = useSpring(at, { damping: 10, stiffness: 120 });
  const f = useCurrentFrame();
  if (s <= 0.001) return null;
  const x = interpolate(s, [0, 1], [from[0], to[0]]);
  const y = interpolate(s, [0, 1], [from[1], to[1]]) + Math.sin((f - at) / 9) * 10;
  return (
    <div style={{ position: 'absolute', left: x, top: y, transform: `translate(-50%,-50%) scale(${0.2 + s * 1.0}) rotate(${(1 - s) * spin + Math.sin(f / 12) * 3}deg)` }}>
      {children}
    </div>
  );
};
const CheckNode: React.FC = () => (
  <div style={{
    width: 170, height: 170, borderRadius: '50%', background: 'linear-gradient(180deg,#3EE6B4,#10B985)', boxShadow: '0 16px 0 #0A8F67, 0 30px 50px rgba(10,26,79,0.25)',
    display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 100, fontWeight: 700, fontFamily: body,
  }}>✓</div>
);
const Learn: React.FC = () => {
  const f = useCurrentFrame();
  const ph = useSpring(2, { damping: 13, stiffness: 90 });
  const pulse = (f - 62) % 30;
  return (
    <AbsoluteFill>
      <SkyBG />
      <Rays x={700} y={1050} color="rgba(255,255,255,0.45)" speed={0.3} />
      <div style={{ position: 'absolute', top: 110, width: '100%' }}>
        <SlamWord text="BITE-SIZED" size={130} delay={4} colors={['#fff']} side={C.blue} stroke={C.blue} stagger={2} />
        <div style={{ height: 14 }} />
        <SlamWord text="AI LESSONS" size={130} delay={14} colors={[C.gold]} side="#B36B00" stroke="#fff" stagger={2} />
      </div>
      <Phone
        src={ui('map')} x={interpolate(ph, [0, 1], [1400, 715])} y={1100} w={520}
        rotY={interpolate(ph, [0, 1], [-80, -14]) + Math.sin(f / 20) * 3} rotX={6} rot={interpolate(ph, [0, 1], [25, 4])}
        glow="rgba(255,214,90,0.55)"
      />
      <PopOut at={30} from={[700, 760]} to={[200, 560]} spin={-200}><CheckNode /></PopOut>
      <PopOut at={40} from={[760, 870]} to={[400, 720]} spin={200}><CheckNode /></PopOut>
      <PopOut at={54} from={[715, 1110]} to={[300, 960]} spin={-120}>
        <div style={{ position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          {pulse >= 0 && f > 62 && (
            <div style={{
              position: 'absolute', top: 95, left: '50%', width: 210, height: 210, marginLeft: -105, marginTop: -105, borderRadius: '50%',
              border: '8px solid rgba(255,46,126,0.6)', transform: `scale(${1 + pulse / 18})`, opacity: 1 - pulse / 30,
            }} />
          )}
          <div style={{
            width: 210, height: 210, borderRadius: '50%', background: 'linear-gradient(180deg,#FF5C9D,#F0186A)', boxShadow: '0 18px 0 #B00F4D, 0 30px 60px rgba(240,24,106,0.45)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="90" height="90" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#fff" /></svg>
          </div>
          <div style={{ marginTop: 34 }}><Chip text="START NOW" color="#0A8F67" size={46} rot={0} /></div>
        </div>
      </PopOut>
      <Chikoo pose="point" x={interpolate(useSpring(10, { damping: 12 }), [0, 1], [-300, 270])} y={1960} h={860} />
    </AbsoluteFill>
  );
};

/* ───────────── 5. Earn: stats fly out of the app's top bar ───────────── */
const StatCard: React.FC<{ i: number; at: number; icon: React.ReactNode; value: number; label: string; color: string; suffix?: string }> = ({
  i, at, icon: ic, value, label, color, suffix = '',
}) => {
  const f = useCurrentFrame();
  const s = useSpring(at, { damping: 11, stiffness: 130 });
  const col = i % 2, row = Math.floor(i / 2);
  const tx = 60 + col * 500, ty = 610 + row * 330;
  const x = interpolate(s, [0, 1], [440, tx]);
  const y = interpolate(s, [0, 1], [410, ty]);
  const n = Math.round(lerp(f, [at + 6, at + 40], [0, value], Easing.out(Easing.cubic)));
  return (
    <div style={{ position: 'absolute', left: x, top: y, width: 460, perspective: 900, opacity: s > 0.01 ? 1 : 0 }}>
      <div style={{
        background: '#fff', borderRadius: 44, padding: '30px 30px', display: 'flex', alignItems: 'center', gap: 24,
        boxShadow: `0 16px 0 ${color}, 0 34px 60px rgba(10,26,79,0.2)`, border: `5px solid ${color}`,
        transform: `scale(${0.3 + 0.7 * s}) rotateY(${Math.sin((f + i * 20) / 16) * 10}deg) rotateX(${Math.cos((f + i * 15) / 18) * 6}deg)`,
      }}>
        <div style={{ width: 150, height: 150, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${Math.sin((f + i * 9) / 8) * 8}deg)` }}>{ic}</div>
        <div>
          <div style={{ fontFamily: display, fontSize: 84, color: C.ink, lineHeight: 1 }}>{n.toLocaleString('en-US')}{suffix}</div>
          <div style={{ fontFamily: body, fontWeight: 600, fontSize: 36, color: '#6B7A99' }}>{label}</div>
        </div>
      </div>
    </div>
  );
};
const Earn: React.FC = () => {
  const f = useCurrentFrame();
  const bar = useSpring(6, { damping: 10 });
  return (
    <AbsoluteFill>
      <SkyBG tint="#FFE7C2" />
      <Rays x={540} y={950} color="rgba(255,255,255,0.5)" speed={0.3} />
      <div style={{ position: 'absolute', top: 110, width: '100%' }}>
        <SlamWord text="EARN STREAKS" size={112} delay={0} colors={['#fff']} side={C.orange} stroke={C.orange} stagger={2} />
        <div style={{ height: 10 }} />
        <SlamWord text="& REWARDS" size={112} delay={12} colors={[C.gold]} side="#B36B00" stroke="#fff" stagger={2} />
      </div>
      <div style={{ position: 'absolute', left: 60, top: 420, width: 960, transform: `scale(${bar})` }}>
        <Img src={ui('statbar')} style={{ width: '100%', borderRadius: 60, boxShadow: '0 20px 40px rgba(10,26,79,0.2)' }} />
      </div>
      <StatCard i={0} at={18} icon={<Img src={icon('streak.webp')} style={{ width: 150 }} />} value={7} suffix="d" label="Day streak" color={C.orange} />
      <StatCard i={1} at={24} icon={<Img src={icon('cookies.webp')} style={{ width: 150 }} />} value={23015} label="Cookies" color="#C98A3A" />
      <StatCard i={2} at={30} icon={<Heart size={140} />} value={5} label="Lives" color={C.red} />
      <StatCard i={3} at={36} icon={<Bolt size={140} />} value={6300} label="Total XP" color="#5B6CFF" />
      {/* cookie shower */}
      {Array.from({ length: 16 }, (_, i) => {
        const t = f - 60 - random(`ck${i}`) * 30;
        if (t < 0) return null;
        return (
          <Img key={i} src={icon('cookies.webp')} style={{
            position: 'absolute', width: 80 + random(`cs${i}`) * 50, left: random(`cx${i}`) * 1000, top: -150 + t * t * 0.9,
            transform: `rotate(${t * 9}deg)`,
          }} />
        );
      })}
      <Img src={icon('Chest.webp')} style={{
        position: 'absolute', width: 270, left: 760, top: 1560, transform: `scale(${useSpring(44, { damping: 7 })}) rotate(${Math.sin(f / 3) * (f > 60 && f < 80 ? 8 : 1)}deg)`,
      }} />
      <Chikoo pose="fist" x={420} y={1960} h={720} sy={1} />
    </AbsoluteFill>
  );
};

/* ───────────── 6. Compete: podium (fictional players, not real users) ───────────── */
const Block: React.FC<{ x: number; w: number; h: number; at: number; place: number; top: string; face: string; side: string; name: string; xp: number; you?: boolean }> = ({
  x, w, h, at, place, top, face, side, name, xp, you,
}) => {
  const s = useSpring(at, { damping: 12, stiffness: 110 });
  const a = useSpring(at + 12, { damping: 8 });
  const base = 1420;
  return (
    <>
      <div style={{ position: 'absolute', left: x - w / 2, top: base - h * s, width: w, height: h * s, background: `linear-gradient(90deg, ${face} 70%, ${side})`, borderRadius: '18px 18px 0 0', overflow: 'hidden' }}>
        <div style={{ height: 34, background: top }} />
        <div style={{ textAlign: 'center', fontFamily: display, fontSize: 130, color: 'rgba(19,33,61,0.75)', marginTop: 20 }}>{place}</div>
      </div>
      <div style={{ position: 'absolute', left: x, top: base - h * s - 150, transform: `translate(-50%,-50%) scale(${a})`, textAlign: 'center' }}>
        <div style={{
          width: you ? 190 : 160, height: you ? 190 : 160, borderRadius: '50%', margin: '0 auto', border: `8px solid ${you ? C.gold : '#fff'}`,
          background: you ? '#fff' : `linear-gradient(135deg, ${face}, ${side})`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontFamily: display, fontSize: 80, color: '#fff', boxShadow: '0 14px 30px rgba(0,0,0,0.25)',
        }}>
          {you ? <Img src={staticFile('assets/promo/poses/lookup.png')} style={{ width: 300, marginTop: 120 }} /> : name[0]}
        </div>
        <div style={{ fontFamily: body, fontWeight: 700, fontSize: 44, color: '#fff', marginTop: 8 }}>{name}</div>
        <Chip text={`⚡ ${xp} XP`} bg="rgba(255,255,255,0.2)" color="#FFE38A" size={34} rot={0} style={{ boxShadow: 'none' }} />
      </div>
    </>
  );
};
const Rank: React.FC = () => {
  const f = useCurrentFrame();
  const wipe = lerp(f, [0, 14], [0, 1500], Easing.out(Easing.cubic));
  const crownT = f - 50;
  const crownS = useSpring(50, { damping: 6, stiffness: 140 });
  const crownY = interpolate(crownS, [0, 1], [-300, 760]);
  const shake = useShake([62], 16);
  return (
    <AbsoluteFill style={{ clipPath: `circle(${wipe}px at 540px 960px)`, background: 'radial-gradient(circle at 50% 45%, #8A7CFF 0%, #6C5CE7 45%, #3E2DB8 100%)', overflow: 'hidden' }}>
      <Rays x={540} y={900} color="rgba(255,255,255,0.09)" speed={0.5} />
      <AbsoluteFill style={{ transform: shake }}>
        <div style={{ position: 'absolute', top: 110, width: '100%' }}>
          <SlamWord text="CLIMB THE" size={120} delay={6} colors={['#fff']} side="#2A1C8F" stroke="#2A1C8F" stagger={2} />
          <div style={{ height: 10 }} />
          <SlamWord text="LEADERBOARD" size={120} delay={16} colors={[C.gold]} side="#2A1C8F" stroke="#fff" stagger={2} />
        </div>
        <Block x={240} w={270} h={330} at={14} place={2} top="#FFFFFF" face="#E6ECF5" side="#AEB9CC" name="Zoya" xp={685} />
        <Block x={540} w={290} h={470} at={22} place={1} top="#FFF3B0" face="#FFC83D" side="#E39A12" name="You!" xp={1000} you />
        <Block x={840} w={270} h={250} at={30} place={3} top="#FFD7B0" face="#E89B5E" side="#B8662E" name="Arjun" xp={570} />
        {crownT >= 0 && (
          <Img src={icon('trophy.webp')} style={{ position: 'absolute', left: 540 - 105, top: crownY - 230, width: 210, transform: `rotate(${Math.sin(f / 6) * 4}deg)` }} />
        )}
        <Confetti at={62} x={540} y={780} n={90} seed="rank" />
        <Twinkles n={10} area={[60, 650, 960, 700]} seed="rk" from={60} />
        <div style={{ position: 'absolute', top: 1470, width: '100%', textAlign: 'center' }}>
          <Chip text="🔥 #1 this week · +200 XP" bg="linear-gradient(90deg,#FF7A1A,#E8381E)" color="#fff" size={54} s={useSpring(70, { damping: 9 })} rot={-2} />
        </div>
        <Chikoo pose="lookup" x={540} y={2120} h={560} shadow={false} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────────── 7. LEARN · PLAY · WIN ───────────── */
const Beat: React.FC<{ word: string; pose: string; bg: string; side: string; colors: string[] }> = ({ word, pose, bg, side, colors }) => {
  const f = useCurrentFrame();
  const pop = useSpring(4, { damping: 9, stiffness: 150 });
  const shake = useShake([6], 18);
  return (
    <AbsoluteFill style={{ background: bg, overflow: 'hidden' }}>
      <Rays x={540} y={1100} color="rgba(255,255,255,0.14)" speed={1.2} count={14} />
      <AbsoluteFill style={{ transform: shake }}>
        <div style={{ position: 'absolute', top: 280, width: '100%', transform: `scale(${lerp(f, [0, 6], [2.6, 1], Easing.out(Easing.back(2)))})`, opacity: lerp(f, [0, 3], [0, 1]) }}>
          <div style={{ textAlign: 'center' }}><Text3D text={word} size={250} color={colors[0]} side={side} stroke="#fff" depth={18} /></div>
        </div>
        <Chikoo pose={pose} x={540} y={1880 + (1 - pop) * 900} h={1080} rot={(1 - pop) * -20} />
        <Twinkles n={8} area={[40, 600, 1000, 700]} seed={word} colors={['#fff', C.gold]} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const Kinetic: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={40}><Beat word="LEARN." pose="think" bg="radial-gradient(circle,#4F95FF,#1F4FD1)" side="#0E2C8A" colors={['#fff']} /></Sequence>
    <Sequence from={40} durationInFrames={40}><Beat word="PLAY." pose="jump" bg="radial-gradient(circle,#FF7CC0,#D81B6A)" side="#7A0A3A" colors={['#fff']} /></Sequence>
    <Sequence from={80} durationInFrames={40}><Beat word="WIN!" pose="fist" bg="radial-gradient(circle,#FFE07A,#FF9F1A)" side="#8A4B00" colors={['#fff']} /></Sequence>
    <StarWipe at={30} color="#fff" color2="#FFD6EC" dur={10} />
    <StarWipe at={70} color="#fff" color2="#FFF1C2" dur={10} />
  </AbsoluteFill>
);

/* ───────────── 8. Outro ───────────── */
const PlayBadge: React.FC = () => (
  <div style={{ display: 'inline-flex', alignItems: 'center', gap: 26, background: '#0B0F1A', borderRadius: 34, padding: '22px 52px 22px 40px', boxShadow: '0 14px 0 #000, 0 30px 60px rgba(10,26,79,0.35)', border: '4px solid #3a4157' }}>
    <svg width="78" height="86" viewBox="0 0 30 33">
      <path d="M1 1.5 17 16.5 1 31.5c-.6-.3-1-1-1-1.8V3.3c0-.8.4-1.5 1-1.8z" fill="#2EC27E" />
      <path d="M22.3 11.3 17 16.5 1 1.5c.5-.3 1.2-.3 1.8 0z" fill="#2F80ED" />
      <path d="M22.3 21.7 2.8 32.5c-.6.3-1.3.3-1.8 0l16-15z" fill="#FF5A5F" />
      <path d="m22.3 11.3 5.8 3.2c1.2.7 1.2 2.4 0 3.1l-5.8 3.2-5.3-5.3z" fill="#FFB020" />
    </svg>
    <div style={{ color: '#fff', fontFamily: body, lineHeight: 1.05 }}>
      <div style={{ fontSize: 30, fontWeight: 600, opacity: 0.85 }}>DOWNLOAD FREE ON</div>
      <div style={{ fontSize: 62, fontWeight: 700 }}>Google Play</div>
    </div>
  </div>
);
const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const ph = useSpring(8, { damping: 12, stiffness: 90 });
  const badge = useSpring(40, { damping: 9 });
  return (
    <AbsoluteFill>
      <SkyBG />
      <Rays x={720} y={1050} color="rgba(255,255,255,0.55)" speed={0.35} />
      <div style={{ position: 'absolute', top: 110, width: '100%' }}>
        <SlamWord text="CHIKOO" size={220} delay={2} colors={BRAND} side={C.navy} stroke="#fff" stagger={4} />
      </div>
      <div style={{
        position: 'absolute', top: 400, width: '100%', textAlign: 'center', fontFamily: body, fontWeight: 700, fontSize: 58, color: C.navy,
        opacity: lerp(f, [26, 36], [0, 1]), transform: `translateY(${lerp(f, [26, 40], [30, 0])}px)`,
      }}>AI lessons that feel like a game</div>
      <Twinkles n={14} area={[480, 520, 560, 1100]} seed="out" from={10} />
      <Phone
        src={ui('profile')} x={interpolate(ph, [0, 1], [1300, 740])} y={1080 + Math.sin(f / 18) * 14} w={430}
        rotY={interpolate(ph, [0, 1], [-70, -14])} rotX={4} rot={interpolate(ph, [0, 1], [20, 5])} glow="rgba(255,214,90,0.6)"
      />
      <Chikoo pose="present" x={interpolate(useSpring(14, { damping: 12 }), [0, 1], [-400, 330])} y={1640} h={1000} />
      <Confetti at={6} x={540} y={600} n={80} seed="outro" power={0.9} />
      <div style={{ position: 'absolute', top: 1650, width: '100%', textAlign: 'center', transform: `scale(${badge * (1 + Math.sin(f / 6) * 0.02)})` }}>
        <PlayBadge />
      </div>
      <div style={{
        position: 'absolute', top: 1838, width: '100%', textAlign: 'center', fontFamily: body, fontWeight: 700, fontSize: 46, color: C.blue,
        opacity: lerp(f, [56, 66], [0, 1]), letterSpacing: 2,
      }}>mrchikoo.com</div>
    </AbsoluteFill>
  );
};

/* ───────────── sound cues ───────────── */
const SFX: Array<[number, string, number]> = [
  [8, 'sparkle', 0.5], [44, 'riser', 0.6], [70, 'whoosh', 0.8],
  [T.entry + 8, 'tick', 0.9], [T.entry + 10, 'swoosh_low', 0.7], [T.entry + 44, 'whoosh', 1], [T.land, 'impact', 1],
  ...Array.from({ length: 6 }, (_, i) => [T.entry + 90 + i * 6, 'pop', 0.6] as [number, string, number]),
  [T.entry + 128, 'pop', 0.7], [T.entry + 138, 'ding', 0.6],
  [T.wink + 8, 'sparkle', 0.7], [T.learn - 14, 'whoosh', 0.8],
  [T.learn + 4, 'swoosh_low', 0.8], [T.learn + 30, 'pop', 0.7], [T.learn + 40, 'pop', 0.7], [T.learn + 54, 'boing', 0.6], [T.learn + 70, 'correct', 0.5],
  [T.earn - 6, 'whoosh', 0.7], [T.earn + 6, 'pop', 0.6], [T.earn + 18, 'pop', 0.6], [T.earn + 24, 'pop', 0.6], [T.earn + 30, 'pop', 0.6], [T.earn + 36, 'pop', 0.6],
  [T.earn + 44, 'boing', 0.5], [T.earn + 60, 'sparkle', 0.5],
  [T.rank, 'whoosh', 0.8], [T.rank + 14, 'swoosh_low', 0.6], [T.rank + 22, 'swoosh_low', 0.6], [T.rank + 50, 'whoosh', 0.5], [T.rank + 62, 'impact', 0.7], [T.rank + 64, 'ding', 0.6],
  [T.kin + 4, 'impact', 0.8], [T.kin + 30, 'whoosh', 0.6], [T.kin + 44, 'impact', 0.8], [T.kin + 70, 'whoosh', 0.6], [T.kin + 84, 'impact', 0.9],
  [T.outro, 'whoosh', 0.7], [T.outro + 4, 'sparkle', 0.6], [T.outro + 40, 'pop', 0.7], [T.outro + 46, 'correct', 0.6],
];

export const Promo: React.FC = () => (
  <AbsoluteFill style={{ background: '#071A55', fontFamily: body }}>
    <Sequence durationInFrames={T.entry}><Spark /></Sequence>
    <Sequence from={T.entry} durationInFrames={T.wink - T.entry}><Entry /></Sequence>
    <Sequence from={T.wink} durationInFrames={T.learn - T.wink}><Wink /></Sequence>
    <Sequence from={T.learn} durationInFrames={T.earn - T.learn}><Learn /></Sequence>
    <Sequence from={T.earn} durationInFrames={T.rank - T.earn}><Earn /></Sequence>
    <Sequence from={T.rank} durationInFrames={T.kin - T.rank}><Rank /></Sequence>
    <Sequence from={T.kin} durationInFrames={T.outro - T.kin}><Kinetic /></Sequence>
    <Sequence from={T.outro} durationInFrames={T.end - T.outro}><Outro /></Sequence>
    {/* scene cuts */}
    <StarWipe at={T.learn - 14} color="#fff" color2="#CFEAFF" dur={14} />
    <StarWipe at={T.earn - 12} color="#fff" color2="#FFE7C2" dur={12} />
    <StarWipe at={T.outro - 12} color="#fff" color2="#CFEAFF" dur={12} />
    <Audio src={staticFile('audio/promo/music.wav')} volume={0.85} />
    {SFX.map(([at, name, vol], i) => (
      <Sequence key={i} from={at} durationInFrames={90}><Audio src={staticFile(`sfx/${name}.wav`)} volume={vol} /></Sequence>
    ))}
  </AbsoluteFill>
);
