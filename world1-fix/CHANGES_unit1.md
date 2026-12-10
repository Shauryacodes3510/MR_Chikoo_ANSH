# Unit 1 changes (How AI Learns)

Validator: `validate.py world1-fix unit1` → 0 errors, 1 warning (1.7 s11 no image/media, expected).

| Screen | What was wrong | What changed |
|---|---|---|
| 1.1 s4 | Distractor "paint" implausible | Replaced "paint" with "screens" (hardware misconception, like batteries/wires) |
| 1.1 s5 | Distractors "bottle"/"chair" implausible | Replaced with calculator / fan with speed settings (machines that are not AI) |
| 1.1 s7 | Typos (answering to questions, Burhsing teeth, Write story); reversed c16 (odd-one-out kept); explanation about face filters/alarm clock | Cross-out convention (3 AI tasks keep, "Switch on a torch" crossed out); fixed option text; new explanation about these options; audio dropped |
| 1.1 s13 | Prompt was just "Build the Sentence"; target "AI learns from data" not taught yet; explanation unrelated | Real prompt; target "AI uses information to do tasks" (taught in s2/s4/s12); plausible distractor chips; new explanation |
| 1.1 s14 | Explanation about Computer Vision/NLP, not these pairs | New explanation about Recognition/Prediction/Decision; audio dropped |
| 1.1 s16 | Opinion poll ("What do you think is inside?") graded right/wrong; explanation spoiled the next lesson (Jadoo) | Now answerable from the clues on s15 (warm + recently active -> device); spoiler removed |
| 1.2 s1 | Comma splices "I open the box,A glowing watch lights up, Then it speaks." | Punctuation fixed in contentScreen and visualLessonScreen (now equals explanation.text) |
| 1.2 s3 | Body had no full stop and called Jadoo "Its" | Added full stop; "Its" -> "Her" (Jadoo canon) |
| 1.2 s5 | Distractor "another tool" ungrammatical in the sentence | Replaced with "answer" |
| 1.2 s7 | Heading capitalisation "AI can Learn!" | Heading "AI Can Learn!" |
| 1.2 s9 | explanation.text differed from contentBody (app fallback) | explanation.text set to contentBody (no audio on this screen) |
| 1.2 s10 | MCQ saved as c2_fill_in_blank; question ended with " -"; explanation off-topic | Type -> c1_multiple_choice; cleaned question; new explanation; audio dropped |
| 1.2 s11 | Explanation about architect 3D models / cricket, not these pairs | New explanation about training examples / model / new input; audio dropped |
| 1.2 s14 | Answer key "Information" but s4/s13 teach Input → Model → Output; mixed capitalisation; "______" blank | Answer "output"; options all lowercase (output/input/examples/training, "information" removed as it was ambiguous); [BLANK]; new explanation; audio dropped |
| 1.2 s17 | Opinion poll ("Whose voice do you think they heard?") graded right/wrong | Replaced with a question answerable from s12 ("I need to know what is around you"): AI needs information first; new explanation; audio dropped |
| 1.3 s9 | Explanation about integer/boolean/string data types | New explanation about image/audio/number/text examples; audio dropped |
| 1.3 s10 | Question worded "Which is NOT" (convention unclear); option typos/trailing spaces; explanation about rain/animals | Question "Cross out ..."; cleaned option text; new explanation; audio dropped |
| 1.3 s12 | Implausible distractors (heavier/louder/adds buttons) | Replaced with misconceptions about data |
| 1.3 s13 | Junk body "_" | Body set to the real text (from explanation.text) |
| 1.3 s14 | Near-duplicate of s7 (data can be many types) | New true/false testing s11 "useful data beats random data" (answer false); stale question narration removed; audio dropped |
| 1.3 s16 | Option "Delete Data" (capitalisation, implausible); "Forget the data" near-duplicate | Replaced with "Wait for someone to find us" / "Collect more random data" |
| 1.4 s2 | Comma splice | Punctuation fixed (now equals explanation.text) |
| 1.4 s4 | No [BLANK]; silly options (Chikoo/Computer/AI) | Added [BLANK]; options steps/guesses/pictures/answers |
| 1.4 s5 | Implausible distractors (animal/tree/phone) | Replaced with plausible misconceptions |
| 1.4 s6 | explanation.text differed from contentBody (app fallback) | explanation.text set to contentBody (no audio on this screen) |
| 1.4 s7 | correctAnswer "True" (must be lowercase) | correctAnswer "true" |
| 1.4 s8 | Body "Path - walk..." differed from narration; Marathi text used masculine "आखतो" for Jadoo | Body = explanation.text; Marathi "आखते" (she); Marathi audio dropped |
| 1.4 s9 | Question "Which is NOT" (convention unclear); odd-one-out "Joke around..." implausible, trailing space | Question "Cross out ..."; odd-one-out "Do the steps in any random order"; new explanation |
| 1.4 s12 | Heading was a sentence that the body continued | Heading "Something Blocks the Path"; body = full text (= explanation.text) |
| 1.4 s13 | Typo "pixles"; missing full stop | "pixels"; full stop; "schedules" |
| 1.4 s14 | Options "Ask Miknu", "Complain Jadoo" (typos, implausible) | Plausible options; explanation explains why |
| 1.5 s1 | Comma splices | Punctuation fixed (now equals explanation.text) |
| 1.5 s4 | Option "1. Computer hardware" (stray "1."); "information" also arguably correct; mixed capitalisation | Options patterns / exact answers only / computer hardware / random guesses |
| 1.5 s5 | Implausible distractors (becomes human / deletes data) | Replaced with plausible misconceptions |
| 1.5 s6 | Body "Quick, Draw is the tool where you can draw..." (tool name wrong, awkward) | Body rewritten with correct name "Quick, Draw!" (explanation audio untouched) |
| 1.5 s7 | correctAnswer "True" | correctAnswer "true" |
| 1.5 s9 | Reversed c16 (odd-one-out kept); trailing space | Cross-out convention; question "Cross out ..."; explanation explains this question |
| 1.5 s11 | explanation.text differed from contentBody; stray space + line break mid-body | Body cleaned to one paragraph; explanation.text = contentBody |
| 1.5 s13 | Broken fill-blank (no [BLANK], answer appended as "learn better Patterns") | Proper [BLANK] sentence; lowercase options |
| 1.5 s14 | Distractor "It removes data" implausible | Replaced with "It lets the model skip examples" |
| 1.5 s15 | explanation.text differed from contentBody (app fallback) | explanation.text set to contentBody (no audio on this screen) |
| 1.5 s16 | Implausible options (Our Shoelaces / Nothing) | Plausible options; explanation explains why the footprints |
| 1.6 s1 | explanation.text differed from contentBody (app fallback) | explanation.text set to contentBody (no audio on this screen) |
| 1.6 s2 | Badge typo "Comaprison" | Badge "Comparison" |
| 1.6 s4 | MCQ saved as c2_fill_in_blank with "Question:" prefix | Type -> c1_multiple_choice; cleaned question; explanation explains why |
| 1.6 s5 | Implausible distractors ("By asking the cat"); correct option much longer | Plausible, similar-length distractors |
| 1.6 s7 | correctAnswer "True" | correctAnswer "true" |
| 1.6 s8 | Heading "Tiny Footprints Marks" | Heading "Tiny Claw Marks" (matches explanation) |
| 1.6 s9 | Key "Distance between footprints" is actually useful; reversed c16; explanation mentions backpack colour that was not an option | Cross-out convention; odd-one-out is now "Colour of Chikoo's backpack"; distance kept as useful; explanation matches |
| 1.6 s11 | Heading was a fragment "AI can compare examples," | Heading "AI Compares Examples"; body = full sentence (= explanation.text) |
| 1.6 s12 | explanation.text differed from contentBody (app fallback) | explanation.text set to contentBody (no audio on this screen) |
| 1.6 s13 | Options "Asking Minku" / "By Magic" / "None of the above" | Plausible options; explanation explains why |
| 1.6 s14 | Distractor "Turn off sensors" implausible | Plausible distractors |
| 1.6 s15 | explanation.text differed from contentBody (app fallback) | explanation.text set to contentBody (no audio on this screen) |
| 1.6 s16 | Near-duplicate of s13 (phone recognises a face); implausible distractors (weather/battery/phone colour) | New question on pattern recognition in sound data; plausible options |
| 1.6 s17 | Copy of s2 with "Aibo" placeholder explanation; lesson ended on a repeat | New end-of-lesson hook: the marks point to the river (sets up 1.7); explanation.text = body |
| 1.7 s1 | "and other does to deep water"; comma splices | Fixed text (now equals explanation.text) |
| 1.7 s2 | explanation.text differed from contentBody (app fallback) | explanation.text set to contentBody (no audio on this screen) |
| 1.7 s4 | Implausible distractors (battery/picture/sound) | Distractors pattern/result/guess |
| 1.7 s5 | Implausible distractors; correct option much longer | Plausible distractors (other Unit 1 ideas) |
| 1.7 s6 | explanation.text differed from contentBody (app fallback) | explanation.text set to contentBody (no audio on this screen) |
| 1.7 s7 | correctAnswer "True" | correctAnswer "true" |
| 1.7 s12 | Implausible distractors (changed the river / removed all thinking) | Plausible distractors |
| 1.7 s14 | Fill-in-the-blank built as c16 (options paint/decorate) | Type -> c2_fill_in_blank with [BLANK]; string options; explanation |
| 1.7 s15 | correctAnswer "False" | correctAnswer "false" |
| 1.8 s1 | Marathi/Hinglish narrations call Jadoo "he" (सांगतो / kehta) | Removed stale mr/marathi/hinglish narration entries (corrected text in AUDIO TODO) |
| 1.8 s4 | Implausible distractors (nothing/trophy/backpack) | Distractors a guess / an output / a rule |
| 1.8 s5 | Distractor "Nothing" | Replaced with "A faster processor" |
| 1.8 s7 | Included "Classification" (never taught); 6 pairs | Removed Classification pair (5 pairs); clearer question; explanation lists each pair |
| 1.8 s8 | c16 with plain string options + correctAnswer | Object options with cross-out convention; question "Cross out ..."; correctAnswer removed |
| 1.8 s12 | Recap mentioned "Classification" (never taught) | Recap rewritten without it (contentScreen, visualLessonScreen, explanation.text) |
| 1.8 s13 | Target "Input process output" with mixed capitalisation; s3 teaches "result" | Target "AI turns input into a result" (matches s3); consistent chips; clearer prompt |
| 1.8 s14 | `hi` narration had the s1 text; mr/hinglish narrations call Jadoo "he" (म्हणतो / kehta) | Removed hi, mr, marathi, hinglish narration entries (corrected text in AUDIO TODO) |
| 1.8 s15 | correctAnswer "True" | correctAnswer "true" |
| 1.8 s16 | Graded poll (Yes / No / Maybe later) | Replaced with a question answerable from the unit (check clues before acting) that still ends on the signal hook |

