import { defineLesson } from '../defineLesson';

export default defineLesson({
  n: 8,
  title: 'Build a Knowledge Base',
  description: 'Cut school papers into small pieces and find one by meaning.',
  tryPrompt: 'Create a small in-memory index from my synthetic notes. Preserve source title and page on every chunk.',
  screens: [
    { level: 1, q: 'I don’t know the bus time. Where should I look?', why: 'The drawer only holds what you like. A bus time has to come from a school notice.' },
    { level: 1, q: 'Tap each school paper to put it on my shelf.', why: 'A knowledge base is a tidy shelf of papers that Chikoo can look things up in.' },
    { level: 1, q: 'When does the picnic bus leave? Tap that line.', why: '7:45 am is when to report. The bus departs at 8:00 am.' },
    { level: 2, q: 'I can only search words. Copy them from this page!', why: 'Search needs text it can read. The title and page must stay with that text.' },
    { level: 2, q: 'Cut this page where the topic changes.', why: 'A chunk is a small piece about one topic. Both bus times belong together, and lunch is a new topic.' },
    { level: 2, q: 'Match the words that mean the same.', why: 'Different words can mean the same thing. That is why exact words are not always enough.' },
    { level: 2, q: 'Which topic is closest to this question?', why: 'An embedding is a list of numbers that works like a place on a map of meanings. Real lists are much longer.' },
    { level: 2, q: 'Which paper is each piece from? Tap it.', why: 'A vector database stores each piece with its numbers and page label. The label leads back to the real page.' },
    { level: 3, q: 'Search my shelf, then open the best match.', why: 'Semantic search compares meaning, so the gravity note comes first even with other words.' },
    { level: 3, q: 'Find “midday meal”. Try both ways to search!', why: 'The notice says “lunch”, not “midday meal”. Exact search misses it, and meaning search finds it.' },
    { level: 3, q: 'A friend asks for the science test date. Search for it!', why: 'Search brings evidence. In the next lesson Chikoo uses it to answer.' },
  ],
});
