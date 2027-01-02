/** World 2 Unit 2: the kid's chatbot. All replies are written here; no AI is called, and the choices live only while the app is open. */
export type BotLang = 'en' | 'hi' | 'mix';
export type BotStyle = 'short' | 'emoji' | 'ask';
type Say3 = Record<BotLang, string>;
export interface BotRole { id: string; emoji: string; label: string; chats: { q: string; a: Say3 }[] }

export const LANGS: { id: BotLang; label: string; rule: string }[] = [
  { id: 'en', label: '🔤 English', rule: 'Talk in English.' },
  { id: 'hi', label: '🪔 हिंदी', rule: 'Talk in Hindi.' },
  { id: 'mix', label: '🛺 Hinglish', rule: 'Talk in Hinglish.' },
];
export const STYLES: { id: BotStyle; label: string; rule: string }[] = [
  { id: 'short', label: '✂️ Keep it short', rule: 'Keep it short.' },
  { id: 'emoji', label: '🎉 Use emojis', rule: 'Use emojis.' },
  { id: 'ask', label: '🙋 Ask me back', rule: 'Ask a question back.' },
];

export const ROLES: BotRole[] = [
  { id: 'coach', emoji: '🏏', label: 'Cricket Coach', chats: [
    { q: 'How do I bat better?', a: { en: 'Watch the ball till it hits your bat.', hi: 'गेंद को बैट तक देखते रहो।', mix: 'Ball ko bat tak dekhte raho.' } },
    { q: 'I got out on zero!', a: { en: 'Even Sachin got out on zero. Play again!', hi: 'सचिन भी ज़ीरो पर आउट हुए थे। फिर खेलो!', mix: 'Sachin bhi zero par out hue the. Phir khelo!' } }] },
  { id: 'study', emoji: '📚', label: 'Study Buddy', chats: [
    { q: 'How do I learn tables?', a: { en: 'Say them like a song, 5 minutes a day.', hi: 'रोज़ 5 मिनट गाने की तरह बोलो।', mix: 'Roz 5 minute gaane ki tarah bolo.' } },
    { q: 'Why is the sky blue?', a: { en: 'Air spreads blue light the most.', hi: 'हवा नीली रोशनी को सबसे ज़्यादा फैलाती है।', mix: 'Hawa blue light ko sabse zyada failati hai.' } }] },
  { id: 'interview', emoji: '🎤', label: 'Interview Coach', chats: [
    { q: 'Ask me a question!', a: { en: 'Tell me about a time you helped a friend.', hi: 'बताओ, तुमने दोस्त की मदद कब की?', mix: 'Batao, tumne dost ki help kab ki?' } },
    { q: 'I feel nervous!', a: { en: 'Take one slow breath, then smile.', hi: 'एक गहरी साँस लो, फिर मुस्कुराओ।', mix: 'Ek gehri saans lo, phir smile karo.' } }] },
  { id: 'quiz', emoji: '❓', label: 'Quiz Maker', chats: [
    { q: 'Give me a question!', a: { en: 'Which planet has big rings?', hi: 'किस ग्रह के बड़े छल्ले हैं?', mix: 'Kis planet ke bade rings hain?' } },
    { q: 'Saturn!', a: { en: 'Correct! One point for you.', hi: 'सही जवाब! एक अंक तुम्हारा।', mix: 'Sahi jawab! Ek point tumhara.' } }] },
  { id: 'docs', emoji: '📄', label: 'Notes Helper', chats: [
    { q: 'When is the school fair?', a: { en: 'On Saturday at 10. I found it in Note 1.', hi: 'शनिवार को 10 बजे। यह नोट 1 में है।', mix: 'Saturday ko 10 baje. Ye Note 1 mein hai.' } },
    { q: 'Who won last year?', a: { en: 'I do not know. It is not in my notes.', hi: 'मुझे नहीं पता। यह मेरे नोट्स में नहीं है।', mix: 'Mujhe nahi pata. Ye mere notes mein nahi hai.' } }] },
];

/** Lesson 2.6, before the kid picks a role: two answers each, so Regenerate shows a new one. */
export const BUDDY = [
  { q: 'Tell me a joke!', a: ['Why did the book go to the doctor? It had too many pages! 😂', 'What do you call a sleeping bull? A bulldozer! 🐂'] },
  { q: 'Tell me a fun fact!', a: ['An octopus has three hearts! 🐙', 'Honey can stay good for thousands of years! 🍯'] },
  { q: 'I am bored!', a: ['Draw a robot with your eyes closed! 🤖', 'Count 10 blue things around you! 🔵'] },
];

const EXTRA: Record<BotStyle, Say3> = {
  short: { en: '', hi: '', mix: '' },
  emoji: { en: ' 🎉🔥', hi: ' 🎉🔥', mix: ' 🎉🔥' },
  ask: { en: ' Want to try it now?', hi: ' अभी कोशिश करोगे?', mix: ' Abhi try karoge?' },
};

export interface MyBot { role: string; lang: BotLang; style: BotStyle }
export const roleOf = (id: string): BotRole => ROLES.find(r => r.id === id) ?? ROLES[0];
export const replyOf = (bot: MyBot, i: number): string => roleOf(bot.role).chats[i].a[bot.lang] + EXTRA[bot.style][bot.lang];

let myBot: MyBot = { role: 'coach', lang: 'mix', style: 'emoji' };
export const getMyBot = () => myBot;
export const setMyBot = (b: Partial<MyBot>) => { myBot = { ...myBot, ...b }; };

/** Lesson 2.9 writes these notes, 2.10 answers from them. Never saved or sent. */
export const NOTE_FORMS = ['My favourite food is ___', 'My best game is ___', 'I feel happy when I ___'];
export const NOTE_ASKS = ['What food do I like?', 'Which game do I play best?', 'What makes me happy?', 'What is my shoe size?'];
let myNotes = ['My favourite food is dosa', 'My best game is chess', 'I feel happy when I dance'];
export const getMyNotes = () => myNotes;
export const setMyNotes = (n: string[]) => { myNotes = n; };
/** "My best game is chess" -> "Your best game is chess" */
export const aboutYou = (note: string): string => note.replace(/^My /, 'Your ').replace(/^I /, 'You ').replace(' when I ', ' when you ');

/** Plain word search: notes that share a real word with the question. */
export const wordSearch = (notes: string[], ask: string): number[] => {
  const words = ask.toLowerCase().match(/[\p{L}\p{N}]{4,}/gu) ?? [];
  return notes.flatMap((n, i) => (words.some(w => n.toLowerCase().includes(w)) ? [i] : []));
};
