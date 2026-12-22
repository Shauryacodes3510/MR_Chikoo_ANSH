import { CERT } from "@/lib/site";
import type { Faq } from "./faqs";

const level = (name: string) => CERT.levels.find((l) => l.name === name)!.minPercent;

/**
 * FAQ on the landing page. An `id` makes a question linkable: "#prizes" scrolls to it and opens it.
 * Rendered by <LandingFAQ /> and printed as FAQPage JSON-LD in app/page.tsx.
 * (HOME_FAQS in ./faqs still feeds the /faq page.)
 * The certificate answers follow what the app does: any score can buy it, there is no pass mark.
 */
export const LANDING_FAQS: (Faq & { id?: string })[] = [
  {
    q: "Is the AI test free?",
    a: "Yes! The AI test is completely free. You can also enter the Mr Chikoo game for free after completing the test.",
  },
  {
    q: "How many questions are in the test?",
    a: `The test contains ${CERT.questions} multiple-choice questions covering AI basics, data, AI models, training, predictions and generative AI.`,
  },
  {
    q: "What score do I need for a certificate?",
    a: `Any score. There is no pass mark. Your personalised certificate shows your AI level: AI Master (${level("AI Master")}% or more), AI Maker (${level("AI Maker")}–${level("AI Master") - 1}%) or AI Explorer (below ${level("AI Maker")}%).`,
  },
  {
    q: `Do I need to buy the ₹${CERT.price} certificate?`,
    a: `No. The certificate is completely optional. If you want one, you can purchase it for ₹${CERT.price}. Buying it does not affect your game access or chances of winning prizes.`,
  },
  {
    q: `What happens if I score below ${level("AI Master")}%?`,
    a: "You can still enter the game for free and continue learning with Mr Chikoo. You can practise and take the test again to improve your score and reach a higher AI level.",
  },
  {
    q: "How do I enter the game?",
    a: "Complete the free AI test and follow the instructions on your result screen to enter Mr Chikoo. Explore lessons, complete challenges and start earning XP.",
  },
  {
    q: "How can I win prizes?",
    a: "Participate in eligible in-game competitions and challenges. Winners are selected according to the published rules of each competition. Completing the test or purchasing a certificate does not guarantee a prize.",
  },
  {
    id: "prizes",
    q: "What prizes can I win?",
    a: "Depending on the active competition, prizes may include MacBooks, iPads, boAt headphones and AI subscriptions such as ChatGPT, Claude and Gamma. Prize availability, eligibility and subscription conditions may vary. Check the current competition rules for details.",
  },
  {
    // TODO: link to the official Prize Rules page here once it exists.
    id: "prize-rules",
    q: "Where can I find the prize rules?",
    a: "Competition details will be published before entries open.",
  },
  {
    q: "Can I share my certificate?",
    a: "Yes! Once you receive your personalised certificate, you can download it and share it with your family, friends or school. Each one has a verification ID, so anyone can check that it is real.",
  },
];
