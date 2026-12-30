import { defineLesson } from '../defineLesson';

export default defineLesson({
  n: 4,
  title: 'Build Your Own AI Chatbot',
  description: 'Wire the input, Send and both bubbles so your practice reply becomes a real conversation.',
  tryPrompt: 'Connect my chat input, Send, reply area, waiting state, retry and new thread to the mock route. Prevent duplicate sends.',
  screens: [
    { level: 1, q: 'My answer arrived! Open the app to see it.', why: 'The service replied, but nobody told the app to show it. An app must display its results.' },
    { level: 1, q: 'This is a chat app. Tap the part I ask for.', why: 'Each part has one job: type, send, show your message, show the reply.' },
    { level: 1, q: 'One message takes four steps. Tap them in order.', why: 'Every message follows a path: input, backend request, model reply, display.' },
    { level: 2, q: 'Build my chat! Tap the place for each part.', why: 'A chat needs a way in and a way out. New messages join the list, and old ones stay.' },
    { level: 2, q: 'Now give each part of my chat its job.', why: 'A tap on Send triggers one request. The text you typed travels as request.message.' },
    { level: 2, q: 'Oops! My reply is in your bubble. Where should it go?', why: 'Returned data needs a destination. The reply goes into Chikoo’s bubble, and your text goes into yours.' },
    { level: 2, q: 'I can reply in two ways. Watch both!', why: 'Streaming shows each part as it arrives. The finished text is the same in both modes.' },
    { level: 3, q: 'Two new buttons! Pick the right job for each.', why: 'New Chat clears the thread and stops old replies. Regenerate keeps your question and asks again.' },
    { level: 3, q: 'Smart sent a reply, but I see nothing! Repair it.', why: 'Status 200 means the reply exists. It had no place on the screen, so connect the answer to Chikoo’s bubble.' },
    { level: 3, q: 'My chat is ready. Ask me two questions!', why: 'Your chat now goes from input to display again and again. My replies still sound stiff, so next we give me a personality.' },
  ],
});
