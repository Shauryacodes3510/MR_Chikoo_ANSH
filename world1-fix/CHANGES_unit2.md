# CHANGES unit2

Screen refs are positions in the original file (no screens were added or removed in Unit 2). All lesson xp_reward values were already 100. c6 timelines (2.2 s13, 2.3 s15, 2.4 s12, 2.7 s12, 2.8 s12): wording checked, unchanged (data already items + correctOrder [0..n-1]).

| Screen | What was wrong | What changed |
|---|---|---|
| 2.1 s9 | correctAnswer capitalised ("False"), RULES need lowercase | set to "false" |
| 2.2 s9 | correctAnswer capitalised ("False"), RULES need lowercase | set to "false" |
| 2.3 s9 | correctAnswer capitalised ("False"), RULES need lowercase | set to "false" |
| 2.4 s8 | correctAnswer capitalised ("False"), RULES need lowercase | set to "false" |
| 2.5 s8 | correctAnswer capitalised ("True"), RULES need lowercase | set to "true" |
| 2.6 s8 | correctAnswer capitalised ("False"), RULES need lowercase | set to "false" |
| 2.7 s9 | correctAnswer capitalised ("True"), RULES need lowercase | set to "true" |
| 2.8 s8 | correctAnswer capitalised ("True"), RULES need lowercase | set to "true" |
| 2.1 s3 | Explanation contradicted the definition ("transmitted from one place to another", "dark cave" before the cave appears); Hinglish/speech script said the same; distractors "A battery", "A computer game" implausible | Rewrote explanation (+concept/takeaway/speech script) to match the s2 definition; removed stale Hinglish text; new distractors: "The final decision itself", "Any sound or light" |
| 2.1 s6 | Distractors stopwatch/music player not plausible | Distractors now Google Maps / a voice recorder / a calculator app |
| 2.1 s8 | Correct option obviously longest; weak distractors | Shortened correct option; distractors are clues that fit ANY group (torchlights + talking, footsteps + backpacks); explanation says why |
| 2.1 s13 | Distractors "phone case colour", "shoe size", "wall colour" | Replaced with app-related but unhelpful details (volume, title length, install date) |
| 2.1 s14 | Hard question with absurd distractors ("phone colour", "random number") | Distractors now single-signal or outdated-signal strategies; explanation updated |
| 2.1 s16 | Hard question with trivial distractors ("Choose randomly") | Distractors are real misconceptions (loud/bright = true, first clue wins, AI is always right); explanation updated |
| 2.2 s1 | Body was first person ("We squeeze... I can hear") while its narration is third person | Body now third person, same meaning as the existing narration (audio kept) |
| 2.2 s3 | Distractors "Using no data" etc. trivial; correct option longest | New misconception distractors (lots of one type, many devices, many answers); shortened correct option |
| 2.2 s6 | Distractors (calculator, alarm, torch) were not AI tasks at all | Distractors are single-input AI tasks (text only / images only); explanation updated |
| 2.2 s14 | Hard question with trivial distractors ("It uses no input") | Distractors are plausible wrong reasons |
| 2.2 s16 | Weak distractors ("works only with cameras", "makes all data unnecessary") | Replaced two distractors with real misconceptions |
| 2.3 s3 | Distractors "Deleting sensor data", "Making a random guess" trivial | Plausible distractors |
| 2.3 s4 | Distractors were not sensor examples at all | Distractors are single-sensor examples; explanation updated |
| 2.3 s6 | Distractors "wallpaper + ringtone", "battery icon + font size", "case colour + volume" | Distractors are one-sensor-only or non-sensor data; explanation updated |
| 2.3 s12 | c16 with plain-string options and "Which ... weakest" wording (convention mismatch) | Converted to RULES c16 convention: option objects, "Cross out ..." question, GPS-only = isCorrect:false, the three fusion examples isCorrect:true; removed correctAnswer; explanation updated |
| 2.3 s13 | Hard question with silly distractors ("by magic", "removes the tunnel") | Plausible misconceptions |
| 2.3 s16 | Hard question with trivial distractors ("No data is needed") | Plausible misconceptions |
| 2.4 s4 | "Gemini Notebook" is not a real product name (Google's tool is NotebookLM) | Heading and body now say NotebookLM (body/explanation copy updated) |
| 2.4 s5 | Answer was "Gemini Notebook"; distractors stopwatch/photo filter/calculator | Answer renamed to NotebookLM; distractors are other real AI tools from the course; explanation updated |
| 2.4 s3 | Trivial distractors ("Make random choices") | Plausible misconceptions about memory |
| 2.4 s10 | Distractors "random/unrelated/empty" | Plausible distractors (all, the oldest, the newest); explanation updated |
| 2.4 s13 | Distractor "Text-to-image" never taught | Distractors are concepts taught in this unit |
| 2.4 s15 | Hard question with trivial distractors; correct option longest | Plausible "storage" misconceptions of similar length |
| 2.5 s3 | Distractor "A battery level" | Plausible misconceptions |
| 2.5 s4 | Distractors "phone colour", "battery icon", "screen brightness" | Distractors are parts of the sentence itself, which do not say where "there" is |
| 2.5 s6 | Distractors "wallpaper", "ringtone", "phone case" | Plausible distractors from the message itself |
| 2.5 s10 | Distractor "random" | Swapped for "hidden"/"final" |
| 2.5 s11 | `hi` narration held the s1 tapping text | Removed the `hi` narration entry |
| 2.5 s12 | Hard question with distractors "phone colour", "weather" | Distractors are other parts of the sentence (the island name is also capitalised, so the capital J does not help) |
| 2.5 s13 | Empty sentence builder (no targetSentence/chipsCorrect/distractors); explanation was a plain string placeholder | Added targetSentence "understand a clue using surrounding information", chipsCorrect, chipsDistractor (ignore, random, only); removed old options/correctAnswer; real explanation |
| 2.5 s15 | Hard question with trivial distractors | Plausible wrong reasons |
| 2.6 s3 | Distractors "How fast the computer is", "battery" | Plausible misconceptions |
| 2.6 s6 | Distractors "colour of the page", "browser tabs", "keyboard sound" | Distractors are other things on the Teachable Machine screen; explanation updated |
| 2.6 s10 | With the answer in place the sentence was ungrammatical ("how strongly the model is in a prediction") | Reworded to "how [BLANK] the model is about a prediction", answer "sure" |
| 2.6 s12 | Hard question with trivial distractors ("Delete the image") | Plausible wrong choices; explanation updated |
| 2.6 s15 | Distractors "A measure of battery", "A score for the user" | Plausible misconceptions (confidence = accuracy record) |
| 2.7 s3 | Distractors "A random joke", "A stored password" | Plausible misconceptions |
| 2.7 s6 | Distractor "The phone changes colour" | Plausible distractors |
| 2.7 s7 | Clues did not mention a louder sound anywhere, but s8 pairs used "Louder outside sound" | Clues now match s14: upward = fresh air + louder outside sound; middle = still; lower = warm but sound fades |
| 2.7 s8 | Pairs inconsistent with s7 clues | Pairs now match the s7 clues (added "Still air" for the middle path) |
| 2.7 s13 | Hard question with trivial distractors | Plausible distractors |
| 2.7 s14 | Repeated the s7 clue list | Now the "check" step of the prediction loop: walking up confirms the prediction |
| 2.7 s15 | Distractor "It is always safe" weak; correct option generic | Distractors test the clues (warmest = lower path); explanation updated |
| 2.8 s3 | Trivial distractors | Plausible misconceptions |
| 2.8 s4 | Distractor "A password" | Distractors are unit concepts |
| 2.8 s6 | Distractors "wallpaper", "charging", "brightness" | Distractors are app actions that tell the system nothing about your taste |
| 2.8 s13 | Trivial distractors | Distractors are other unit concepts |
| 2.8 s15 | Hard question with trivial distractors | Plausible misconceptions |
| 2.8 s17 | Distractors absurd ("delete data"), correct option longest | Distractors are wrong orders of similar length |
| 2.8 s19 | Trivial distractors | Story-based plausible choices |

## AUDIO TODO

- 2.1 s3: explanation rewritten; removed hinglish text
- 2.4 s4: removed stale explanation audio, hinglish audio, marathi audio, marathi text, explanation_audio_url, explanation_marathi_audio_url, explanation_marathi
- 2.5 s11: removed audioNarrations.hi (it held the s1 tapping text, not the Java text)

## NOT FIXED / NEEDS HUMAN

- module.description left as-is on purpose: the app parses it as `<difficulty>|lessons:<ids>` (src/lib/content.ts). Proposed sentence for wherever a human-readable description is stored: "Trapped in a dark cave, Chikoo, Minkuu and Jadoo combine signals, senses, memory and context to predict their way out."
- Tool age limits: ChatGPT (2.2 s5, 2.5 s5) and NotebookLM (2.4 s4) need a Google/OpenAI account with age limits (13+ or more). Decide whether to keep them for ages 10-15 or say "with a parent".
- Images: 2.1 s5 is a Bing thumbnail (hot-link/copyright risk); 2.5 s7 reuses the s1 image.
- Story: the blue-signal cliffhanger from 1.8 is still not mentioned until 2.8 s18.
- Point of view still mixes first person (2.1 s1 "I can see...") and third person across screens of the same lesson; each single screen is consistent.
- 2.6 confidence scores (percentages) may still be advanced for "Easy"; left as is.
- Question narrations (audioNarrations on question screens, e.g. 2.1 s4/s6/s8...) were kept: their question text did not change.
