import { defineLesson } from '../defineLesson';

export default defineLesson({
  n: 2,
  title: 'Build Your Own Tiny Chikoo-GPT',
  description: 'Feed a word guesser, train it, look inside its guess, then help pizza win.',
  tryPrompt: 'Build a local word counter for I love plus one word. Let me edit examples, retrain and draw by frequency. Explain why it is not a large language model.',
  screens: [
    { q: 'I covered one word. Guess it, then tap the paws!', why: 'The words before it gave you a clue. Our lab will do the same small job: guess the next word.', level: 1 },
    { q: 'Now you predict! Tap the word that comes next.', why: 'Earlier words are clues. A bowler has a ball. A batter holds a bat.', level: 1 },
    { q: 'Sort my cards. Tap the pile with the same last word.', why: 'Three cards end in cricket and one ends in pizza. Repeated examples matter.', level: 1 },
    { q: 'Every card gets one ticket. Drop them in the jar!', why: 'Cricket has 3 of the 4 tickets, so it has more chances. Pizza still has 1.', level: 1 },
    { q: 'I learn from this jar. Add something you love!', why: 'All your examples together are called a dataset. The guesser learns only from these.', level: 2 },
    { q: 'Tap Train and watch me count every card.', why: 'This tiny model learns by counting. Each card adds one ticket to its last word.', level: 2 },
    { q: 'Tap Predict. Which word will I pull out?', why: 'It pulled one ticket from the jar. It can only say a word it has seen.', level: 2 },
    { q: 'Spin three times. Do I always say the same word?', why: 'Likely does not mean certain. Every ticket goes back, so any word can still come up.', level: 3 },
    { q: 'Help pizza win! Give it the most tickets.', why: 'You changed the examples and trained again. New counts gave new chances.', level: 3 },
    { q: 'Save my word guesser. Then test what it knows.', why: 'It only counted words after “I love”, so it is not a large language model. Other questions need a stronger one.', level: 3 },
  ],
});
