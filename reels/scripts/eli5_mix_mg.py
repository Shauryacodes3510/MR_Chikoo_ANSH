"""Mix Chikoo's motion-graphics (MG) voice lines into one wav + a per-word timing JSON.

    cd reels
    python scripts/chikoo_voice.py gen w2l1_mg              # makes audio/w2l1_mg/00.wav, 01.wav ...
    python scripts/eli5_mix_mg.py w2l1_mg public/eli5/w2l1_mg.wav src/eli5/w2l1_mg_timing.json

Each line is sped up a little (TEMPO), lines are placed one after another with GAP seconds between them,
and every word gets a start time spread over the line's speech spans (good enough for word-by-word captions).
The timing JSON is what MG.tsx reads: {"total": s, "lines": [{"start", "dur", "words": [{"w", "t"}]}]}.
Needs: ffmpeg on PATH, numpy.
"""
import json, os, subprocess, sys, wave
import numpy as np

vid, out_wav, out_json = sys.argv[1:4]
TEMPO = float(os.environ.get('TEMPO', '1.05'))
GAP, LEAD, TAIL, SR = 0.25, 0.45, 0.6, 24000
say = [l['say'] for l in json.load(open(f'src/voice/{vid}.json', encoding='utf-8'))]


def spans(wav):  # speech spans in seconds, from chikoo_voice.py times
    out = subprocess.run([sys.executable, 'scripts/chikoo_voice.py', 'times', wav], capture_output=True, text=True).stdout
    return [tuple(map(float, p.split('-'))) for p in out.split('speech:')[1].split()]


def read(wav):
    tmp = '_mix_tmp.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', f'atempo={TEMPO}', '-ar', str(SR), '-ac', '1', tmp], check=True)
    w = wave.open(tmp); a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32); w.close()
    os.remove(tmp); return a


t, lines, clips = LEAD, [], []
for i, text in enumerate(say):
    src = f'audio/{vid}/{i:02d}.wav'
    a = read(src); sp = [(x / TEMPO, y / TEMPO) for x, y in spans(src)]
    words = text.split(); w8 = [len(w) + 1 for w in words]; tot = sum(w8); speech = sum(y - x for x, y in sp)
    out, acc = [], 0
    for w, c in zip(words, w8):
        pos, k = acc / tot * speech, 0
        while k < len(sp) - 1 and pos > sp[k][1] - sp[k][0]:
            pos -= sp[k][1] - sp[k][0]; k += 1
        out.append({'w': w, 't': round(t + sp[k][0] + pos, 3)}); acc += c
    lines.append({'start': round(t, 3), 'dur': round(len(a) / SR, 3), 'words': out}); clips.append((t, a))
    t += len(a) / SR + GAP
total = t + TAIL
mix = np.zeros(int(total * SR) + SR, np.float32)
for st, a in clips:
    s = int(st * SR); mix[s:s + len(a)] += a
mix = mix[:int(total * SR)]; mix *= min(1, 30000 / np.abs(mix).max())
w = wave.open(out_wav, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(mix.astype(np.int16).tobytes()); w.close()
json.dump({'total': round(total, 3), 'lines': lines}, open(out_json, 'w', encoding='utf-8'), ensure_ascii=False)
print('MG total', round(total, 2), 's, line starts', [l['start'] for l in lines])
