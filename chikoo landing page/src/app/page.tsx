"use client";

import { useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import GiftsMarquee from "@/components/GiftsMarquee";
import HowItWorks from "@/components/HowItWorks";
import ZonesSection from "@/components/ZonesSection";
import FeaturesSection from "@/components/FeaturesSection";
import SocialProof from "@/components/SocialProof";
import FAQSection from "@/components/FAQSection";
import BottomCTA from "@/components/BottomCTA";
import Footer from "@/components/Footer";
import TestModal from "@/components/TestModal";

export default function Home() {
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [previewName, setPreviewName] = useState("");

  const handleOpenTest = (initialName?: string) => {
    if (initialName && typeof initialName === "string") {
      setPreviewName(initialName);
    }
    setIsTestModalOpen(true);
  };

  const handleCloseTest = () => {
    setIsTestModalOpen(false);
  };

  const handleExplore = () => {
    const el = document.getElementById("features");
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  const handleGetApp = () => {
    const PLAY_STORE =
      "https://play.google.com/store/apps/details?id=com.learn.chikoo&referrer=utm_source%3Dmrchikoo";
    if (typeof window !== "undefined") {
      if (/Android/i.test(navigator.userAgent)) {
        window.location.href = PLAY_STORE;
      } else {
        window.open(PLAY_STORE, "_blank", "noopener");
      }
    }
  };

  return (
    <main className="flex min-h-screen flex-col bg-[#FAFAFA] selection:bg-blue-600/20">
      <Navbar
        onOpenTest={() => handleOpenTest()}
        onGetApp={handleGetApp}
      />

      <Hero
        previewName={previewName}
        setPreviewName={setPreviewName}
        onOpenTest={handleOpenTest}
      />

      <GiftsMarquee onOpenTest={() => handleOpenTest()} />

      <HowItWorks onOpenTest={() => handleOpenTest()} />

      <ZonesSection />

      <FeaturesSection onGetApp={handleGetApp} />

      <SocialProof />

      <FAQSection />

      <BottomCTA onExplore={handleExplore} onGetApp={handleGetApp} />

      <Footer onExplore={handleExplore} />

      <TestModal
        isOpen={isTestModalOpen}
        onClose={handleCloseTest}
        initialName={previewName}
        onContinueToApp={handleExplore}
      />
    </main>
  );
}
