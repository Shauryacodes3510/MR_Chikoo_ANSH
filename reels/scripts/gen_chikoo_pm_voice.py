#!/usr/bin/env python3
"""Expressive Hinglish voiceover for the 'Agar Chikoo PM Hota' reel (Gemini TTS, per-line direction)."""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
import gen_doraemon_pm_voice as g
g.VOICE = os.environ.get('VOICE', 'Puck')
LINES = [
 ("in a hushed, curious, mysterious tone that builds into an excited question at the end, like a viral cartoon reel hook",
  "सोचो... अगर डोरेमोन का छोटा भाई चीकू, इंडिया का PM होता... तो वो क्या करता?"),
 ("warmly, then with a cheeky playful twist and a big excited punch on the last words",
  "तो पहले ही दिन, वो पूरे देश के बच्चों को गैजेट्स बाँट देता! लेकिन डोरेमोन वाले नहीं... चीकू वाले गैजेट्स!"),
 ("amazed and fast, like revealing a cool invention",
  "सबसे पहले मिलता AI चश्मा! जैसे ही तुम मैथ्स का सवाल देखते, वो स्टेप बाय स्टेप समझा देता।"),
 ("hyped and playful, speeding up with excitement, wow on the last part",
  "फिर आता 'बोलो और बनाओ' माइक! बस बोलो, रेसिंग गेम बनाओ... और दो मिनट में तुम्हारा खुद का गेम रेडी!"),
 ("nostalgic and soft at first, then bursting into wonder and delight",
  "और कॉपी के पीछे जो डूडल बनाया था? मैजिक स्केचबुक उसे एक ज़िंदा कार्टून बना देती!"),
 ("suddenly slowing down, low and suspenseful, whispering the question, then a loud dramatic reveal of the last word",
  "लेकिन रुको... इन सब गैजेट्स के अंदर एक ही चीज़ है। क्या? ...AI!"),
 ("sincere, confident and inspiring, slower pace with meaningful emphasis",
  "क्योंकि डोरेमोन की जेब में गैजेट्स थे, पर चीकू जानता है कि असली गैजेट AI है। और जो बच्चे आज AI सीखेंगे, वही कल के इन्वेंटर्स और फाउंडर्स बनेंगे।"),
 ("proud and powerful, like a leader announcing a big historic order, rising energy",
  "इसलिए PM चीकू का सबसे बड़ा ऑर्डर: हर बच्चे को AI की एजुकेशन मिलनी चाहिए, बिल्कुल फ्री!"),
 ("energetic, friendly and urgent call to action, clear on the website name",
  "तो देर किस बात की? आज ही mrchikoo.com पर जाओ, डाउनलोड करो, और AI सीखना शुरू करो!"),
]
def main():
    out = os.path.expanduser('~/chikoo_pm_audio'); os.makedirs(out, exist_ok=True)
    key = g.api_key(); force = '--force' in sys.argv
    only = [int(a) for a in sys.argv[1:] if a.isdigit()]
    for i,(how,say) in enumerate(LINES):
        if only and i not in only: continue
        wav = os.path.join(out, f'{i:02d}.wav')
        if os.path.exists(wav) and not force and not only: m='cached'
        else:
            m = g.gemini_tts(f"You are an expressive, energetic young Indian storyteller voicing a viral Hindi cartoon reel. Speak in natural Hinglish with real emotion and varied pitch. Say this {how}: {say}", wav, key)
        print(f"{i:02d} {g.duration(wav):5.2f}s [{m}] {say}", flush=True)
if __name__=='__main__': main()
