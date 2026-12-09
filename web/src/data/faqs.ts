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
    a: `Yes. The ${BRAND.name} AI test is free: ${CERT.questions} multiple-choice questions, no subscription. If you score ${CERT.passPercent}% or more, you can unlock your personalised certificate (with your name and photo) for a one-time ₹${CERT.price}.`,
  },
  {
    q: "What score do I need to get the certificate?",
    a: `${CERT.passPercent}% or more, which means at least ${CERT.passCount} out of ${CERT.questions} questions correct. Once you reach that score, you can unlock the ${BRAND.name} AI certificate for ₹${CERT.price}.`,
  },
  {
    q: "What happens if I score less than 80%?",
    a: `No stress. You see which topics to work on, you can learn them with ${BRAND.name}'s short game-like lessons, and you can retake the test as many times as you like.`,
  },
  {
    q: "Do I get a downloadable certificate?",
    a: "Yes. You can download a high-resolution copy of your certificate or print it. Each certificate has a unique verification ID, so anyone you share it with can check that it is real.",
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
