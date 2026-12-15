# Chikoo Talk v2 — `/chikoo`

Purana plan (`CHIKOO_TALK_PLAN.md`) aur Antigravity wala build dono replace. Ye doc v2 ka plan + kaam karne ka tareeka hai.

## Purane build mein kya galat tha (jo test karke mila)

| Problem | Kyun hua | v2 mein fix |
|---|---|---|
| Chikoo ka jawab aane mein 8–15s | Har sentence ke liye alag TTS call, har call 5–9s, ek ke baad ek | **Ek hi streaming TTS call** poore jawab ke liye. Pehla audio ~1s mein |
| Accent toot-ta tha, har sentence alag tone | Chhote-chhote sentences alag bheje, model ko context nahi milta → English accent pe gir jaata | Poora jawab ek saath, **wahi model + Puck + pure text** jo admin panel explanations mein use hota hai |
| Chikoo khud ko beech mein rok deta tha | Speaker ki awaaz mic mein aati → fixed threshold pe "interrupt" | Noise-floor ke hisaab se threshold, bolte waqt bahut ooncha threshold + 350ms hold, aur **Chikoo pe tap = stop** |
| Pehla shabd kat jaata tha | MediaRecorder awaaz detect hone ke baad start hota | Mic hamesha ring-buffer mein, 400ms pehle se audio pakad ke WAV banta hai |
| Roast / masti block ho jaati | Gemini safety `BLOCK_LOW_AND_ABOVE` + persona "warm didi" | Persona savage, safety sirf high-level pe block. Gaali/adult phir bhi band (bachon ka app) |
| Notes ke bahar kuch nahi bolta | Prompt: "jo notes mein nahi, mat bolo" | Pehle notes, nahi mile toh **apni knowledge** se (AI/padhai related) |
| Lessons ka context nahi tha | Sirf 1 sample note | App ke **saare unit notes** (`src/data/unitNotes.ts`) automatically brain mein |
| Page chat app ban gaya tha, mascot hi nahi tha | UI badal diya gaya | Full-screen Chikoo mascot, lip-flap, emotion frames, neeche caption |
| Brain do jagah (files + Supabase editor) | Confusion, kaunsa live hai pata nahi | **Sirf files.** `chikoo-brain/` edit karo, server agle turn pe naya brain padh leta hai |
| Chikoo "say in a playful tone" jaisi line zor se bol deta tha | (a) model ke text mein `(playfully)`, `*playful tone*`, "Say playfully:" aa jaata, parser sirf `[...]` hatata tha; (b) `/chikoo/tts` pe admin wala sanitizer laga hi nahi tha; (c) 3.8 TTS models style direction ko padh dete hain (test: 14s ki line 24s ban gayi) | **Code mein sanitizer** (sirf prompt rule nahi): `(...)`, `*...*`, `[...]`, emojis, markdown, "say/speak/read ... :" prefix, "Chikoo:" label — sab TTS se pehle hatte hain. Brain JSON mein `reply` field sirf bolne wala text. Style prefix default **off** |
| `brain.config.json` likha tha par route padhta hi nahi tha | Model, voice, cap `server.app.ts` mein hardcoded | Route har turn `chikoo-brain/config.json` padhta hai: brain model, voice model, fallback, voice name, limits |
| Emotion (`[sarcastic]`) se awaaz nahi badalti thi | `STYLE_PROMPTS` bana tha par kabhi use nahi hua | `mood` sirf mascot frame badalta hai (honest). Awaaz ka emotion Puck khud text se pakadta hai (roast likha hai toh roast jaisa bolta hai). Optional `voiceStyle` sirf 3.1-preview pe |

## Flow

```
Mic (hamesha on, ring buffer) ─► VAD (bolna shuru / ruk gaya)
   └─► WAV 16kHz (bolne se 0.4s pehle se)
        POST /api/chikoo/talk  { audio | text, history }
          1. BRAIN  gemini-3.5-flash-lite  (audio seedha andar = STT + soch, ek call)
             → JSON { heard, reply, mood }
          2. VOICE  gemini-3.1-flash-tts-preview, voice Puck, STREAMING
             → PCM chunks seedhe browser ko
        Browser: chunks aate hi Web Audio pe bajta hai, amplitude se muh hilta hai
```

STT alag model se nahi: audio seedha brain model mein jaata hai, wahi `heard` (transcript) bhi deta hai. Sasta (~$0.0005/min audio) aur ek network hop kam.

## Brain (tum control karte ho)

```
chikoo-brain/
  config.json     models, voice, limits
  persona.md      Chikoo kaun hai, kaise bolta hai, roast style
  rules.md        padhane ka tareeka (explain → check → dubara naye example se)
  safety.md       hard lines
  knowledge/      tumhare notes — koi bhi .md file, koi fixed format nahi
```

+ automatic: app ke unit notes (`src/data/unitNotes.ts`).

- Koi bhi file edit karo → save → agla sawaal naye brain se. Server restart nahi.
- Brain status: `GET /api/chikoo/brain` (admin) — kaunsi files load hui, kitne tokens.
- Knowledge order: `knowledge/` notes > app lesson notes > model ki apni knowledge.

## Voice

- Voice: **Puck**, model `gemini-3.1-flash-tts-preview` = bilkul admin panel wali awaaz.
- Text Roman Hinglish mein jaata hai (admin explanations jaisa), koi style line nahi (3.8 models style line ko zor se padh dete hain — test kiya).
- Sasta karna ho: `config.json` mein `voice` ko `gemini-3.8-flash-lite-tts` karo. Pehle `voice-ab/` ki files sun lo.
- Puck hi Chikoo ki voice hai (app, admin explanations, reels sab mein same). Koi cloned voice repo mein nahi hai (`reels/assets/ref/ref_audio.wav` sirf ek reference recording hai, kahin wired nahi).
- Voice ek chhota adapter hai (`streamVoice()` in `server/chikoo/talk.ts`). Kabhi ElevenLabs / cloned voice chahiye ho toh sirf ye function badlega, baaki pipeline same.
- Sanitizer (`cleanForSpeech()`) har TTS call se pehle chalta hai, aur unit test se check hota hai ki "(playfully)", "*playful tone*", "Say this playfully:" kabhi TTS tak na pahunche.

## Cost (approx, per turn: student 6s bola, Chikoo ~15s bola)

| Part | Cost |
|---|---|
| Brain: audio-in + ~12k token brain + history + jawab | ~$0.001–0.002 |
| Voice: ~15s audio | TTS model ke rate pe (lite sabse sasta) |

Daily cap per student `config.json` mein (`dailyTurnsPerStudent`).

## Files

| File | Kaam |
|---|---|
| `server/chikoo/brain.ts` | `chikoo-brain/` + unit notes → system prompt, mtime pe reload |
| `server/chikoo/talk.ts` | Gemini brain call + streaming TTS |
| `server.app.ts` | `POST /api/chikoo/talk`, `GET /api/chikoo/brain` |
| `src/hooks/useChikooTalk.ts` | mic, VAD, WAV, playback, barge-in, state |
| `src/components/ChikooTalkPage.tsx` | mascot page |

## Abhi baaki / risks

1. Android app (WebView) mein mic ke liye `RECORD_AUDIO` + `onPermissionRequest` chahiye — `docs/CHIKOO_TALK_ANDROID_WEBVIEW.md`.
2. Speaker pe (headphones ke bina) barge-in 100% nahi — isliye tap-to-stop bhi hai.
3. Daily cap in-memory hai (server restart pe reset). Launch se pehle Supabase pe.
4. Privacy policy: voice Google Gemini ko jaati hai (already likha hai), audio store nahi hota.
