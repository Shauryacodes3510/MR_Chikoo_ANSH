# Mr. Chikoo on Telegram

Bot: `@Mrchikoobot`. Same Chikoo brain as `/chikoo` (`chikoo-brain/`), plus `chikoo-brain/telegram.md` for study mode (Maths, Science, sab padhai).

## Kya karta hai

- Private chat: har message ka jawab.
- Text, **photo** (kitaab ka sawaal), **voice note** (1 min tak) samajhta hai. Jawab text mein.
- Pichhli ~6 baatein yaad rakhta hai (3 ghante tak). `/reset` = sab bhool jaao.
- Group: sirf tab bolta hai jab `@Mrchikoobot` likho, uske message pe reply karo, ya `/chikoo sawaal`.
- Group moderation (bot admin ho tab): gaali, phone number, links (mrchikoo.com chhod ke) wale message delete + warning. Admins pe nahi lagta.
- Daily cap: `chikoo-brain/config.json` → `telegram.dailyMessagesPerUser` (abhi 40).
- Logs mein message ka text/photo/audio kabhi nahi, sirf counts aur time.

## Settings (`chikoo-brain/config.json` → `telegram`)

| Key | Matlab |
|---|---|
| `model` | Gemini model (abhi `gemini-3.5-flash-lite`). Maths galat aaye toh bada model try karo |
| `maxReplyWords` | normal jawab ki lambai |
| `historyTurns` | kitni pichhli baatein yaad |
| `dailyMessagesPerUser` | ek bachcha ek din mein kitne sawaal |

Rules badalne hain: `chikoo-brain/telegram.md` edit karo. Restart nahi chahiye.

## Setup

### Local test (laptop pe, public URL nahi chahiye)

`.env` mein:
```
TELEGRAM_BOT_TOKEN=<BotFather wala token>
TELEGRAM_MODE=polling
```
`npm run dev` → Telegram pe bot ko message karo.
⚠️ Polling mode live webhook hata deta hai. Live bot ke saath local polling mat chalana — test ke liye alag test bot banao.

### Live (Cloud Run / Vercel)

Environment variables (Cloud Run console → service → Edit → Variables & Secrets, ya Vercel → Settings → Environment Variables):
```
TELEGRAM_BOT_TOKEN=<token>
TELEGRAM_WEBHOOK_SECRET=<koi bhi lamba random string, sirf A-Z a-z 0-9 _ ->
TELEGRAM_WEBHOOK_URL=https://<tera-domain>/api/telegram/webhook
```
Deploy hote hi server khud Telegram ko webhook bata deta hai. `TELEGRAM_MODE` live pe **mat** set karna.

Check: Telegram pe bot ko `/start` bhejo → welcome message aana chahiye.

### Group

1. Group bana ke `@Mrchikoobot` add karo.
2. Bot ko **admin** banao: sirf Delete messages + Ban users (+ Pin optional).
3. Members ka "Add members" band, invite link pe "Request admin approval" ON.

## Cost

Telegram free. Har jawab Gemini ka ~₹0.05 (photo +₹0.02, voice note +₹0.01).
100 bachche × 30 sawaal/din ≈ ₹4,500/mahina.

## Baad mein (abhi nahi hai)

- Voice note mein jawab (Puck) — ~₹0.26 per jawab extra.
- App account se jodna (`/link`), paid students ka zyada cap.
- History/cap Supabase mein (abhi server memory mein: restart pe reset, aur kai server instances ho toh alag-alag).
- 10th sample papers `chikoo-brain/knowledge/` mein.
