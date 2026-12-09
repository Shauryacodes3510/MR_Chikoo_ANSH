import ZonesSection from "@/components/ZonesSection";
import SocialProof from "@/components/SocialProof";
import FAQSection from "@/components/FAQSection";
import {
  HomeProvider,
  HomeNavbar,
  HomeHero,
  HomeGifts,
  HomeHowItWorks,
  HomeFeatures,
  HomeBottomCTA,
  HomeFooter,
} from "@/components/HomeClient";

// Server component: all copy is rendered into the initial HTML.
// Interactive bits (test modal, name preview, app links) are client islands
// from HomeClient.tsx.
export default function Home() {
  return (
    <main className="flex min-h-screen flex-col bg-[#FAFAFA] selection:bg-blue-600/20">
      <HomeProvider>
        <HomeNavbar />
        <HomeHero />
        <HomeGifts />
        <HomeHowItWorks />
        <ZonesSection />
        <HomeFeatures />
        <SocialProof />
        <FAQSection />
        <HomeBottomCTA />
        <HomeFooter />
      </HomeProvider>
    </main>
  );
}
