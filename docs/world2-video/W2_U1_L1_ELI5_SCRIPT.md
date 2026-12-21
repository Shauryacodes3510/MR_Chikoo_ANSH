# W2 U1 L1 — "Website kaise banti hai?" (ELI5 3D version)

Format: a 3D two-character skit, all built in code (Remotion + three.js), inspired by
the "explain it like I'm five" whiteboard shorts. A kid asks, Chikoo explains on a
whiteboard, and every time Chikoo uses a hard word it gets crossed out in red.

- **Chikoo**: canonical look (blue otter, red hoodie, black headphones with otter logo,
  brown backpack). Stands on a stack of books, holds a long pointer. Voice: `chikoo_voice.py`
  (Gemini TTS, Puck).
- **Riya**: kid, about 10 to 12, school uniform, sits at a desk, very honest. Voice: a second
  Gemini TTS voice with a kid tone (test 2 or 3 on one line first).
- **Set**: Chikoo's room: whiteboard, window, bookshelf, phone on the desk.
- **Length**: about 80 s, 1080×1920, 30 fps.
- **Concept kept from v5**: HTML / CSS / JS, ShoeShop page, cart 0 → 1, Instagram heart,
  "YAAD RAKHO" cards, "AI se banao".

| # | Time | Who | Line | On screen / camera |
|---|---|---|---|---|
| 1 | 0:00 | Riya | "Chikoo, YouTube, Instagram, Amazon… yeh sab bante kaise hain?" | Wide shot. Riya scrolling her phone. The three app logos float up out of it. |
| 2 | 0:05 | Chikoo | "Easy! Har website HTML, CSS aur JavaScript se banti hai. HTML ek markup language hai jo…" | Chikoo points at the board. "markup language" is written on it. |
| 3 | 0:11 | Riya | "Chikoo. Main das saal ki hoon." | Close-up on Riya's flat face. "markup language" gets a red line through it. |
| 4 | 0:14 | Chikoo | "…Theek hai. Ek ghar socho." | Close-up on Chikoo, a bit hurt. He wipes the board and draws a house outline. |
| 5 | 0:17 | Chikoo | "Pehle deewarein, darwaza, khidki. Ghar mein kya-kya hai. Yeh hai **HTML**." | Walls, door, window drawn in one by one. Label **HTML = KYA HAI**. |
| 6 | 0:25 | Riya | "Bas? Yeh toh bilkul plain hai." | Bare grey house. Red "PLAIN!" stamp. |
| 7 | 0:28 | Chikoo | "Ab paint, parde, sajawat. Ghar kaisa dikhe. Yeh hai **CSS**." | Chikoo uses a paintbrush. Colour, curtains, flowers, sparkles. **CSS = KAISA DIKHE**. |
| 8 | 0:35 | Chikoo | "Aur bijli! Switch dabao, pankha chale, bell bajao, darwaza khule. Yeh hai **JavaScript**." | Switch flicks: lights on, fan spins, doorbell rings. **JS = KYA KARE**. |
| 9 | 0:43 | Riya | "Ghar toh samajh gayi. Par website?" | Riya points at her phone. |
| 10 | 0:46 | Chikoo | "Same cheez! Dekho, ShoeShop." | Board turns into the ShoeShop page. |
| 11 | 0:48 | Chikoo | "Naam, photo, price, button: HTML. Peela button, bada price: CSS." | Dashed boxes on name, photo, price, button. Then button turns yellow, price grows. |
| 12 | 0:55 | Riya | "Aur yeh dabaun toh?" | Riya's finger moves to "Add to Cart" on her phone. |
| 13 | 0:57 | Chikoo | "Daba ke dekho!" | Tap. Cart bounces 0 → 1, "Added to cart!". Riya's eyes go wide. |
| 14 | 1:00 | Riya | "Ohh! Toh Instagram pe dil dabana bhi…" | Her phone: heart turns red, 120 → 121. |
| 15 | 1:03 | Chikoo | "JS ka kamaal! Yaad rakho: HTML kya hai, CSS kaisa dikhe, JS kya kare." | Wide. Three cards land on the board next to the house. |
| 16 | 1:10 | Riya | "Par itna code likhna padega?" | Riya looks worried. |
| 17 | 1:12 | Chikoo | "Pehle padta tha. Ab AI ko bolo, woh likh deta hai. Aaj tum apna pehla page banaogi!" | Prompt box types "Mere liye shoe shop page banao". Page builds itself on Riya's phone. **TUMHARI BAARI!** |
| 18 | 1:18 | Riya | "Toh homework bhi AI se…" | Slow push-in on Riya, grinning. |
| 19 | 1:20 | Chikoo | "Woh nahi, Riya." | Close-up on a flat Chikoo. Cut. |

## Why this format

- The kid's questions move the story forward; each idea answers something Riya asks.
- The house metaphor comes before the website: walls / paint / electricity are easier to
  picture than tags.
- The crossed-out jargon joke can repeat in every lesson.
- Ends on a joke; the call to action (beat 17) comes just before it.

## Build notes

- 3D scene code: `reels/src/eli5/` (Remotion + `@remotion/three`).
- All characters and props are built from simple shapes in code (low-poly look), so no
  image generation is needed.
