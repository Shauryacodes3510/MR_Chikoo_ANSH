"use client";

/**
 * Client islands for the home page.
 *
 * `page.tsx` is a server component so every bit of copy is in the first HTML
 * response (search engines + AI crawlers that don't run JS). Every "take the
 * test" CTA goes straight to signup on mrchikoo.com (lib/cta.ts), where signup,
 * onboarding and the real test happen.
 */

import Hero from "@/components/Hero";
import GiftsMarquee from "@/components/GiftsMarquee";
import { signupUrl } from "@/lib/cta";

export function HomeProvider({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

export function HomeHero() {
  return <Hero />;
}

export function HomeGifts() {
  return (
    <GiftsMarquee
      onOpenTest={() => {
        window.location.href = signupUrl({ medium: "home-test", campaign: "gifts" });
      }}
    />
  );
}
