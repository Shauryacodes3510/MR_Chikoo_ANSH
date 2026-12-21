"""Copy audio/w2lN_new/NN.wav to public/l810/N_NN.wav and write word timings to src/eli5/w2l810_words.json
(silencedetect speech spans; words spread across the spans by character length)."""
import json, os, re, shutil, subprocess
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = {}
for n in (8, 9, 10):
    lines = json.load(open(os.path.join(R, 'src', 'voice', f'w2l{n}_new.json'), encoding='utf-8'))
    for i, L in enumerate(lines):
        src = os.path.join(R, 'audio', f'w2l{n}_new', f'{i:02d}.wav'); k = f'{n}_{i:02d}'
        shutil.copy(src, os.path.join(R, 'public', 'l810', f'{k}.wav'))
        o = subprocess.run(['ffmpeg', '-hide_banner', '-i', src, '-af', 'silencedetect=noise=-35dB:d=0.18', '-f', 'null', '-'], capture_output=True, text=True).stderr
        m = re.search(r'Duration: (\d+):(\d+):([0-9.]+)', o); dur = int(m.group(2)) * 60 + float(m.group(3))
        st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', o)]; en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', o)]
        sil = list(zip(st, en + [dur] * (len(st) - len(en))))
        spans, cur = [], 0.0
        for a, b in sil:
            if a > cur + 0.05: spans.append((cur, a))
            cur = b
        if cur < dur - 0.05: spans.append((cur, dur))
        words = L['say'].split(); total = sum(e - s for s, e in spans); chars = sum(len(w) + 1 for w in words)
        res, acc = [], 0.0
        def at(x):  # speech-time -> clock time
            for s, e in spans:
                if x <= e - s: return s + x
                x -= e - s
            return spans[-1][1]
        for w in words:
            res.append({'w': w, 't': round(at(acc / chars * total), 3)}); acc += len(w) + 1
        out[k] = {'dur': round(dur, 2), 'start': round(spans[0][0], 3), 'end': round(spans[-1][1], 3), 'words': res}
json.dump(out, open(os.path.join(R, 'src', 'eli5', 'w2l810_words.json'), 'w'), ensure_ascii=False)
print(len(out), 'lines')
