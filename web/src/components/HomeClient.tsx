"use client";

/**
 * Client islands for the home page.
 *
 * `page.tsx` is a server component so every bit of copy is in the first HTML
 * response (search engines + AI crawlers that don't run JS). Only the state
 * that really needs the browser — the test modal and the hero name preview —
 * lives here, shared through a small context. All signup / Get-App CTAs are
 * plain links (see lib/cta.ts and lib/site.ts) and live in server components.
 */

import { createContext, useCallback, useContext, useState } from "react";
import Hero from "@/components/Hero";
import GiftsMarquee from "@/components/GiftsMarquee";
import TestModal from "@/components/TestModal";

interface HomeState {
  previewName: string;
  setPreviewName: (name: string) => void;
  openTest: (initialName?: string) => void;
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

  return (
    <HomeContext.Provider value={{ previewName, setPreviewName, openTest }}>
      {children}
      {/* The teaser test; its "Continue to Mr Chikoo" button links to signup with the typed name. */}
      <TestModal
        isOpen={isTestModalOpen}
        onClose={closeTest}
        initialName={previewName}
      />
    </HomeContext.Provider>
  );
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
