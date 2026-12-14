# Unit background mockups: GPT prompts

## Kaise use karna hai
1. ChatGPT mein naya chat kholo. Pehle `current/all4_scroll_current.png` upload karo, phir neeche wala **Style lock** prompt bhejo.
2. Har unit ke liye uski purani image bhi upload karo (jaise Unit 1 ke liye `current/unit1_snow.png`) aur us unit ka prompt bhejo.
3. Sab 4 ban jaayein, toh un 4 nayi images ko upload karke **Mockup 5** prompt bhejo.
4. Nayi images `docs/unit-bg-mockups/new/` mein save karo. App mein lagane se pehle main inhe ~1024px webp (~150 KB) bana dunga.

---

## Style lock (sabse pehle ek baar)
```
I'm making vertical scrolling map backgrounds for a kids' learning app. Use the attached image as the style reference: soft 3D cartoon, slightly top-down bird's-eye view, warm painterly lighting, rich but gentle colours, and our mascot "Chikoo", a chubby blue otter-like creature with a black cap, big friendly eyes and a cream belly.
For every image I ask for next, keep these rules:
- Tall portrait, 1024x1536 (it gets cropped to a phone-width column of about 9:19).
- The centre column (middle 50% of the width) stays fairly clear and walkable: a path or open ground. Round lesson buttons get placed on top of it, so no big objects, text or characters there.
- Decorations and Chikoo go on the left and right edges.
- Chikoo appears exactly 2 times, small, doing something that fits the place.
- The top and bottom 8% of the image are calm, plain ground in that scene's main colour, so images can be stacked on top of each other and scroll smoothly.
- No text, no UI, no borders, no watermark.
Reply "ready" and wait for my next prompt.
```

## Unit 1: Jungle trip (story: storm stops the school bus, Chikoo is lost, crosses the river by a bridge)
```
Unit 1 background. Theme: lush tropical JUNGLE just after a rain storm. A winding dirt trail up the centre, puddles, big leaves, hanging vines, ferns and flowers on the edges, a blue river on the right with a small wooden rope bridge, soft clouds clearing with a few sun rays.
Chikoo 1 (top left): holding a big leaf like an umbrella, little rain drops around.
Chikoo 2 (bottom right): next to the bridge with a talking smartwatch glowing on his wrist (Jadoo).
A tiny school bus is far away in the top right, half hidden by trees. Keep the centre trail clear.
```

## Unit 2: Stuck in the cave (story: heavy rain pushes the team into a dark cave; they follow fresh air and sound back to daylight)
```
Unit 2 background. Theme: a big friendly CAVE, not scary. A wide sandy cave floor runs up the centre. Rocky walls on the left and right with glowing blue and purple crystals, small mushrooms, a little underground stream on one side, soft lantern light. Towards the top of the image the cave opens up with warm daylight coming in, so the image goes from darker at the bottom to brighter at the top.
Chikoo 1 (bottom left): holding a lantern, looking curious.
Chikoo 2 (top right): pointing at the light at the cave mouth, happy.
A tiny blue signal light blinks on a rock wall. Keep the centre floor clear and bright enough to see lesson buttons.
```

## Unit 3: Finding the bus (story: forest search with tracking dogs Tomy and Rocky, fresh tracks, the class is found safe)
```
Unit 3 background. Theme: a sunny FOREST trail in the morning. A golden dirt trail up the centre with paw prints and tyre tracks on it. Tall pine and oak trees, bushes, flowers and rocks on the edges, a small stream with a log bridge on the right.
Chikoo 1 (bottom left): sitting on a rock with a paper map, two friendly dogs (a brown one and a black-and-white one) sniffing the ground next to him.
Chikoo 2 (top right): cheering and waving next to a yellow school bus parked at the edge of the forest at the top of the image.
Keep the centre trail clear.
```

## Unit 4: Jadoo's hidden brain (story: inside the AI's brain, neurons and layers; the mystery SIGNAL 07 is solved)
```
Unit 4 background. Theme: a dreamy SPACE world that looks like the inside of an AI brain. A deep purple and blue galaxy sky, small floating islands, and glowing neuron-like dots connected by thin light lines, arranged in soft layers like a neural network. Stars, a spiral galaxy and planets at the edges.
Keep the space feel like the reference: purple galaxy and floating islands.
Chikoo 1 (top left): on a floating island, touching a glowing neuron that lights up.
Chikoo 2 (bottom right): with a telescope next to a small glowing device on a rock (SIGNAL 07, a small round gadget with a blue light).
The centre stays as open starry space so the lesson buttons are easy to see.
```

## Mockup 5: all 4 joined (what scrolling looks like)
Upload the 4 new images in order (Unit 1, 2, 3, 4), then:
```
Make one tall phone-screen mockup that shows how a kid scrolls through these 4 attached backgrounds as one continuous map. Stack them top to bottom in this order: Unit 4 at the top, Unit 3, Unit 2, Unit 1 at the bottom (the kid starts at the bottom and scrolls up).
Blend each join softly so the scene changes naturally: jungle into cave, cave out into the sunny forest, and the forest sky fading into the purple space galaxy.
On top of the map, draw a simple lesson path: round chunky 3D buttons (green for done, one bigger glowing yellow "current" button, grey for locked) zig-zagging up the centre, about 5 per unit. Add a small rounded "Unit 1", "Unit 2", "Unit 3", "Unit 4" banner where each section starts.
Show it inside a thin phone frame, very tall portrait. Keep Chikoo and all art from the attached images unchanged.
```
