import type { Metadata } from "next";
import Footer from "@/components/Footer";
import JsonLd from "@/components/JsonLd";
import AuthHashForward from "@/components/AuthHashForward";
import HomeNav from "@/components/home/HomeNav";
import HomeHero from "@/components/home/HomeHero";
import JourneySection from "@/components/home/JourneySection";
import FreeLearningSection from "@/components/home/FreeLearningSection";
import WhyTestSection from "@/components/home/WhyTestSection";
import CertificateSection from "@/components/home/CertificateSection";
import RewardsSection from "@/components/home/RewardsSection";
import AboutChikooSection from "@/components/home/AboutChikooSection";
import HomeFAQ from "@/components/home/HomeFAQ";
import HomeBottomCTA from "@/components/home/HomeBottomCTA";
import { HOME_FAQS } from "@/data/faqs";
import { buildMetadata } from "@/lib/seo";
import { BRAND, PLAY_URL, SITE_URL } from "@/lib/site";

export const metadata: Metadata = buildMetadata({
  title: "Mr Chikoo — Learn AI with Games, Take a Free AI Test & Get Certified",
  description:
    "Learn AI in short game-like lessons, take the free 15-question AI test, see your AI level and get a verified Chikoo AI certificate for ₹9.",
  path: "/",
});

const appSchema = {
  "@context": "https://schema.org",
  "@type": "MobileApplication",
  name: BRAND.appName,
  operatingSystem: "ANDROID",
  applicationCategory: "EducationalApplication",
  description: BRAND.oneLiner,
  url: PLAY_URL,
  installUrl: PLAY_URL,
  publisher: { "@id": `${SITE_URL}/#organization` },
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "INR",
  },
};

const faqSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: HOME_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

// Server component: all copy is rendered into the initial HTML.
// Sections live in components/home/; every CTA is a plain link
// (LoggedInLinks turns signup links into "open the app" for logged-in students).
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col overflow-x-hidden bg-[#EEF5FF] selection:bg-blue-600/20">
      <JsonLd data={[appSchema, faqSchema]} />
      {/* Supabase sent the student back to "/" with their session in the URL -> hand it to the app. */}
      <AuthHashForward />
      <HomeNav />
      <HomeHero />
      <JourneySection />
      <FreeLearningSection />
      <WhyTestSection />
      <CertificateSection />
      <RewardsSection />
      <AboutChikooSection />
      <HomeFAQ />
      <HomeBottomCTA />
      <Footer campaign="home" />
    </main>
  );
}
