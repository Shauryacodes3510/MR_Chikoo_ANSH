import type { Metadata } from "next";
import LandingNav from "@/components/landing/LandingNav";
import LandingHero from "@/components/landing/LandingHero";
import HowToPlay from "@/components/landing/HowToPlay";
import InsideTheGame from "@/components/landing/InsideTheGame";
import ZonesSection from "@/components/ZonesSection";
import FeaturesSection from "@/components/FeaturesSection";
import SocialProof from "@/components/SocialProof";
import TryQuestion from "@/components/landing/TryQuestion";
import LandingFAQ from "@/components/landing/LandingFAQ";
import ReadyToPlay from "@/components/landing/ReadyToPlay";
import LandingFooter from "@/components/landing/LandingFooter";
import JsonLd from "@/components/JsonLd";
import AuthHashForward from "@/components/AuthHashForward";
import { HomeProvider, HomeGifts } from "@/components/HomeClient";
import { LANDING_FAQS } from "@/data/landingFaqs";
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
  mainEntity: LANDING_FAQS.map((f) => ({
    "@type": "Question",
    name: f.q,
    acceptedAnswer: { "@type": "Answer", text: f.a },
  })),
};

// Server component: all copy is rendered into the initial HTML.
// Interactive bits (test modal, name preview) are client islands from
// HomeClient.tsx; every CTA is a plain link.
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-[#FAFAFA] selection:bg-blue-600/20">
      <JsonLd data={[appSchema, faqSchema]} />
      {/* Supabase sent the student back to "/" with their session in the URL -> hand it to the app. */}
      <AuthHashForward />
      <HomeProvider>
        <LandingNav />
        <LandingHero />
        <HowToPlay />
        <InsideTheGame />
        <TryQuestion />
        <HomeGifts />
        <ZonesSection />
        <FeaturesSection />
        <SocialProof />
        <LandingFAQ />
        <ReadyToPlay />
        <LandingFooter />
      </HomeProvider>
    </main>
  );
}
