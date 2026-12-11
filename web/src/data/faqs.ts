import { BRAND, CERT } from "@/lib/site";

export interface Faq {
  q: string;
  a: string;
}

/**
 * Home page FAQ. Rendered by <FAQSection /> and printed as FAQPage JSON-LD
 * in app/page.tsx — keep the visible text and the schema identical.
 * Honesty rules (seo-aeo-plan/README.md): only claim what the product really does.
 */
export const HOME_FAQS: Faq[] = [
  {
    q: "Is the test free?",
    a: `Yes. The ${BRAND.name} AI test is free: ${CERT.questions} multiple-choice questions, no subscription and no card needed. After the test you can get your personalised certificate (with your name, photo and AI level) for a one-time ₹${CERT.price}.`,
  },
  {
    q: "What score do I need to get the certificate?",
    a: `Any score. There is no pass mark: every student can get the ${BRAND.name} AI certificate for ₹${CERT.price}. Your certificate shows your AI level based on your score: AI Master (80% or more), AI Maker (50–79%) or AI Explorer (below 50%).`,
  },
  {
    q: "What if I score low?",
    a: `Koi baat nahi. You can still get your certificate, showing the AI Explorer level. Then start Lesson 1 with ${BRAND.name}'s short game-like lessons, level up your AI skills, and retake the test as many times as you like.`,
  },
  {
    q: "Do I have to buy the certificate right away?",
    a: `No. You can enter the ${BRAND.name} app and start learning without buying anything. The ₹${CERT.price} certificate can be bought later from your profile in the app.`,
  },
  {
    q: "Do I get a downloadable certificate?",
    a: "Yes. After you unlock it in the app, you can download a high-resolution copy of your certificate from your profile anytime, or print it. Each certificate has a unique verification ID, so anyone you share it with can check that it is real.",
  },
  {
    q: "Can I share my certificate on LinkedIn and WhatsApp?",
    a: "Yes. You can share it on LinkedIn and WhatsApp, with a ready-made caption that challenges your friends to beat your score.",
  },
  {
    q: "Is this a government or university certificate?",
    a: `No. It is an independent student certificate issued by ${BRAND.name} to recognise foundational AI knowledge, such as how AI models learn and how to write good prompts. It is not a government, school board or university credential, and it is not endorsed by any government body.`,
  },
];
