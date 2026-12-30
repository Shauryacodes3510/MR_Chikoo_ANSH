import { defineLesson } from '../defineLesson';

export default defineLesson({
  n: 5,
  title: 'Give AI a Personality',
  description: 'Give Chikoo a job, a way of speaking and a clear rule, then test and save them.',
  tryPrompt: 'Add editable role, tone and hint-first instructions. Show the same question answered in two styles.',
  screens: [
    { level: 1, q: 'My little cousin didn’t understand me. Make it clearer!', why: 'A reply can be correct and still be hard to use. Style changes how easy it is to follow.' },
    { level: 1, q: 'I can talk in three voices. Tap each one!', why: 'The teacher used a simple ball example, so a younger learner can picture it.' },
    { level: 1, q: 'Who says this line: you, or the app?', why: 'A system prompt is the app’s standing brief. It stays the same while user messages change.' },
    { level: 2, q: 'Give me a job! Tap one to see me change.', why: 'A role gives the assistant a purpose. It changes the greeting and the examples, not the maths.' },
    { level: 2, q: 'How should I talk? Pick a language, then a mood.', why: 'Language and tone are separate choices. The facts stay the same in all of them.' },
    { level: 2, q: 'Give me one clear rule for maths questions.', why: 'A clear rule names something you can check, like “clue first” or “two short lines”.' },
    { level: 2, q: 'Teach me to give hints. Pick the reply I should copy.', why: 'Few-shot prompting puts a few examples in the request. The model copies the pattern, but it is not trained.' },
    { level: 3, q: 'Change one thing about me and spot the difference!', why: 'Only the role line changed, so only the example changed. The maths is the same.' },
    { level: 3, q: 'Oops, I should give a clue! Tap the rule to remove.', why: '“Clue first” and “answer at once” fight each other. Short words fit with both.' },
    { level: 3, q: 'This is the new me! Test it, then save it.', why: 'The app sends this brief with every message, so I keep the same style. Next, we control how long I talk.' },
  ],
});
