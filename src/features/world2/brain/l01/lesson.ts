import { defineLesson } from '../defineLesson';

export default defineLesson({
  n: 1,
  title: 'Meet the LLM',
  description: 'Race Chikoo to the next word, then choose a brain for your school assistant.',
  tryPrompt: 'Add three fictional model cards. Let me compare cost and explanation quality on one sum and save my choice.',
  screens: [
    { q: 'My website is ready, but I can’t talk! Find out why.', why: 'The page can send and show messages. It still needs a model to write the reply.', level: 1 },
    { q: 'I need an LLM! Match what each word means.', why: 'Large means big scale. Language means words and text. Model means a system that learns patterns.', level: 1 },
    { q: 'Virat Kohli plays ___. Tap the word that fits best.', why: 'The words “Virat Kohli” are a strong clue for cricket. The model predicts a likely word. It can still be wrong.', level: 1 },
    { q: 'I write answers one small piece at a time. Watch me!', why: 'A language model adds one token at a time. A token is a text piece, sometimes only part of a word.', level: 1 },
    { q: 'Three parts make a chat. Tap the one that writes the reply.', why: 'The model writes the text. The button sends your message and the bubble shows the reply.', level: 2 },
    { q: 'These are famous AI models. Match each one to its maker.', why: 'OpenAI makes GPT, Google makes Gemini, Anthropic makes Claude and Meta makes Llama.', level: 2 },
    { q: 'Which AI can work without internet?', why: 'If you can download the weights, you can run the model yourself with the right computer, software and licence.', level: 2 },
    { q: 'Try all three brains on the same sum. What changes?', why: 'All three got 312. They differ in speed, cost and how much they explain.', level: 2 },
    { q: 'Our canteen needs a helper. Pick the cheapest brain that can do it.', why: 'Short menu replies need no steps, so Flash does the job for one credit.', level: 3 },
    { q: 'Now pick a brain for maths help. It must pass both rules.', why: 'Smart is the only one that explains the steps and costs two credits or less.', level: 3 },
    { q: 'Test your brain, then open the next lab!', why: 'Your app will use Smart. Next you build a tiny word guesser to see how prediction feels from the inside.', level: 3 },
  ],
});
