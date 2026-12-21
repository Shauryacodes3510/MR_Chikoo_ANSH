"""World 4 L8-L10 3D skits: build each skit's audio from original-video pieces (Shaurya, unchanged Chikoo) + new Chikoo
lines (audio/w2lN_new), and write per-line frame ranges + a mouth envelope to src/eli5/l810_skits.json.
Usage: python -I scripts/w2l810_skit_audio.py [8 9 10]"""
import json, os, re, subprocess, sys, wave
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(R, 'public', 'l810')
def span(wav):
    o = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', 'silencedetect=noise=-32dB:d=0.12', '-f', 'null', '-'], capture_output=True, text=True).stderr
    st = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', o)]; en = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', o)]
    d = float(re.search(r'Duration: (\d+):(\d+):([0-9.]+)', o).group(3)) + 60 * int(re.search(r'Duration: (\d+):(\d+)', o).group(2))
    s = en[0] if st and st[0] < 0.05 else 0.0
    e = st[-1] if len(st) > len(en) or (st and st[-1] > (en[-1] if en else 0)) else d
    return max(0, s - 0.06), min(d, e + 0.08)
# (who, source, start, end, caption); source 'orig' = the lesson's original video audio, else a new line id like '10_08'
SKITS = {
 '8_mid': (8, 0.0, 0.0, [
   ('shaurya', 'orig', 21.233, 29.03, 'Naam: Shaurya. Phone number: nau, aath…'),
   ('chikoo', 'orig', 29.03, 30.23, 'RUKOOOO!'),
   ('shaurya', 'orig', 30.23, 31.3, 'Kya hua?'),
   ('chikoo', '8_09', None, None, 'Yeh link poori duniya khol sakti hai! Phone number, email, address, school, kabhi nahi!'),
   ('shaurya', 'orig', 37.03, 38.55, 'Toh kya likhun?'),
   ('chikoo', 'orig', 38.55, 41.9, 'Naam, umar, aur apna sapna. Bas!')]),
 '9_mid': (9, 0.0, 1.3, [
   ('shaurya', 'orig', 22.7, 29.4, 'Agent pooch raha hai… "saari files delete kar doon?"… Haan haan, yes, yes…'),
   ('chikoo', '9_11', None, None, 'Arre arre arre! Boss ho ya Kumbhkaran? Padh ke yes bolo!')]),
 '10_hook': (10, 0.3, 0.35, [
   ('chikoo', '10_08', None, None, 'Shaurya… internet pe mera koi ghar nahi hai.'),
   ('shaurya', 'orig', 4.05, 8.76, 'Bhai, tu otter hai. Tera ghar toh paani mein hai!'),
   ('chikoo', '10_09', None, None, 'Internet pe! Sabki website hai, meri nahi!'),
   ('shaurya', 'orig', 11.23, 12.68, 'Ruk, main bana deta hoon!'),
   ('chikoo', '10_10', None, None, 'Sach mein?! Toh sun!')]),
 '10_cta': (10, 0.2, 0.9, [
   ('chikoo', '10_11', None, None, 'Mera ghar! Mera apna ghar!'),
   ('chikoo', '10_14', None, None, 'Thank you, Shaurya! Tum ab sach mein BUILDER ho! 🏆')]),
}
want = sys.argv[1:] or ['8', '9', '10']
out_p = os.path.join(R, 'src', 'eli5', 'l810_skits.json')
out = json.load(open(out_p)) if os.path.exists(out_p) else {}
for key, (lesson, pre, post, parts) in SKITS.items():
    if key.split('_')[0] not in want: continue
    sr = 48000; chunks = [np.zeros((int(pre * sr), 2), np.float32)]; t = pre; lines = []
    for who, src, a, b, cap in parts:
        dn = ''
        if src == 'orig':
            wav = os.path.join(P, f'{lesson}_orig.wav'); dn = 'highpass=f=90,afftdn=nr=24:nf=-38:tn=1,'
        else:
            wav = os.path.join(R, 'audio', f'w2l{lesson}_new', f'{src.split("_")[1]}.wav'); a, b = span(wav)
        tmp = os.path.join(P, '_piece.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', wav, '-af', f'atrim={a}:{b},asetpts=PTS-STARTPTS,{dn}afade=t=in:d=0.02,afade=t=out:st={max(0, b - a - 0.04)}:d=0.04,aresample=48000,aformat=channel_layouts=stereo,aformat=sample_fmts=s16', tmp], check=True)
        w = wave.open(tmp); x = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32).reshape(-1, 2) / 32768; w.close()
        lines.append({'who': who, 'f': round(t * 30), 'e': round((t + len(x) / sr) * 30), 'text': cap})
        chunks.append(x); t += len(x) / sr
        gap = 0.12; chunks.append(np.zeros((int(gap * sr), 2), np.float32)); t += gap
    chunks.append(np.zeros((int(post * sr), 2), np.float32)); t += post
    y = np.concatenate(chunks)
    w = wave.open(os.path.join(P, f'{key}.wav'), 'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(sr); w.writeframes((np.clip(y, -1, 1) * 32767).astype(np.int16).tobytes()); w.close()
    m = y.mean(1); n = sr // 30; r = np.array([np.sqrt((m[i * n:(i + 1) * n] ** 2).mean()) for i in range(len(m) // n)])
    r = np.clip((r - 0.01) / (np.percentile(r, 95) - 0.01), 0, 1)
    out[key] = {'frames': int(round(t * 30)), 'lines': lines, 'mouth': [round(float(v), 3) for v in r]}
    print(key, out[key]['frames'], [(l['who'][0], l['f'], l['e']) for l in lines])
json.dump(out, open(out_p, 'w'))
