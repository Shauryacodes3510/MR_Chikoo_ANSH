// Synthesises the sound-effect kit with ffmpeg: nothing to download, no licensing questions.
// Usage: node scripts/sfx.mjs
import fs from 'node:fs';
import { p, ffmpeg } from './lib.mjs';

const R = 44100;
const evalSfx = (expr, d) => ['-f', 'lavfi', '-i', `aevalsrc='${expr}':s=${R}:d=${d}`];
const noise = (color, d, amp = 0.6) => ['-f', 'lavfi', '-i', `anoisesrc=color=${color}:amplitude=${amp}:d=${d}:r=${R}`];

const kit = {
  // UI-ish accents
  pop: { in: evalSfx('0.8*sin(2*PI*(300+2200*t)*t)*exp(-28*t)', 0.18) },
  ding: { in: evalSfx('0.45*sin(2*PI*1318.5*t)*exp(-3.5*t)+0.2*sin(2*PI*2637*t)*exp(-6*t)+0.12*sin(2*PI*1975.5*t)*exp(-5*t)', 1.4) },
  sparkle: {
    in: evalSfx(
      '0.3*(sin(2*PI*2093*t)*exp(-9*t)+gte(t,0.07)*sin(2*PI*2637*t)*exp(-9*(t-0.07))+gte(t,0.14)*sin(2*PI*3136*t)*exp(-9*(t-0.14))+gte(t,0.21)*sin(2*PI*4186*t)*exp(-7*(t-0.21)))',
      0.9,
    ),
  },
  boing: { in: evalSfx('0.6*sin(2*PI*(180+90*sin(2*PI*9*t))*t)*exp(-3*t)', 0.8) },
  tick: { in: evalSfx('0.7*sin(2*PI*2400*t)*exp(-90*t)', 0.06) },
  correct: { in: evalSfx('0.4*(lt(t,0.12)*sin(2*PI*880*t)+gte(t,0.12)*sin(2*PI*1318.5*t)*exp(-4*(t-0.12)))', 0.8) },
  riser: { in: evalSfx('0.35*sin(2*PI*(150*t+500*t*t))*(t/1.6)+0.05*(random(0)-0.5)*(t/1.6)', 1.6) },
  // Air movement: band-limited noise shaped into a swell
  whoosh: { in: noise('pink', 0.7, 0.9), af: "highpass=f=400,lowpass=f=5000,volume='sin(PI*t/0.7)^2':eval=frame" },
  swoosh_low: { in: noise('brown', 0.9, 0.9), af: "lowpass=f=900,volume='sin(PI*t/0.9)^2*1.6':eval=frame" },
  // Weather / jungle ambience
  thunder: {
    in: noise('brown', 3.5, 1),
    af: "lowpass=f=260,volume='min(1,t*12)*exp(-1.1*t)*2.6':eval=frame,acompressor",
  },
  rain: { in: noise('pink', 12, 0.5), af: 'highpass=f=700,lowpass=f=7000,volume=0.35,afade=t=in:d=1,afade=t=out:st=11:d=1' },
  wind: { in: noise('brown', 10, 0.8), af: "lowpass=f=500,volume='0.6+0.4*sin(2*PI*0.25*t)':eval=frame,afade=t=in:d=1.5,afade=t=out:st=8.5:d=1.5" },
  chirp: {
    in: evalSfx('0.25*sin(2*PI*(3200+900*sin(2*PI*28*t))*t)*(lt(mod(t,0.5),0.12))*exp(-2*t)', 1.5),
  },
  heartbeat: {
    in: evalSfx('0.9*sin(2*PI*55*t)*(exp(-25*mod(t,0.8))+0.7*gte(mod(t,0.8),0.18)*exp(-25*(mod(t,0.8)-0.18)))', 2.4),
  },
  // Gentle bed used when Lyria music is not available
  pad: {
    in: evalSfx(
      '0.06*(sin(2*PI*261.6*t)+sin(2*PI*329.6*t)+sin(2*PI*392*t)+0.6*sin(2*PI*523.2*t))*(0.8+0.2*sin(2*PI*0.2*t))',
      30,
    ),
    af: 'afade=t=in:d=2,afade=t=out:st=27:d=3',
  },
};

fs.mkdirSync(p('sfx'), { recursive: true });
for (const [name, def] of Object.entries(kit)) {
  const out = p('sfx', `${name}.wav`);
  const args = [...def.in];
  if (def.af) args.push('-af', def.af);
  args.push('-ac', '2', out);
  ffmpeg(args);
  console.log('sfx', name);
}
