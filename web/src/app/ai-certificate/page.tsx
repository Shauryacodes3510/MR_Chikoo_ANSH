import StaticPage, { ORG_REF, pageMetadata, webPageSchema } from "@/components/page/StaticPage";
import { getPage } from "@/lib/content";
import { signupUrl } from "@/lib/cta";
import { CERT } from "@/lib/site";

const page = getPage("ai-certificate");

export const metadata = pageMetadata(page);

/** Independent student certificate — no recognizedBy / endorsement (honesty rule 1). */
const credentialSchema = {
  "@context": "https://schema.org",
  "@type": "EducationalOccupationalCredential",
  "@id": `${page.url}#credential`,
  name: "Mr Chikoo AI Certificate",
  description:
    "An independent student certificate issued by Mr Chikoo after its free 15-question AI test. It shows the student's score and AI level and has a public verification ID. Not a government, school board or university credential.",
  url: page.url,
  credentialCategory: "certificate",
  educationalLevel: "Beginner",
  competencyRequired: "Basic AI literacy: how AI learns from data, AI models, predictions and generative AI.",
  inLanguage: "en-IN",
  creator: ORG_REF,
  offers: {
    "@type": "Offer",
    price: String(CERT.price),
    priceCurrency: CERT.currency,
    availability: "https://schema.org/InStock",
    url: signupUrl({ medium: "landing", campaign: page.slug }),
    seller: ORG_REF,
    description: "One-time payment. No subscription. Available at any score.",
  },
};

export default function Page() {
  return <StaticPage page={page} schemas={[webPageSchema(page), credentialSchema]} />;
}
