import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/**
 * Shared page chrome for content routes (blog, compare, best, glossary):
 * the same Navbar + Footer as the home page, with the page slug as the
 * UTM campaign on their CTAs.
 */
export default function SiteChrome({
  children,
  campaign = "content",
}: {
  children: ReactNode;
  /** Page slug for the "Start free" UTM campaign. */
  campaign?: string;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-[#FAFAFA]">
      <Navbar campaign={campaign} />
      {/* Navbar is fixed; push content below it. */}
      <main className="flex-1 pt-20">{children}</main>
      <Footer campaign={campaign} />
    </div>
  );
}
