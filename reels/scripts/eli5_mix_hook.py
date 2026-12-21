"""Mix the 3D skit (hook / humour / CTA) voice lines: Shaurya gets the kid voice, Chikoo stays Puck.

    cd reels
    python scripts/chikoo_voice.py gen eli5_hook           # every line is recorded with voice Puck
    python scripts/eli5_mix_hook.py eli5_hook shaurya,chikoo,shaurya,chikoo public/eli5/eli5_hook.wav src/eli5/eli5_hook_timing.json

What it does to each line:
  - trims the silence at both ends
  - SHAURYA (10-year-old boy): rubberband pitch x1.42 and tempo x1.12 -> a funny kid voice from the same Puck take
  - CHIKOO: atempo 1.15 (a little snappier), nothing else
Then it lays the lines one after another, adds a pop at the start and a whoosh just before the eye-zoom,
and writes the timing JSON that Eli5Hook.tsx reads (lines, per-frame mouth loudness, zoom frame, skitEnd frame).
Needs: ffmpeg built with rubberband (the gyan.dev "full" build on Windows has it), numpy.
Optional files audio/<id>/sfx_pop.wav and sfx_whoosh.wav (copies of reels/sfx/pop.wav and whoosh.wav).
"""
import json, os, subprocess, sys, wave
import numpy as np

vid, who_csv, out_wav, out_json = sys.argv[1:5]
WHO = who_csv.split(',')
FPS, SR = 30, 24000
TRIM = 'silenceremove=start_periods=1:start_threshold=-40dB,areverse,silenceremove=start_periods=1:start_threshold=-40dB,areverse'
FX = {'shaurya': 'rubberband=pitch=1.42:tempo=1.12', 'chikoo': 'atempo=1.15'}


def read(src, fx):
    tmp = '_hook_tmp.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-af', f'{TRIM},{fx}', '-ar', str(SR), '-ac', '1', tmp], check=True)
    w = wave.open(tmp); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32); w.close()
    os.remove(tmp); return a


V = [read(f'audio/{vid}/{i:02d}.wav', FX[w]) for i, w in enumerate(WHO)]
t, lines = 0.45, []
for i, a in enumerate(V):
    lines.append({'who': WHO[i], 'start': round(t, 3), 'dur': round(len(a) / SR, 3)})
    t += len(a) / SR + (0.08 if i < len(V) - 1 else 0)
skit_end = t + 0.25
out = np.zeros(int(skit_end * SR) + SR, np.float32)


def put(a, st, g=1.0):
    s = int(st * SR); out[s:s + len(a)] += a[:len(out) - s] * g


for l, a in zip(lines, V):
    put(a, l['start'])
for name, at, g in (('sfx_pop', 0.25, 0.8), ('sfx_whoosh', skit_end - 0.9, 1.1)):
    p = f'audio/{vid}/{name}.wav'
    if os.path.exists(p):
        put(read(p, 'anull'), at, g)
out = out[:int(skit_end * SR)]; out *= min(1, 30000 / np.abs(out).max())
env = {w: np.zeros(int(skit_end * FPS) + 2) for w in set(WHO)}
for l, a in zip(lines, V):
    for f in range(int(len(a) / SR * FPS)):
        seg = a[int(f * SR / FPS):int((f + 1) * SR / FPS)]
        env[l['who']][int(l['start'] * FPS) + f] = float(np.sqrt((seg ** 2).mean()))
for k in env:
    m = np.percentile(env[k][env[k] > 0], 90); env[k] = [round(min(1, v / m), 2) for v in env[k]]
w = wave.open(out_wav, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.astype(np.int16).tobytes()); w.close()
json.dump({'lines': lines, 'zoom': round((skit_end - 0.9) * FPS), 'skitEnd': round(skit_end * FPS), 'mouth': env}, open(out_json, 'w'))
print('skit', round(skit_end, 2), 's', [(l['who'], l['start'], l['dur']) for l in lines])
