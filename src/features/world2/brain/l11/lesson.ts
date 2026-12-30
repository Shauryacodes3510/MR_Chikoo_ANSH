import { defineLesson } from '../defineLesson';

export default defineLesson({
  n: 11,
  title: 'BOSS: Launch Your Own AI',
  description: 'Put your saved tools into one product and pass the Demo Day tests.',
  tryPrompt: 'Combine my saved features into the selected project. Run normal, missing-data, privacy and failure tests. Prepare a deployment checklist and a local preview.',
  screens: [
    { level: 1, q: 'School Demo Day! Let’s turn my tools into one app.', why: 'Each saved tool does one job. Together they make one app. Your earlier lessons stay safe.' },
    { level: 1, q: 'What will you build? Tap one!', why: 'A good product starts with what its user needs.' },
    { level: 1, q: 'Pick a brain for your app. Match both rules.', why: 'The right model does the job without spending more than the budget.' },
    { level: 2, q: 'Connect my brain! Make a demo pass first.', why: 'A test message proves the connection works. The pass stays on the server.' },
    { level: 2, q: 'Wire the Send button. What should it send?', why: 'Send takes the question, and the reply must be shown in a way that fits the job.' },
    { level: 2, q: 'Who is your app? Pick the best role.', why: 'A role and a clear rule can be tested with one question.' },
    { level: 2, q: 'How should your app talk? Pick what fits.', why: 'A reply that is cut off, or in the wrong form, cannot be used.' },
    { level: 2, q: 'Which language should your app remember?', why: 'The new chat gets only the saved choice, not the whole old chat.' },
    { level: 2, q: 'Give your app a paper to read. Which one?', why: 'Whole topics keep facts together. Page numbers let people check them.' },
    { level: 2, q: 'How does your app answer? Tap the steps in order.', why: 'Find a note, add it to the question, answer, then show the source.' },
    { level: 3, q: 'Visitors are here! See if your app can handle them.', why: 'A working app also fails safely, with an honest and helpful message.' },
    { level: 3, q: 'Get your app ready to share. Test before you launch!', why: 'Test before you share. Secrets never go into a snapshot. Everything here is practice, on this device only.' },
    { level: 3, q: 'Launch time! Light up my brain.', why: 'Your assistant can answer from its notes, and it says so when a fact is missing.' },
  ],
});
