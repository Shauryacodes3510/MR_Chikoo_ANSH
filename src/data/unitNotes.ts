/**
 * Unit Notes — revision sheets for each unit.
 *
 * Each entry is written from the actual lesson content (see `world1-fix/unitN.json`)
 * so a 9–14 year old can revise the AI ideas behind the story.
 *
 * Matching a runtime `Module` to its notes (see `findUnitNotes`):
 *   1. Supabase module id            (e.g. "mod_806168")
 *   2. Any lesson id inside the unit (e.g. "les_806168") — survives module re-creation
 *   3. Normalised module title       (e.g. "how ai learns")
 *   4. "Unit N" written in the title (only when nothing above matched)
 *
 * To add notes for a later world, append more `UnitNotes` objects to `UNIT_NOTES`
 * with a new `world` number. Nothing else needs to change.
 */

export interface NoteConcept {
  /** The AI idea, e.g. "Training". */
  term: string;
  emoji: string;
  /** Simple, friendly explanation. */
  explanation: string;
  /** How the idea showed up in the story. */
  storyExample: string;
  /** Optional everyday / real-world example. */
  realLife?: string;
  /** Lesson title where the idea was taught. */
  lesson?: string;
}

export interface NoteCallout {
  title: string;
  text: string;
}

export interface NoteGlossaryItem {
  term: string;
  meaning: string;
}

export interface NoteSelfCheck {
  question: string;
  answer: string;
}

export interface UnitNotes {
  /** Stable key, e.g. "w1-u1". */
  key: string;
  world: number;
  unitNumber: number;
  title: string;
  /** Known module ids for this unit (Supabase). */
  moduleIds: string[];
  /** Lesson ids in this unit — used as a robust fallback match. */
  lessonIds: string[];
  /** One-line hook shown under the title. */
  tagline: string;
  /** Short unit intro. */
  intro: string;
  /** Where the story is at the end of the unit. */
  storyRecap: string;
  concepts: NoteConcept[];
  remember: NoteCallout[];
  glossary: NoteGlossaryItem[];
  selfCheck: NoteSelfCheck[];
  /** AI tools the learner tried in this unit. */
  tools?: string[];
}

