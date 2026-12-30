import { defineLesson } from '../defineLesson';

export default defineLesson({
  n: 3,
  title: 'Connect Your First AI',
  description: 'Send one practice request through a safe backend and get a reply back.',
  tryPrompt: 'Add a backend chat route with a mock provider. Explain where an adult would configure a server-only key. Test a valid and a rejected request.',
  screens: [
    { level: 1, q: 'My word lab can’t explain gravity. Connect a bigger brain!', why: 'The word lab only counts words. A service on the internet can give your app a much more powerful model.' },
    { level: 1, q: 'One dosa, please! Tap who gets it next.', why: 'An API is an agreed way for apps to swap messages. A waiter carries the order in and the dish back in the same way.' },
    { level: 1, q: 'Our app works like a restaurant. Match who does what.', why: 'The app asks like a customer. The API carries messages like a waiter, and the AI service makes the reply like a kitchen.' },
    { level: 1, q: 'Is this message going out or coming back?', why: 'A request asks for something and goes out. A response brings the answer back.' },
    { level: 2, q: 'Smart only opens with a key. Get your practice key!', why: 'An API key works like a private pass. The service uses it to know who is asking.' },
    { level: 2, q: 'Read my chat message. What will you do with your key?', why: 'Never share a key in chat, even if the chat asks. It belongs in private settings on the backend, the server behind the app.' },
    { level: 2, q: 'Fill the form. Who should answer, and what do you ask?', why: 'JSON stores values with names, like a school form. The model name and the message must each be in the right field.' },
    { level: 2, q: 'Send your question to Smart and watch it travel!', why: 'The app asks, the backend adds the key, and the model replies. Status 200 means it worked.' },
    { level: 3, q: 'My message got blocked! Tap the change that fixes it.', why: '401 means the service did not accept the key. A new question or colour cannot fix a wrong key.' },
    { level: 3, q: 'Finish my note to the coding helper. Tap the missing word.', why: 'The backend keeps the key private, and the app only shows the returned reply.' },
    { level: 3, q: 'The reply is here! Tap where people should read it.', why: 'The connection works. Now the reply needs a place on the screen, so next we build the chat.' },
  ],
});
