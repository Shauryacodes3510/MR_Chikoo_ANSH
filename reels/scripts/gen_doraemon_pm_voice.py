#!/usr/bin/env python3
"""Generate Shizuka-style expressive Hindi female voiceover for the Doraemon PM Mr. Chikoo reel."""
import base64
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
VOICE = 'Aoede'  # Expressive, bright female storytelling voice (Shizuka-reel style)
MODELS = ['gemini-3.1-flash-tts-preview', 'gemini-3.8-flash-tts']

LINES = [
    ("curiously, playfully, and with high energy like a viral Hindi cartoon reel hook",
     "अगर डोरेमोन इंडिया का PM होता, तो सबसे पहले क्या करता?"),
    ("excitedly and cheekily, with punchy emphasis",
     "सबसे पहले तो स्कूल बंद कर देता। होमवर्क? वो तो सीधा बैन।"),
    ("cheerfully and fast-paced, storytelling style",
     "फिर हर बच्चे को अपना एनीवेयर डोर देता। सुबह सात उनसठ पर उठो, दरवाज़ा खोलो और आठ बजे सीधा क्लास में। ना ट्रैफिक, ना बस छूटने का टेंशन।"),
    ("mischievously and playfully, with comic timing",
     "और जब मम्मी बोलें 'इधर आओ ज़रा', तो दरवाज़ा खोलो और सीधा गोवा।"),
    ("secretively and excitedly, like sharing a cool hack",
     "हर बच्चे के पास स्मॉल लाइट भी होती। रिपोर्ट कार्ड छोटा कर दो, घर में किसी को दिखे ही नहीं।"),
    ("with huge excitement and party energy",
     "और पिज़्ज़ा पर बड़ी लाइट मारो, तो एक पिज़्ज़ा में पूरी क्लास की पार्टी।"),
    ("breezily and enthusiastically",
     "सिर पर टेक-कॉप्टर लगाओ और ट्यूशन से उड़ जाओ। एग्ज़ाम से पहले मेमोरी ब्रेड खाओ, पूरी किताब दिमाग में।"),
    ("with playful suspense and wonder",
     "और टाइम मशीन से एक दिन आगे जाकर देख आओ कि पेपर में क्या आने वाला है।"),
    ("warmly, thoughtfully, and then inspiringly",
     "लेकिन डोरेमोन सिर्फ मस्ती नहीं करता। वो हमेशा चाहता था कि बच्चे स्मार्ट बनें और अपने प्रॉब्लम खुद सॉल्व करें। इसलिए अगर डोरेमोन PM होता, तो हर बच्चे को AI की पढ़ाई देता, वो भी बिल्कुल फ्री। क्योंकि आज का असली गैजेट AI ही है।"),
    ("with big proud excitement, introducing a hero",
     "और इसीलिए आया है डोरेमोन का छोटा भाई, चीकू! चीकू अब सारे बच्चों को फ्री में AI सिखा रहा है।"),
    ("energetically and urgently, like an exciting call to action",
     "तो अगर तुम्हें भी AI सीखना है और डोरेमोन जैसे मज़ेदार गैजेट्स चाहिए, जैसे मैकबुक, तो आज ही डोरेमोन के छोटे भाई चीकू को जॉइन कर लो!"),
]


def api_key():
    if os.environ.get('GEMINI_API_KEY'):
        return os.environ['GEMINI_API_KEY']
    for env in (os.path.join(ROOT, '..', '.env'), os.path.join(ROOT, '.env')):
        if os.path.exists(env):
            for line in open(env, encoding='utf-8-sig'):
                if line.strip().startswith('GEMINI_API_KEY='):
                    return line.split('=', 1)[1].strip().strip('"\'')
    return None


def gemini_tts(text, out_wav, key):
    last = None
    for model in MODELS:
        for attempt in range(2):
            body = {
                "contents": [{"parts": [{"text": text}]}],
                "generationConfig": {
                    "responseModalities": ["AUDIO"],
                    "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": VOICE}}}
                }
            }
            req = urllib.request.Request(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                data=json.dumps(body).encode(),
                headers={"Content-Type": "application/json", "x-goog-api-key": key},
            )
            try:
                r = json.load(urllib.request.urlopen(req, timeout=90))
                part = r['candidates'][0]['content']['parts'][0]['inlineData']
                raw = base64.b64decode(part['data'])
                rate = (re.search(r'rate=(\d+)', part.get('mimeType', '')) or [None, '24000'])[1]
                tmp = out_wav + '.raw'
                with open(tmp, 'wb') as f:
                    f.write(raw)
                subprocess.run(
                    ['ffmpeg', '-y', '-loglevel', 'error', '-f', 's16le', '-ar', rate, '-ac', '1', '-i', tmp, out_wav],
                    check=True
                )
                os.remove(tmp)
                return model
            except Exception as e:
                last = f'{model}: {e}'
                time.sleep(1.5 * (attempt + 1))
    raise RuntimeError(f'Gemini TTS failed: {last}')


def edge_tts_fallback(say, out_wav):
    mp3 = out_wav + '.mp3'
    subprocess.run(
        ['edge-tts', '--voice', 'hi-IN-SwaraNeural', '--rate=+8%', '--pitch=+4Hz', '--text', say, '--write-media', mp3],
        check=True
    )
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', mp3, '-ar', '24000', '-ac', '1', out_wav], check=True)
    os.remove(mp3)
    return 'edge-tts:hi-IN-SwaraNeural'


def duration(wav):
    out = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav],
        capture_output=True, text=True
    ).stdout.strip()
    return float(out or 0)


def main():
    out_dir = os.path.join(ROOT, 'audio', 'doraemon_pm')
    os.makedirs(out_dir, exist_ok=True)
    key = api_key()
    force = '--force' in sys.argv
    for i, (how, say) in enumerate(LINES):
        wav = os.path.join(out_dir, f'{i:02d}.wav')
        if os.path.exists(wav) and not force:
            model = 'cached'
        else:
            if key:
                try:
                    model = gemini_tts(f"Say this {how}, in natural conversational Hindi: {say}", wav, key)
                except Exception as e:
                    print(f"  Gemini TTS failed on {i:02d} ({e}), falling back to edge-tts", flush=True)
                    model = edge_tts_fallback(say, wav)
            else:
                model = edge_tts_fallback(say, wav)
        print(f"{i:02d}  {duration(wav):5.2f}s  [{model}]  {say}", flush=True)


if __name__ == '__main__':
    main()