## AUDIO TODO

- **1.1 s7**: question explanation audio removed (default); new text needs voice
- **1.1 s14**: question explanation audio removed (default); new text needs voice
- **1.2 s10**: question explanation audio removed (default, hinglish, marathi); new text needs voice
- **1.2 s11**: question explanation audio removed (default, hinglish, marathi); new text needs voice
- **1.2 s14**: question explanation audio removed (default, hinglish, marathi); new text needs voice
- **1.2 s17**: question explanation audio removed (default, hinglish, marathi); new text needs voice
- **1.3 s9**: question explanation audio removed (default); new text needs voice
- **1.3 s10**: question explanation audio removed (default, hinglish); new text needs voice
- **1.3 s14**: question explanation audio removed (default); new text needs voice
- **1.4 s8**: Marathi (explanation.marathi) audio removed: text changed to feminine "जादू रस्ता आखते: ..."
- **1.8 s1**: audioNarrations mr + marathi + hinglish removed (masculine Jadoo). Regenerate with: MR "चीकूला समोरून आवाज ऐकू येतात आणि त्याला तिकडे धावत जावंसं वाटतं, पण जादू त्याला आधी क्लूज तपासायला सांगते." / Hinglish "Chikoo ko aage se aawaazein aati hain aur woh daudna chahta hai, lekin Jadoo use pehle clues check karne ko kehti hai."
- **1.8 s14**: `hi` narration removed (it was s1's text). mr + marathi + hinglish removed (masculine Jadoo). Regenerate with: MR "चीकू तिथेच थांबतो. एक निळा प्रकाश तीनदा लुकलुकतो. झाडांकडे पाहत जादू म्हणते, “तो सिग्नल माझ्याकडून आलेला नाही.”" / Hinglish "Chikoo ruk jaata hai. Neeli light teen baar blink karti hai. Jadoo pedon ki taraf dekhkar kehti hai, “Yeh signal meri taraf se nahi hai.”"
- For every question screen above with "explanation audio removed", the new English `explanation.text` is the script to record (Hinglish/Marathi explanation texts were cleared because they described the old question).

## NOT FIXED / NEEDS HUMAN

- **module.description NOT changed.** In this app the module description is not prose: `src/lib/content.ts` parses it as `<difficulty>|lessons:<ordered lesson ids>` (current value `Beginner|lessons:les_806168,...`). Replacing it with a sentence would make the difficulty the sentence and drop the lesson order. Proposed text if a real description field is added: "Lost on a school jungle trip, Chikoo meets Jadoo, an AI smartwatch, and learns how AI works with data, models, algorithms, training, patterns and if–then rules."
- 1.6 s17 is now a new story hook ("The Marks Point to the River") but keeps its old image (a "What repeats?" footprint-comparison image). Needs an image of marks leading to a river.
- 1.1 s16 and 1.8 s16 now ask about evidence; their images were not changed (1.1 s16 has none).
- Content screens whose explanation.text has audio and differs slightly from contentBody were left alone to keep the audio valid: 1.1 s6, 1.1 s11, 1.1 s12, 1.2 s2, 1.2 s3, 1.2 s7, 1.3 s2, 1.5 s6, 1.7 s3, 1.8 s6 (explanation.text is only a fallback when the body is empty; none of these bodies are empty).
- 1.1 s1 narration is third-person ("Chikoo was...") against a first-person screen; 1.8 s1 / s14 English narrations are also third-person. Not changed (audio exists).
- 1.2 s1 says the watch "speaks" with "it" before she introduces herself as Jadoo (s2). Left as is.
- Some roast-style Hinglish explanations keep their original (slightly implausible) distractors because the explanation jokes about them: 1.2 s6 (battery/folder), 1.2 s15 (camera off), 1.3 s4 (battery), 1.3 s5 (magic word).
- Images flagged in the audit (1.2 s3 Bing thumbnail, 1.5 s2 reused image, 1.5 s6 hot-linked) and the 13+ tools (Otter.ai 1.3 s6, IFTTT 1.7 s6, Zapier 1.8 s6) were not touched.
- 1.1 s11 "rock with marks" clue is still never picked up later.
