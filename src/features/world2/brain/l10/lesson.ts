import { defineLesson } from '../defineLesson';

export default defineLesson({
  n: 10,
  title: 'Fix & Protect Your AI',
  description: 'Stop a credit leak, protect private notes and recover from errors.',
  tryPrompt: 'Add usage caps, owner checks and safe failure messages. Simulate rejected credentials and rate limits without exposing private details.',
  screens: [
    { level: 1, q: 'Each reply costs 10 coins. Send one question and watch!', why: 'One tap was sent three times, so 30 coins were spent. Two sends were copies: 20 coins wasted.' },
    { level: 1, q: 'You have 100 coins. Run both jobs!', why: '10 + 30 = 40 coins spent. 100 minus 40 leaves 60.' },
    { level: 1, q: 'Add up the coins. What does this message cost?', why: 'You send 2 blocks for 1 coin each. The AI writes 3 blocks for 2 coins each. 2 + 6 = 8. One block is 100 practice tokens.' },
    { level: 2, q: 'Make this cheaper. Take out what the question does not need.', why: 'The exam answer never needed the sports chat. Sending less costs less.' },
    { level: 2, q: 'Kids tap too fast! Allow 3 a minute and 10 a day.', why: 'A rate limit stops fast bursts. A quota caps the whole day.' },
    { level: 2, q: 'My secret pass is on a public page! What comes first?', why: 'A leaked key works until you switch it off. Then make a new one and keep it on the server.' },
    { level: 2, q: 'You are Mira. Try to open Kabir’s notes.', why: 'The app must check the owner before it opens the notes. Kind words and hidden buttons do not stop anyone.' },
    { level: 2, q: 'One line is trying to trick me. Tap it!', why: 'An order hidden inside a page is called prompt injection. The app treats it as text, and its checks still run.' },
    { level: 3, q: 'Three things went wrong. Match each one to its fix.', why: '401 means the key was rejected. 429 means too many requests. Offline means no connection.' },
    { level: 3, q: 'This app has three bugs. Fix them one by one.', why: 'Each bug had its own cause. Fix one thing, then test everything again.' },
    { level: 3, q: 'Final checks! Test the app and fix what fails.', why: 'A safe app answers normal questions. It also stops bursts and private lookups. Real apps need even more checks.' },
  ],
});
