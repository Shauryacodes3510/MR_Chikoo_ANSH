import { defineLesson } from '../defineLesson';

export default defineLesson({
  n: 6,
  title: 'Control Your AI',
  description: 'Set answer length and variety, then rescue a broken quiz card.',
  tryPrompt: 'Add length and variation controls. Validate a quiz object with three different options and one valid answer index.',
  screens: [
    { q: 'Oops, I wrote too much! Tap the extra part to cut it.', why: 'A quiz card is small. The reply must be the right size to be useful.', level: 1 },
    { q: 'I read text in small pieces. Tap the message to split it.', why: 'The pieces are called tokens: a word, part of a word, or a mark like “!”. Each model splits in its own way.', level: 1 },
    { q: 'Which message has more pieces? Count the boxes.', why: 'Long or rare words can split into many pieces. So count pieces, not just words.', level: 1 },
    { q: 'My card got cut! Pick the smallest limit that fits.', why: 'The reply has 10 pieces. 12 is the smallest limit that lets all of it through. A limit never makes a reply longer.', level: 2 },
    { q: 'I name teams. Spin me cold, then spin me hot!', why: 'This setting is called temperature. Cold mostly picks the likeliest name. Hot gives the others more chances.', level: 2 },
    { q: 'Two jobs for me! Pick cold or hot for each one.', why: 'Labels should stay the same each time. Team names are more fun with variety. Neither setting proves a fact.', level: 2 },
    { q: 'My app looks for the word “options”. Which shape has it?', why: 'This shape is JSON. It gives every part a name, so the app can find the question, options and answer.', level: 2 },
    { q: 'The notice is true. Tap the part I made up!', why: 'The notice never says where the fair is. An invented detail that sounds true is called a hallucination.', level: 3 },
    { q: 'Let’s build a quiz card. Tap the 3 parts it needs.', why: 'The app needs a question, three different options and the place of the right one.', level: 3 },
    { q: 'The answer arrow is lost! Tap the right answer to fix it.', why: '6 × 7 = 42. Code often counts from 0, so the second choice is number 1. The app calls it correctIndex.', level: 3 },
    { q: 'Your card works! Play it.', why: 'Good output can power the next feature. Your card and settings are saved.', level: 3 },
  ],
});