export const UNIT_NOTES: UnitNotes[] = [
  // ───────────────────────────── WORLD 1 · UNIT 1 ─────────────────────────────
  {
    key: 'w1-u1',
    world: 1,
    unitNumber: 1,
    title: 'How AI Learns',
    moduleIds: ['mod_806168'],
    lessonIds: ['les_806168', 'les_806169', 'les_806170', 'les_806171', 'les_806172', 'les_806174', 'les_806175', 'les_806176'],
    tagline: 'Data, models, steps and rules: the building blocks of AI.',
    intro:
      'Chikoo got lost on a school jungle trip when a storm stopped the bus. With the help of Jadoo, a talking AI watch, Chikoo learned the basic ideas that every AI system is built from. AI is not magic: it needs information, it learns from examples, and it follows steps and rules to turn input into a useful result.',
    storyRecap:
      'Chikoo and Minkuu followed clues through the jungle, crossed the river by the bridge and got close to the school group. But a mysterious blue light kept blinking, and Jadoo said, "That signal is not from me."',
    concepts: [
      {
        term: 'What is AI?',
        emoji: '🤖',
        lesson: 'The Bus Ride',
        explanation:
          'Artificial Intelligence (AI) is technology that lets computers learn from information and do tasks like recognising, predicting, deciding or creating.',
        storyExample:
          'Lost in the jungle, Chikoo looked, listened and noticed clues before making a guess. AI helps computers work with information in a similar way.',
        realLife: 'Face unlock, Google Lens and Google Translate use AI. A torch or a calculator does not.',
      },
      {
        term: 'AI Model',
        emoji: '🧠',
        lesson: 'Jadoo Wakes Up',
        explanation:
          'An AI model is the trained part of an AI system. It has learned patterns from examples and uses them on new input to give an output: Input → Model → Output.',
        storyExample:
          'Jadoo is an AI system. The part of her that learned patterns from examples is her model. She does not remember one fixed answer; she uses what she learned on new information.',
        realLife: 'In Teachable Machine you show examples, train a model, then test it with a new picture.',
      },
      {
        term: 'Data',
        emoji: '📊',
        lesson: 'Jadoo Needs to See',
        explanation:
          'Data is information an AI system can use. It can be text, images, sound, numbers, video or sensor readings. Useful data must be relevant to the task.',
        storyExample:
          'Chikoo showed Jadoo the path, rocks, footprints and the river. Chikoo\'s favourite colour was NOT useful data for finding the way.',
        realLife: 'Otter.ai turns your voice into written text: your speech becomes data.',
      },
      {
        term: 'Algorithm',
        emoji: '🪜',
        lesson: 'The First Plan',
        explanation:
          'An algorithm is a clear set of steps, done in a useful order, to complete a task. It breaks a big task into small steps. If the order is wrong, the result can be wrong.',
        storyExample:
          'Jadoo planned: walk to the river → find the bridge → cross → continue. You cannot cross a bridge before you reach it!',
        realLife: 'A recipe, or a Scratch program like Move → Turn → Move → Stop.',
      },
      {
        term: 'Training',
        emoji: '🏋️',
        lesson: 'A Blocked Path',
        explanation:
          'Training means showing an AI model many examples so it can learn patterns for a task. Training helps a lot, but it does not guarantee that every answer will be right.',
        storyExample:
          'When a fallen tree blocked the path, Jadoo showed Chikoo many examples of paths, obstacles and safe routes. That is how her model learned.',
        realLife: 'In Quick, Draw! your drawings are examples an AI learns from.',
      },
      {
        term: 'Pattern Recognition',
        emoji: '🔍',
        lesson: 'Strange Footprints',
        explanation:
          'Pattern recognition means finding useful repeated details (features) in data and using them to recognise something new.',
        storyExample:
          'Jadoo compared footprint size, shape and spacing and saw they came from a small animal. Then she spotted a second pattern: marks like the ones on the strange rock, pointing to the river.',
        realLife: 'Face unlock finds the patterns of your face. Bird apps recognise birds from patterns in their song.',
      },
      {
        term: 'If–Then Rules',
        emoji: '🔀',
        lesson: 'Two Paths at the River',
        explanation:
          'An if–then rule says: IF a condition is true, THEN take a certain action. Rule = condition + action. Good rules link a relevant condition to a sensible action.',
        storyExample: 'At the river, Jadoo used the rule: IF the water is deep, THEN use the bridge. The team crossed safely.',
        realLife: 'IF it rains, THEN take an umbrella. Apps like IFTTT and Zapier automate tasks with rules like this.',
      },
      {
        term: 'The AI Workflow',
        emoji: '🔄',
        lesson: 'Almost There',
        explanation:
          'A simple AI system works like this: Input → Process → Result. Real AI systems mix data, models, algorithms and rules together.',
        storyExample:
          'Chikoo used data to understand the jungle, algorithms to plan, training to learn, pattern recognition to spot clues and rules to choose actions.',
      },
    ],
    remember: [
      { title: 'AI is not magic', text: 'AI needs information (data) before it can do anything useful. No input, no useful output.' },
      { title: 'Useful data beats random data', text: 'More data is not always better. Data must be relevant to the task, or it can confuse the AI.' },
      { title: 'Training is not a guarantee', text: 'A trained model learns patterns, but it can still make mistakes. Always check important answers.' },
    ],
    glossary: [
      { term: 'AI', meaning: 'Technology that lets computers learn from information and do tasks.' },
      { term: 'Model', meaning: 'The trained part of AI that uses learned patterns on new input.' },
      { term: 'Data', meaning: 'Information an AI can use: text, images, sound, numbers and more.' },
      { term: 'Input', meaning: 'Information that goes into a system.' },
      { term: 'Output', meaning: 'The result that comes out, like a label or a prediction.' },
      { term: 'Algorithm', meaning: 'Clear steps in a useful order to finish a task.' },
      { term: 'Training', meaning: 'Learning patterns from many examples.' },
      { term: 'Pattern', meaning: 'A useful detail or relationship that repeats in data.' },
      { term: 'Feature', meaning: 'A useful detail in data, like footprint size or shape.' },
      { term: 'Condition', meaning: 'The "IF" part of a rule: something that is true or false.' },
    ],
    selfCheck: [
      {
        question: 'What does AI need before it can do a task?',
        answer: 'Information (data). AI uses information to recognise, predict, recommend or decide.',
      },
      {
        question: 'Jadoo plans: walk to river → find bridge → cross. What is this plan called, and why does the order matter?',
        answer: 'An algorithm. Some steps depend on earlier ones: you cannot cross the bridge before you reach it.',
      },
      {
        question: 'Does adding lots of random data always make AI better?',
        answer: 'No. Data must be relevant to the task. Random data (like Chikoo\'s favourite colour) can confuse the AI.',
      },
      {
        question: 'Name the two parts of the rule "If the water is deep, then use the bridge."',
        answer: 'Condition: the water is deep. Action: use the bridge.',
      },
      {
        question: 'A model trained on many animal photos sees a new animal photo. What can it do?',
        answer: 'Use the patterns it learned during training to make a useful prediction about the new photo.',
      },
    ],
    tools: ['Google Lens', 'Teachable Machine', 'Otter.ai', 'Scratch', 'Quick, Draw!', 'IFTTT', 'Zapier'],
  },

  // ───────────────────────────── WORLD 1 · UNIT 2 ─────────────────────────────
  {
    key: 'w1-u2',
    world: 1,
    unitNumber: 2,
    title: 'Stuck in the Cave',
    moduleIds: ['mod_765514'],
    lessonIds: ['les_765514', 'les_765515', 'les_765516', 'les_765517', 'les_765518', 'les_765519', 'les_765520', 'les_765521'],
    tagline: 'How AI senses, remembers, predicts and improves.',
    intro:
      'The group ahead was not Chikoo\'s class, and heavy rain pushed the team into a dark cave. To find a way out, Jadoo had to collect clues of many kinds, remember useful things, understand context, judge how sure she was, predict the best path and learn from what happened. These are the ideas real AI uses to make better decisions.',
    storyRecap:
      'The team found a path with fresh air and a louder outside sound, and climbed out into daylight. The clearing was empty, but the blue signal blinked again, pointing in a new direction.',
    concepts: [
      {
        term: 'Signals',
        emoji: '📡',
        lesson: 'Not Our Group',
        explanation:
          'A signal is one piece of useful information that helps an AI system understand a situation or make a decision. One signal alone may not be enough, so good systems combine several.',
        storyExample:
          'The torchlights looked like Chikoo\'s class, but strange voices and no school uniforms were stronger signals: it was not their group.',
        realLife: 'Google Maps uses your location, live traffic and road closures as signals.',
      },
      {
        term: 'Multimodal AI',
        emoji: '🖼️',
        lesson: 'The Cave',
        explanation:
          'Multimodal AI can work with more than one type of input, such as text, images, audio and video. Different inputs give a fuller picture.',
        storyExample:
          'In the dark cave, Minkuu heard dripping (sound), Chikoo felt the wet wall (touch) and Jadoo saw a faint reflection (image). Together they found a side passage.',
        realLife: 'Uploading a photo to ChatGPT and asking a question about it uses an image plus text.',
      },
      {
        term: 'Sensor Fusion',
        emoji: '🛰️',
        lesson: 'Clues in the Dark',
        explanation:
          'Sensor fusion means combining readings from several sensors to understand a situation better. One sensor can be noisy or weak, so others can cross-check it.',
        storyExample:
          'Jadoo combined the dripping sound, the colder wall and the changing floor to follow the tunnel.',
        realLife: 'A phone combines GPS and motion sensors for navigation, which helps when GPS is weak in a tunnel.',
      },
      {
        term: 'AI Memory',
        emoji: '💾',
        lesson: 'Old Tricks, New Problem',
        explanation:
          'AI memory means keeping useful information and bringing back the relevant part later: Store → Retrieve → Use. It is not about remembering everything forever.',
        storyExample:
          'Chikoo remembered a painted mark he had seen near the school trail. Jadoo compared that memory with the new mark and they followed the marks to a side passage.',
        realLife: 'NotebookLM keeps your notes as sources. A learning app remembers you struggled with fractions and gives you more practice.',
      },
      {
        term: 'Context',
        emoji: '🧩',
        lesson: 'Sounds from Outside',
        explanation:
          'Context is the surrounding information that helps AI understand a word, message, image or sound correctly. The same clue can mean different things in different contexts.',
        storyExample:
          'A tapping sound might be footsteps, but Chikoo waited and checked the tunnel, the wind and the direction too.',
        realLife: '"Java" means a programming language in "I opened Java to write code." ChatGPT uses earlier messages to know what "it" means.',
      },
      {
        term: 'Confidence Score',
        emoji: '📶',
        lesson: 'Getting Smarter',
        explanation:
          'A confidence score shows how strongly an AI supports its prediction. High confidence is NOT a guarantee of being right. Low confidence is a sign to get more information or ask a person.',
        storyExample:
          'Jadoo marked one rock as "likely safe" and gave another a much weaker score, so the team checked carefully before clearing the gap.',
        realLife: 'Teachable Machine shows confidence bars. "Cat 51%, Dog 49%" means the model is not sure.',
      },
      {
        term: 'Prediction',
        emoji: '🔮',
        lesson: 'The Way Out',
        explanation:
          'A prediction is an estimate about what may happen or be true, based on available information and patterns. It can change when new information arrives: Observe → Predict → Check → Update.',
        storyExample:
          'Of three paths, the upward one had fresh air and a louder outside sound, so Jadoo predicted it led out. It did!',
        realLife: 'Google Maps arrival times (ETA) change as traffic changes.',
      },
      {
        term: 'Feedback Loop',
        emoji: '🔁',
        lesson: 'Out of the Dark',
        explanation:
          'A feedback loop happens when a system uses the result of an action to improve what it does next: Try → Observe → Learn → Adjust.',
        storyExample:
          'Outside the cave the voices faded, so Jadoo updated her path and started scanning again instead of repeating the same plan.',
        realLife: 'Pressing "Not interested" on YouTube gives feedback that tunes future recommendations.',
      },
    ],
    remember: [
      { title: 'One clue is rarely enough', text: 'Check whether other signals agree before acting, even when a clue looks strong.' },
      { title: 'Confident ≠ correct', text: 'A high confidence score shows how sure the model is, not whether it is right.' },
      { title: 'Good AI updates', text: 'Predictions and plans should change when new information or feedback arrives.' },
    ],
    glossary: [
      { term: 'Signal', meaning: 'One piece of useful information for a decision.' },
      { term: 'Multimodal', meaning: 'Using more than one type of input, like image + text.' },
      { term: 'Sensor', meaning: 'A device that measures something, like GPS, a microphone or a thermometer.' },
      { term: 'Sensor fusion', meaning: 'Combining readings from several sensors.' },
      { term: 'Memory', meaning: 'Keeping useful information and retrieving the relevant part later.' },
      { term: 'Context', meaning: 'Surrounding information that helps explain a clue.' },
      { term: 'Confidence score', meaning: 'How strongly a model supports its prediction.' },
      { term: 'Prediction', meaning: 'A best estimate of what may happen or be true.' },
      { term: 'Feedback', meaning: 'Information about how a result worked, used to improve next time.' },
    ],
    selfCheck: [
      {
        question: 'Jadoo has a cave photo and a written question. Is that multimodal?',
        answer: 'Yes. An image plus text are two different types of input.',
      },
      {
        question: 'Your phone is in a tunnel and GPS becomes weak. How does sensor fusion help?',
        answer: 'Other sensors, like the motion sensor, add information so the phone still understands where it is moving.',
      },
      {
        question: 'An AI says "Cat 51%, Dog 49%". Should you trust "Cat"?',
        answer: 'Not yet. The scores are almost equal, so the model is unsure. Check again or get more information.',
      },
      {
        question: 'What helps AI know what "it" means in "Why is it famous?"',
        answer: 'Context: the earlier messages in the conversation.',
      },
      {
        question: 'How is a feedback loop different from just repeating an action?',
        answer: 'A feedback loop uses what happened before to change and improve the next step.',
      },
    ],
    tools: ['Google Lens', 'ChatGPT', 'Google Maps', 'NotebookLM', 'Teachable Machine', 'YouTube'],
  },

  // ───────────────────────────── WORLD 1 · UNIT 3 ─────────────────────────────
  {
    key: 'w1-u3',
    world: 1,
    unitNumber: 3,
    title: 'Finding the Bus',
    moduleIds: ['mod_301133'],
    lessonIds: ['les_301134', 'les_301135', 'les_301136', 'les_301137', 'les_301138', 'les_301139', 'les_301140', 'les_301141'],
    tagline: 'How AI weighs evidence, checks itself and fixes its guesses.',
    intro:
      'Following the blue signal, the team searched the forest for the bus. With help from the tracking dogs Tomy and Rocky, Jadoo learned to spot old information, be honest about uncertainty, weigh evidence, ask several sources, test her predictions, catch false alarms and update her guess. These ideas help AI (and you!) decide when an answer can be trusted.',
    storyRecap:
      'Fresh tracks and a loud horn moved Jadoo\'s guess to the north, and the team found the bus with the class safe! On the dashboard sat a small device labelled SIGNAL 07: the source of the blue signal.',
    concepts: [
      {
        term: 'Stale Data',
        emoji: '🗓️',
        lesson: 'Something Changed',
        explanation:
          'Stale data was true when it was collected but is now out of date. It is not fake, just old. Check how old your data is and look for fresher data before deciding.',
        storyExample:
          'Jadoo\'s map, saved 34 days ago, said the wooden bridge was open. Today\'s sign said "BRIDGE CLOSED FOR REPAIR". The fresh sign wins.',
        realLife: 'Last year\'s timetable, or "typical traffic" versus "live traffic" in Google Maps.',
      },
      {
        term: 'Uncertainty',
        emoji: '🤔',
        lesson: 'The Sound Gets Louder',
        explanation:
          'Uncertainty means more than one answer is still possible. Good AI shows how likely each answer is. More likely is not the same as certain.',
        storyExample:
          'Jadoo heard a deep sound: "Bus horn 60%, truck horn 25%, something else 15%." As it got louder, the bus horn rose to 75%, but the others were still possible.',
        realLife: 'A cricket win predictor (India 72%, Australia 28%) or a 70% chance of rain.',
      },
      {
        term: 'Evidence',
        emoji: '🐾',
        lesson: 'Tomy and Rocky',
        explanation:
          'A clue is something you notice. It becomes evidence when it supports an idea or goes against it. One clue is weak; different clues that agree are strong. Good AI tools show their sources.',
        storyExample:
          'Tomy followed a diesel smell and Rocky found a water bottle with the school logo. Both, plus the blue signal, pointed north-east.',
        realLife: 'Perplexity shows numbered sources [1] so you can check where an answer came from.',
      },
      {
        term: 'Combining Evidence',
        emoji: '⚖️',
        lesson: 'Making a Prediction',
        explanation:
          'A good prediction combines many clues, but not every clue counts the same. Fresh, strong, related clues count more. Old, weak or off-topic clues count less.',
        storyExample:
          'One old, dried footprint pointed to the river, but many fresh clues agreed on north-east. Jadoo predicted: "the bus is north-east, near the old quarry."',
        realLife: 'Akinator asks many questions and combines your answers before it guesses.',
      },
      {
        term: 'Ensemble',
        emoji: '🤝',
        lesson: 'Three Opinions',
        explanation:
          'An ensemble is a team of different AI models. Each makes its own prediction, then the answers are combined by voting or averaging. Different models make different mistakes, so together they are often more accurate.',
        storyExample:
          'Three independent checks (Jadoo\'s signal, Tomy and Rocky\'s noses and Minkuu\'s view from a tall rock) all pointed north-east.',
        realLife: 'Three weather apps say 60%, 70% and 80% chance of rain. The average is 70%.',
      },
      {
        term: 'AI Evaluation',
        emoji: '📝',
        lesson: 'Testing the Guess',
        explanation:
          'AI evaluation means testing a model on NEW examples where you already know the right answer, then counting how often it is right. Accuracy = right answers ÷ total.',
        storyExample:
          'The quarry clearing was empty. Checking showed the direction was right but the place was wrong, because it came from an old map.',
        realLife: 'A model that gets 8 of 10 new test photos right has 80% accuracy. Testing on its training photos is like an exam with questions you memorised.',
      },
      {
        term: 'False Positive',
        emoji: '🚨',
        lesson: 'Found It',
        explanation:
          'A false positive is a false alarm: the system says "Yes, found it!" but the thing is not really there. Look-alikes cause them. Check for a feature only the real target has.',
        storyExample:
          'Jadoo said "Bus: 82%", but it was a white forest-department truck. It was missing the one thing that mattered: the school\'s name.',
        realLife: 'A smoke alarm beeping at burnt toast, or a spam filter blocking a real email.',
      },
      {
        term: 'Updating a Guess',
        emoji: '🧭',
        lesson: 'Updating the Guess',
        explanation:
          'Updating means letting new evidence change your estimate. Strong, fresh evidence moves it a lot; weak clues move it only a little. Do not ignore new clues, and do not throw away what you already knew.',
        storyExample:
          'The horn came from the north and fresh tracks turned north, so Jadoo changed "east" to "north, about 300 metres, confidence high". They found the bus!',
        realLife: 'A weather forecast changing from 20% to 70% rain as new data arrives.',
      },
    ],
    remember: [
      { title: 'Old is not the same as fake', text: 'Stale data was true once. When old and new data disagree, the fresher one usually wins.' },
      { title: 'Evidence adds up', text: 'Different clues that point the same way make a much stronger case than one clue alone.' },
      { title: 'Test on new examples', text: 'An AI is only really tested on examples it has never seen. A wrong prediction shows what to fix.' },
    ],
    glossary: [
      { term: 'Stale data', meaning: 'Information that is now out of date.' },
      { term: 'Uncertainty', meaning: 'Not knowing for sure; more than one answer is possible.' },
      { term: 'Evidence', meaning: 'A clue that supports or goes against an idea.' },
      { term: 'Source', meaning: 'Where a piece of information comes from.' },
      { term: 'Ensemble', meaning: 'A team of different models whose answers are combined.' },
      { term: 'Evaluation', meaning: 'Testing an AI on new examples with known answers.' },
      { term: 'Accuracy', meaning: 'Right answers ÷ total answers.' },
      { term: 'False positive', meaning: 'Saying "yes" when the real answer is "no".' },
      { term: 'False negative', meaning: 'Missing something that really is there.' },
    ],
    selfCheck: [
      {
        question: 'Jadoo\'s map says the bridge is open, but today\'s sign says it is closed. Which should you trust, and why?',
        answer: 'The sign. The map is stale data: it was true when saved but the world changed. Fresher information usually wins.',
      },
      {
        question: 'Three copies of the exact same model: do they make a better ensemble?',
        answer: 'No. Identical models make identical mistakes. An ensemble works because its models are different.',
      },
      {
        question: 'An AI gets 8 out of 10 new test photos right. What is its accuracy?',
        answer: '80% (8 ÷ 10 = 0.8).',
      },
      {
        question: 'A smoke alarm beeps because of burnt toast. What kind of mistake is this?',
        answer: 'A false positive: the system said "fire" but there was no fire.',
      },
      {
        question: 'Should a tiny, weak clue change a prediction as much as a strong, fresh one?',
        answer: 'No. Strong, fresh evidence should move a prediction a lot; a weak clue should only nudge it.',
      },
    ],
    tools: ['Google Maps', 'Google Weather', 'Perplexity', 'Akinator', 'Teachable Machine', 'Google Lens'],
  },

  // ───────────────────────────── WORLD 1 · UNIT 4 ─────────────────────────────
  {
    key: 'w1-u4',
    world: 1,
    unitNumber: 4,
    title: 'Jadoo’s Hidden Brain',
    moduleIds: ['mod_646270'],
    lessonIds: ['les_646270', 'les_646271', 'les_646272', 'les_646273', 'les_646274', 'les_646276', 'les_646277', 'les_646278'],
    tagline: 'A peek inside a neural network: how Jadoo really learns.',
    intro:
      'Safe on the bus at last, Chikoo opened the logs of the mysterious SIGNAL 07 device and looked inside Jadoo\'s "brain". Step by step he discovered how an AI model is built and trained: labelled examples, useful features, learned numbers, layers of tiny neurons, and a meter that measures mistakes.',
    storyRecap:
      'The last log solved the mystery: SIGNAL 07 is an older AI unit from the Forest Guide Team. It kept sending location pings from the bus to guide lost students back, and Jadoo kept picking them up. That was the blue signal all along! World 1 complete.',
    concepts: [
      {
        term: 'Labels',
        emoji: '🏷️',
        lesson: 'The Strange Labels',
        explanation:
          'A label is the name given to an example, so the AI knows what it shows. The right label depends on the task. Wrong labels teach the model the wrong thing.',
        storyExample:
          'Signal 07\'s photos had no names until Chikoo found "bus" under one. When a tired helper labelled car photos as "bus", the model started calling small cars "bus" too. The fix: correct the labels and train again.',
        realLife: 'In Teachable Machine, class names like "Bus" and "Car" act as labels.',
      },
      {
        term: 'Features',
        emoji: '✨',
        lesson: 'The Hidden Panel',
        explanation:
          'A feature is a useful detail about an example that helps a model decide. A feature that helps one task may not help another.',
        storyExample:
          'For a bus photo, Jadoo marked the wheels and the long body, not the trees. Yellow colour was great for spotting ripe bananas, but made her flag a yellow taxi as a school bus!',
        realLife: 'A spam filter checks features like the number of links and words such as "You won a prize!".',
      },
      {
        term: 'Parameters',
        emoji: '🎛️',
        lesson: 'The Hidden Numbers',
        explanation:
          'Parameters are numbers inside a model that it learns during training. After each mistake, training nudges them a tiny bit, many times over. They are NOT the same as labels.',
        storyExample:
          'Jadoo first called a bus a "truck". After more practice she got it right, with the same photo and label, because her inside values changed.',
        realLife: 'Like fixing a recipe that was too salty: use a bit less salt next time. Real AI has millions of parameters.',
      },
      {
        term: 'Weights',
        emoji: '🏋️‍♀️',
        lesson: 'The Strength of a Clue',
        explanation:
          'A weight controls how strongly an input counts inside a model. A big weight means that signal matters a lot. A high weight does not make a signal true: a faulty sensor can still be wrong.',
        storyExample: 'To guess rain, Jadoo gave dark clouds a big weight and the day of the week a weight near zero.',
        realLife: 'In TensorFlow Playground, thicker lines show bigger weights.',
      },
      {
        term: 'Layers',
        emoji: '🥞',
        lesson: 'Layers Inside Jadoo',
        explanation:
          'A layer is a group of processing units in a neural network. Information flows: input layer → hidden layers → output layer. More layers can learn more complex patterns, but they cannot fix bad training examples.',
        storyExample:
          'A bus photo travelled through Jadoo: early layers lit up for lines and corners, middle layers for wheels and windows, and the last showed "bus".',
        realLife: 'A face filter finds edges, then eyes and nose, then the whole face.',
      },
      {
        term: 'Inference',
        emoji: '💡',
        lesson: 'Jadoo Thinks',
        explanation:
          'Inference is when a trained model uses new input to produce an output. It is the "using" phase, not training. The output can still be wrong, especially if the new input is unlike the training examples.',
        storyExample:
          'Chikoo showed Jadoo a photo she had never seen and she answered. But she also called a toy bus "bus". Outputs still need checking!',
        realLife: 'When ChatGPT answers your new question or Google Lens names a flower, that is inference.',
      },
      {
        term: 'Neurons',
        emoji: '⚪',
        lesson: 'Tiny Decision Makers',
        explanation:
          'A neuron is a small processing unit in a neural network. It takes incoming signals, multiplies each by its weight, adds them up and passes a result on. Many neurons together can handle complex patterns.',
        storyExample:
          'Jadoo zoomed into one glowing point that combined signals from its connections. Minkuu switched off one neuron and little changed, but switching off another changed the answer a lot.',
        realLife: 'One neuron deciding "Good day for cricket?" from sunny, no rain and dry ground.',
      },
      {
        term: 'Loss',
        emoji: '📉',
        lesson: 'The Error Meter',
        explanation:
          'Loss is a number that shows how wrong a model\'s answer is compared with the right answer (the target). Training uses loss to adjust the parameters. Low training loss does not prove the model works on new examples.',
        storyExample: 'Jadoo predicted "car" for a bus photo, and a red error meter rose beside the answer.',
        realLife: 'In TensorFlow Playground you can watch the loss go down as the model trains.',
      },
    ],
    remember: [
      { title: 'Labels name it, features describe it', text: 'A label is the answer ("bus"). Features are the useful details (wheels, long body) that help find it.' },
      { title: 'Training vs inference', text: 'Training changes the model\'s parameters. Inference just uses the trained model on new input.' },
      { title: 'Bigger is not automatically better', text: 'More parameters or more layers do not guarantee correct answers. Good examples and testing still matter.' },
    ],
    glossary: [
      { term: 'Label', meaning: 'The name given to an example.' },
      { term: 'Feature', meaning: 'A useful detail about an example.' },
      { term: 'Parameter', meaning: 'A number the model learns during training.' },
      { term: 'Weight', meaning: 'How strongly an input counts inside a model.' },
      { term: 'Neuron', meaning: 'A small processing unit in a neural network.' },
      { term: 'Layer', meaning: 'A group of neurons that process information together.' },
      { term: 'Neural network', meaning: 'Many connected neurons arranged in layers.' },
      { term: 'Inference', meaning: 'A trained model using new input to give an output.' },
      { term: 'Target', meaning: 'The correct answer for an example.' },
      { term: 'Loss', meaning: 'How far the model\'s answer is from the target.' },
    ],
    selfCheck: [
      {
        question: 'A model learned from car photos wrongly labelled "bus". What is the best fix?',
        answer: 'Correct the labels and train again. More wrongly labelled photos would only make it worse.',
      },
      {
        question: 'If Minkuu renames a photo from "bus" to "car", has he changed a parameter?',
        answer: 'No. He changed a label. Parameters are numbers inside the model that training adjusts.',
      },
      {
        question: 'A signal has a high weight but comes from a faulty sensor. Is it reliable?',
        answer: 'No. A high weight means it counts a lot, not that it is true. Strong influence is not the same as reliable information.',
      },
      {
        question: 'ChatGPT answers your new question. Is that training or inference?',
        answer: 'Inference: a trained model using new input to produce an output.',
      },
      {
        question: 'What does loss measure, and why does training need it?',
        answer: 'How far the model\'s answer is from the target. Training uses it to know how to adjust the parameters.',
      },
    ],
    tools: ['Teachable Machine', 'ChatGPT', 'TensorFlow Playground', 'Google Lens'],
  },
];

