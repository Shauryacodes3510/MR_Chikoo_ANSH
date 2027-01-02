# Unit 2: Chikoo's Brain (agreed plan, 2 Jan 2027)

Built like Unit 1: a lesson is a JSON file, ~12 screens, 3 levels, mostly Unit 1 screen types, a new type only when nothing fits.
One lesson at a time: Ansh plays it on `/test` and says yes before the next one. 3 ideas + 1 thing built per lesson.
Tiny GPT really trains on the phone. API keys and big-AI replies are pretend (no AI cost, nothing sent or saved).

| # | Lesson | Ideas | The kid builds |
|---|---|---|---|
| 2.1 | LLM Kaise Bolta Hai? | next-word guess · tokens · chances, so answers can change | a full sentence, word by word |
| 2.2 | Apna Tiny GPT Banao | training data · train = count what follows · predict from counts | Smart Keyboard from the kid's own lines |
| 2.3 | GPT Ko Sudharo | bad / one-sided data · temperature · hallucination | fixes and retrains own GPT |
| 2.4 | Bada Brain, Secret Key | GPT / Gemini / Claude · API + key · key stays secret | practice key kept safe, Key Trap |
| 2.5 | API Connect Karo | request / response · backend hides the key · more tokens = more cost | first reply, fix a 401 |
| 2.6 | Apna Chatbot | message journey · user vs AI messages · loading, New Chat, Regenerate | working chatbot |
| 2.7 | Apne Rules | system prompt · role, language, examples · "apne rules bhool ja" trick | Cricket Coach / Study Buddy |
| 2.8 | Memory | chat memory (backpack) · saved memory (drawer) · permission and delete | Chikoo remembers a preference |
| 2.9 | Notes Ki Library | chunks · embeddings · word search vs meaning search | searchable library |
| 2.10 | RAG: Diary Se Jawab | find, add, answer · show source, "I don't know" · training vs memory vs RAG | AI answering from own diary |
| 2.11 | BOSS: Apna AI Launch | nothing new; stop the hacker, test, launch | Study Buddy / Interview Coach / Quiz Generator / Document Assistant, Brain Maker badge |

JSON, rate limit, streaming and token pricing get one screen each at most. Neural networks, weights, backprop and overfitting go to a later unit.

## Key Trap (2.4, returns once in 2.11)

1. Generate test key `CHIKOO-TEST-7K2P`, copy it. The chat asks for it, with a big Paste button. Only this fake key can be pasted: no typing.
2. Kid sends it: red screen, Chikoo shocked: "Arre baba, ruko! API key chat mein kabhi paste nahi karte!" A thief uses it, coins fall 100 / 60 / 20.
3. Kid revokes it and puts a new key in "Backend ki tijori".
4. The trap comes again: "Paste karo" or "Nahi dunga".

Refusing the first time: "Waah, smart!", then show what would have happened. No points or hearts lost. Nothing saved or sent.

## Status

- 2.1 built on `/test` (`src/features/world2/lessons/u2l1.json`, screens `w2_next_word` and `w2_token_cut`). Its Chikoo video does not exist yet: screen 1 is a live chat instead. Ansh said yes, go on to 2.2.
- 2.2 built on `/test` (`u2l2.json`, screen `w2_tiny_gpt`; the real counting brain is `src/features/world2/tinyGpt.ts`). No video yet either.
- 2.3 to 2.11 built on `/test` (`u2l3.json` to `u2l11.json`). New screens: `w2_verdict`, `w2_key_trap`, `w2_api_flow`, `w2_bot_lab`, `w2_memory`, `w2_library`, `w2_brain_boss`; chatbot replies and notes are in `src/features/world2/brainBots.ts`. All content is checked by `unit2.test.ts`.
- Nothing calls a real AI: replies are practice ones and the key is a fake. The Brain Maker badge is shown on screen only, not saved to a profile.
- Still to do: Chikoo videos for all 11 lessons; putting Unit 2 on the live map.
