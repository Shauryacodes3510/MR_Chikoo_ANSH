"use client";

/**
 * Client islands for the home page.
 *
 * `page.tsx` is a server component so every bit of copy is in the first HTML
 * response (search engines + AI crawlers that don't run JS). Only the state
 * that really needs the browser — the test modal and the hero name preview —
 * lives here, shared through a small context.
 */

import { createContext, useCallback, useContext, useState } from "react";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import GiftsMarquee from "@/components/GiftsMarquee";
import HowItWorks from "@/components/HowItWorks";
import FeaturesSection from "@/components/FeaturesSection";
import BottomCTA from "@/components/BottomCTA";
import Footer from "@/components/Footer";
import TestModal from "@/components/TestModal";

const PLAY_STORE =
  "https://play.google.com/store/apps/details?id=com.learn.chikoo&referrer=utm_source%3Dmrchikoo";

interface HomeState {
  previewName: string;
  setPreviewName: (name: string) => void;
  openTest: (initialName?: string) => void;
  explore: () => void;
  getApp: () => void;
}

const HomeContext = createContext<HomeState | null>(null);

function useHome(): HomeState {
  const ctx = useContext(HomeContext);
  if (!ctx) throw new Error("useHome must be used inside <HomeProvider>");
  return ctx;
}

export function HomeProvider({ children }: { children: React.ReactNode }) {
  const [isTestModalOpen, setIsTestModalOpen] = useState(false);
  const [previewName, setPreviewName] = useState("");

  const openTest = useCallback((initialName?: string) => {
    if (initialName && typeof initialName === "string") {
      setPreviewName(initialName);
    }
    setIsTestModalOpen(true);
  }, []);

  const closeTest = useCallback(() => setIsTestModalOpen(false), []);

  const explore = useCallback(() => {
    const el = document.getElementById("features");
    if (el) el.scrollIntoView({ behavior: "smooth" });
  }, []);

  const getApp = useCallback(() => {
    if (/Android/i.test(navigator.userAgent)) {
      window.location.href = PLAY_STORE;
    } else {
      window.open(PLAY_STORE, "_blank", "noopener");
    }
  }, []);

  return (
    <HomeContext.Provider
      value={{ previewName, setPreviewName, openTest, explore, getApp }}
    >
      {children}
      <TestModal
        isOpen={isTestModalOpen}
        onClose={closeTest}
        initialName={previewName}
        onContinueToApp={explore}
      />
    </HomeContext.Provider>
  );
}

export function HomeNavbar() {
  const { openTest, getApp } = useHome();
  return <Navbar onOpenTest={() => openTest()} onGetApp={getApp} />;
}

export function HomeHero() {
  const { previewName, setPreviewName, openTest } = useHome();
  return (
    <Hero
      previewName={previewName}
      setPreviewName={setPreviewName}
      onOpenTest={openTest}
    />
  );
}

export function HomeGifts() {
  const { openTest } = useHome();
  return <GiftsMarquee onOpenTest={() => openTest()} />;
}

export function HomeHowItWorks() {
  const { openTest } = useHome();
  return <HowItWorks onOpenTest={() => openTest()} />;
}

export function HomeFeatures() {
  const { getApp } = useHome();
  return <FeaturesSection onGetApp={getApp} />;
}

export function HomeBottomCTA() {
  const { explore, getApp } = useHome();
  return <BottomCTA onExplore={explore} onGetApp={getApp} />;
}

export function HomeFooter() {
  const { explore } = useHome();
  return <Footer onExplore={explore} />;
}
