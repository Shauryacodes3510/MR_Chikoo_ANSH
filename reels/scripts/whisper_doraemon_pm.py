#!/usr/bin/env python3
"""Transcribe doraemon_pm/*.wav with Whisper (word_timestamps=True) + ffmpeg silence trimming."""
import json
import os
import re
import subprocess
import whisper

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
AUDIO_DIR = os.path.join(ROOT, 'audio', 'doraemon_pm')

# Exact Romanized Hinglish phrases per clip (matching Shizuka-style viral reel captions)
PROMPTS = [
    "Agar Doraemon India ka PM hota, toh sabse pehle kya karta?",
    "Sabse pehle toh school band kar deta. Homework? Woh toh seedha BAN!",
    "Phir har bachche ko apna Anywhere Door deta. Subah 7:59 par utho, darwaza kholo aur 8 baje seedha class mein. Na traffic, na bus chhootne ka tension.",
    "Aur jab mummy bolein idhar aao zara, toh darwaza kholo aur seedha Goa!",
    "Har bachche ke paas Small Light bhi hoti. Report card chhota kar do, ghar mein kisi ko dikhe hi nahi.",
    "Aur pizza par Big Light maaro, toh ek pizza mein poori class ki party!",
    "Sir par Take-copter lagao aur tuition se ud jao. Exam se pehle Memory Bread khao, poori kitaab dimaag mein!",
    "Aur Time Machine se ek din aage jaakar dekh aao ki paper mein kya aane wala hai!",
    "Lekin Doraemon sirf masti nahi karta. Woh hamesha chahta tha ki bachche smart banein aur apni problem khud solve karein. Isliye agar Doraemon PM hota, toh har bachche ko AI ki padhai deta, woh bhi bilkul FREE. Kyunki aaj ka asli gadget AI hi hai!",
    "Aur isiliye aaya hai Doraemon ka chhota bhai, CHIKOO! Chikoo ab saare bachchon ko FREE mein AI sikha raha hai!",
    "Toh agar tumhein bhi AI seekhna hai aur Doraemon jaise mazedaar gadgets chahiye, jaise MacBook, toh aaj hi Doraemon ke chhota bhai Chikoo ko JOIN kar lo!"
]


def speech_bounds(wav):
    dur = float(subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', wav],
        capture_output=True, text=True
    ).stdout.strip() or 0)
    r = subprocess.run(
        ['ffmpeg', '-hide_banner', '-i', wav, '-af', 'silencedetect=n=-35dB:d=0.15', '-f', 'null', '-'],
        capture_output=True, text=True
    ).stderr
    starts = [float(x) for x in re.findall(r'silence_start: ([0-9.]+)', r)]
    ends = [float(x) for x in re.findall(r'silence_end: ([0-9.]+)', r)]
    a = 0.0
    if starts and starts[0] < 0.05 and ends:
        a = max(0.0, ends[0] - 0.05)
    b = dur
    if starts and (len(starts) > len(ends) or (ends and starts[-1] > ends[-1])):
        b = min(dur, starts[-1] + 0.12)
    return round(a, 2), round(b, 2), round(dur, 2)


def main():
    model = whisper.load_model("base")
    out = {}
    for i in range(11):
        wav = os.path.join(AUDIO_DIR, f'{i:02d}.wav')
        a, b, dur = speech_bounds(wav)
        res = model.transcribe(wav, language="hi", word_timestamps=True, initial_prompt=PROMPTS[i])
        words = []
        for seg in res.get("segments", []):
            for w in seg.get("words", []):
                words.append({
                    "word": w["word"].strip(),
                    "start": round(float(w["start"]), 2),
                    "end": round(float(w["end"]), 2),
                })
        out[f"{i:02d}"] = {
            "start": a,
            "end": b,
            "dur": dur,
            "words": words,
            "text": res.get("text", "").strip(),
        }
        print(f"{i:02d}: trim [{a}..{b}] / {dur}s, {len(words)} words", flush=True)

    with open(os.path.join(AUDIO_DIR, 'timestamps.json'), 'w', encoding='utf-8') as f:
        json.dump(out, f, ensure_ascii=False, indent=2)
    print("Saved timestamps.json")


if __name__ == '__main__':
    main()
