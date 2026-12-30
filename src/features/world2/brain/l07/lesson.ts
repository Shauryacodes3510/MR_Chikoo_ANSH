import { defineLesson } from '../defineLesson';

export default defineLesson({
  n: 7,
  title: 'Give AI Memory',
  description: 'Pack this chat’s backpack, and save a preference in the drawer.',
  tryPrompt: 'Add an opt-in, editable language preference on this device and a Forget button. Prove forgotten data is not used in the next request.',
  screens: [
    { level: 1, q: 'Oh no, I forgot your nickname! Tap the reason.', why: 'A new chat starts blank. Chikoo only sees what the app sends him this time.' },
    { level: 1, q: 'Tell me your nickname, then test my memory!', why: 'In Chat 1 your earlier message was sent along. Chat 2 did not have it.' },
    { level: 1, q: 'Ask me your nickname! Pack the 2 cards I need.', why: 'A chat has limited room, called a context window. It is measured in small text pieces called tokens.' },
    { level: 2, q: 'Tap the old message that helps me answer.', why: 'Chat history helps only when it is sent with the question.' },
    { level: 2, q: 'Which card helps with this question? Tap it.', why: 'The question asks for a favourite sport, so only the sport card helps.' },
    { level: 2, q: 'My memory is a neat table. Fill the row!', why: 'A database keeps rows like this one. Each row says who, what and which value.' },
    { level: 2, q: 'May I remember cricket for next time? You decide!', why: 'A saved row is still there in a new chat. You must say yes first.' },
    { level: 2, q: 'This is a new chat. What should go with your question?', why: 'The app took one saved fact from the drawer and sent it with the question.' },
    { level: 3, q: 'You love football now! Tap your new sport.', why: 'You can change or delete a saved fact. Old bubbles stay, but new questions no longer get it.' },
    { level: 3, q: 'I want to talk your way. What may I save?', why: 'Save only what helps. Passwords and OTPs are secrets and never belong in AI memory.' },
    { level: 3, q: 'Pick my language. I will save it for next time.', why: 'Your language comes from the drawer. The picnic time has to come from a school notice.' },
  ],
});
