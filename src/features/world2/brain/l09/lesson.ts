import { defineLesson } from '../defineLesson';

export default defineLesson({
  n: 9,
  title: 'Build Your Own RAG AI',
  description: 'Answer from real notes, show the page and say when a fact is missing.',
  tryPrompt: 'Add a fictional diary with editable event cards. Answer from the current matched note, show its source, handle a missing venue and refresh after an edit. Reuse my RAG flow.',
  screens: [
    { level: 1, q: 'I said the exam is on 18 March. Check the page!', why: 'A guess can sound sure and still be wrong. The page says 15 March.' },
    { level: 1, q: 'My book is closed. What should I do first?', why: 'Without the timetable there was no proof. Page 2 gives the date.' },
    { level: 1, q: 'I answer like an open-book test. Match each step!', why: 'RAG means Retrieval-Augmented Generation: retrieve, augment, generate. Reading a note does not retrain the model.' },
    { level: 2, q: 'Ask my library when the picnic bus leaves.', why: 'Your question decides which pieces the search brings back.' },
    { level: 2, q: 'Tap the note that answers the bus question.', why: 'The travel piece has the bus time. The other pieces are about other things.' },
    { level: 2, q: 'Pack 3 things I need to answer about the bus.', why: 'Augment means add. The question, the right note and a clear rule come to me together.' },
    { level: 2, q: 'Fill the gap in my answer. Use the note!', why: 'The note has two times. The bus departs at 8:00 am, and 7:45 am is for reporting.' },
    { level: 2, q: 'Prove my answer! Tap the page it came from.', why: 'A citation names the source, so anyone can open the page and check.' },
    { level: 3, q: 'What colour is the bus? Use only this note.', why: 'The note is about the bus, but it never says a colour. “I don’t know” is the honest answer.' },
    { level: 3, q: 'I made some of this up. Fix my answer!', why: 'Check each part by itself. The time was wrong and no page mentions a gate.' },
    { level: 3, q: 'Next we make a diary helper! First, test the school one.', why: 'I read the newest note each time. Change the note and the answer changes, with no training.' },
  ],
});