// ─────────────────────────────── Lookup helpers ───────────────────────────────

/** Lowercase, strip curly quotes / punctuation / "Unit N:" prefixes, collapse spaces. */
export function normalizeUnitTitle(title: string | undefined | null): string {
  return (title || '')
    .toLowerCase()
    .replace(/[‘’‚‛`´]/g, "'")
    .replace(/^\s*(unit|module|chapter)\s*\d+\s*[:.\-–—·]?\s*/i, '')
    .replace(/[^a-z0-9' ]+/g, ' ')
    .replace(/'/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

interface ModuleLike {
  id?: string;
  title?: string;
  lessons?: { id?: string }[];
}

/**
 * Find notes for a runtime module.
 * Order: module id → any lesson id → normalised title → "Unit N" in the title.
 */
export function findUnitNotes(module: ModuleLike | null | undefined, opts: { world?: number } = {}): UnitNotes | null {
  if (!module) return null;
  const pool = opts.world ? UNIT_NOTES.filter(n => n.world === opts.world) : UNIT_NOTES;

  if (module.id) {
    const byId = pool.find(n => n.moduleIds.includes(module.id as string));
    if (byId) return byId;
  }

  const lessonIds = (module.lessons || []).map(l => l?.id).filter(Boolean) as string[];
  if (lessonIds.length) {
    const byLesson = pool.find(n => lessonIds.some(id => n.lessonIds.includes(id)));
    if (byLesson) return byLesson;
  }

  const norm = normalizeUnitTitle(module.title);
  if (norm) {
    const byTitle = pool.find(n => normalizeUnitTitle(n.title) === norm);
    if (byTitle) return byTitle;
  }

  const unitMatch = (module.title || '').match(/\bunit\s*(\d+)\b/i);
  if (unitMatch) {
    const num = Number(unitMatch[1]);
    const candidates = pool.filter(n => n.unitNumber === num);
    // Only trust a bare unit number when it is unambiguous (one world in the pool).
    if (candidates.length === 1) return candidates[0];
  }

  return null;
}

export function getUnitNotesByKey(key: string): UnitNotes | null {
  return UNIT_NOTES.find(n => n.key === key) || null;
}
