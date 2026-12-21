#!/usr/bin/env python3
"""Chikoo's voice: Gemini TTS, voice "Puck" (same voice as the app and every earlier reel).

    cd reels
    python scripts/chikoo_voice.py gen l1_story3            # make audio/l1_story3/00.wav, 01.wav ...
    python scripts/chikoo_voice.py gen l1_story3 --force    # remake all lines
    python scripts/chikoo_voice.py gen l1_story3 --only 2   # remake only line 2
    python scripts/chikoo_voice.py times audio/l1_story3/02.wav   # speech spans, for caption timing

Lines live in src/voice/<id>.json:
    [ {"how": "nervously, getting panicky", "say": "Bus... gayab! Sab log kahan chale gaye?!"}, ... ]
The request sent to TTS is:  "Say this <how>, in Hinglish: <say>"
Only "say" is spoken. The key comes from GEMINI_API_KEY in MR_Chikoo/.env (never print it).
Standard library only (no pip install needed).
"""
import base64, json, os, re, subprocess, sys, time, urllib.request, urllib.error

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
VOICE = 'Puck'
MODELS = ['gemini-3.1-flash-tts-preview']   # Chikoo's real Hindi voice. The lite TTS (gemini-3.8-flash-lite-tts) sounded foreign and can't take directions, so don't use it (Ansh, 17 Dec 2026)


def api_key():
    if os.environ.get('GEMINI_API_KEY'):
        return os.environ['GEMINI_API_KEY']
    for env in (os.path.join(ROOT, '..', '.env'), os.path.join(ROOT, '.env')):
        if os.path.exists(env):
            for line in open(env, encoding='utf-8-sig'):
                if line.strip().startswith('GEMINI_API_KEY='):
                    return line.split('=', 1)[1].strip().strip('"\'')
    sys.exit('GEMINI_API_KEY not found in MR_Chikoo/.env')


def tts(text, out_wav):
    key = api_key(); last = None
    for model in MODELS:
        for attempt in range(3):
            body = {"contents": [{"parts": [{"text": text}]}],
                    "generationConfig": {"responseModalities": ["AUDIO"],
                                         "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}}}
            req = urllib.request.Request(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
            try:
                r = json.load(urllib.request.urlopen(req, timeout=120))
                part = r['candidates'][0]['content']['parts'][0]['inlineData']
                raw = base64.b64decode(part['data'])
                rate = (re.search(r'rate=(\d+)', part.get('mimeType', '')) or [None, '24000'])[1]
                tmp = out_wav + '.raw'
                open(tmp, 'wb').write(raw)
                subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', rate, '-ac', '1',
                                '-i', tmp, out_wav], check=True)
                os.remove(tmp)
                return model
            except urllib.error.HTTPError as e:
                last = f'{model}: HTTP {e.code} {e.read()[:200]!r}'
            except Exception as e:  # noqa
                last = f'{model}: {e}'
            print('  retry', last, flush=True)
            time.sleep(2 * (attempt + 1))
    sys.exit('TTS failed: ' + str(last))


def duration(wav):
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav],
                         capture_output=True, text=True).stdout.strip()
    return float(out or 0)


def spans(wav, noise='-32dB', gap=0.12):
    """Speech spans [(start, end)] found between pauses - use them to time captions and cuts."""
    r = subprocess.run(['ffmpeg', '-hide_banner', '-i', wav, '-af', f'silencedetect=n={noise}:d={gap}', '-f', 'null', '-'],
                       capture_output=True, text=True).stderr
    starts = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', r)]
    ends = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', r)]
    total = duration(wav)
    out, cur = [], 0.0
    for s, e in zip(starts, ends + [total] * (len(starts) - len(ends))):
        if s - cur > 0.05:
            out.append((round(cur, 2), round(s, 2)))
        cur = e
    if total - cur > 0.05:
        out.append((round(cur, 2), round(total, 2)))
    return out, total


def gen(vid, force=False, only=None):
    src = os.path.join(ROOT, 'src', 'voice', f'{vid}.json')
    lines = json.load(open(src, encoding='utf-8-sig'))
    out_dir = os.path.join(ROOT, 'audio', vid)
    os.makedirs(out_dir, exist_ok=True)
    for i, ln in enumerate(lines):
        if only is not None and i != only:
            continue
        wav = os.path.join(out_dir, f'{i:02d}.wav')
        if os.path.exists(wav) and not force:
            model = 'cached'
        else:
            prompt = ln['say'] if any('lite' in m for m in MODELS) else f"Say this {ln['how']}, in Hinglish: {ln['say']}"   # lite TTS reads directions aloud, so send only the words
            model = tts(prompt, wav)
        sp, total = spans(wav)
        words = len(ln['say'].split())
        warn = '   <-- TOO LONG: TTS may have read the direction aloud, listen and re-make' if total > words * 0.55 + 2.5 else ''
        print(f"{i:02d}  {total:5.2f}s  [{model}]  {ln['say']}{warn}")
        print('      speech:', '  '.join(f'{a}-{b}' for a, b in sp))


if __name__ == '__main__':
    if len(sys.argv) < 3:
        print(__doc__); sys.exit(1)
    cmd, arg = sys.argv[1], sys.argv[2]
    if cmd == 'gen':
        only = int(sys.argv[sys.argv.index('--only') + 1]) if '--only' in sys.argv else None
        gen(arg, force='--force' in sys.argv, only=only)
    elif cmd == 'times':
        sp, total = spans(arg)
        print(f'{total:.2f}s  speech:', '  '.join(f'{a}-{b}' for a, b in sp))
    else:
        print(__doc__)
