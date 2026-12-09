import StaticPage, { ORG_REF, pageMetadata, webPageSchema } from "@/components/page/StaticPage";
import { getPage, isoDate } from "@/lib/content";
import { CERT } from "@/lib/site";

const page = getPage("ai-test");

export const metadata = pageMetadata(page);

/** The 3 sample questions shown on the page (web/src/components/TestModal.tsx). Keep in sync with ai-test.mdx. */
const SAMPLE_QUESTIONS = [
  {
    q: "How do Large Language Models (like ChatGPT or Gemini) generate text?",
    a: 'By predicting the most probable next "token" (word or sub-word piece) based on context.',
  },
  {
    q: "When an AI model generates false information with absolute confidence, this is called:",
    a: "An AI Hallucination.",
  },
  {
    q: 'Which of the following is an example of a "Classification" task in AI?',
    a: 'Predicting whether an incoming email is "Spam" or "Not Spam".',
  },
];

const quizSchema = {
  "@context": "https://schema.org",
  "@type": "Quiz",
  "@id": `${page.url}#quiz`,
  name: "Mr Chikoo AI Test",
  description: `A free ${CERT.questions}-question multiple-choice test of AI literacy for students. Every score gets an AI level: ${CERT.levels.map((l) => l.name).join(", ")}.`,
  url: page.url,
  inLanguage: "en-IN",
  educationalLevel: "Beginner",
  learningResourceType: "Quiz",
  audience: { "@type": "EducationalAudience", educationalRole: "student" },
  about: [
    { "@type": "Thing", name: "Artificial intelligence" },
    { "@type": "Thing", name: "Generative AI" },
    { "@type": "Thing", name: "Machine learning" },
  ],
  isAccessibleForFree: true,
  timeRequired: "PT7M",
  provider: ORG_REF,
  dateModified: isoDate(page.updated),
  hasPart: SAMPLE_QUESTIONS.map((s) => ({
    "@type": "Question",
    eduQuestionType: "Multiple choice",
    name: s.q,
    acceptedAnswer: { "@type": "Answer", text: s.a },
  })),
};

export default function Page() {
  return <StaticPage page={page} schemas={[webPageSchema(page), quizSchema]} />;
}
