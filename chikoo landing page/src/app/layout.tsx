import type { Metadata } from "next";
import { Inter, Quicksand, Dancing_Script } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import IconSprite from "@/components/IconSprite";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin"],
});

const dancingScript = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mr Chikoo | Master AI · Win Real Prizes · Get Certified",
  description: "Take the 15-question AI test, score 80%+, claim your verified student AI certificate for ₹9, and get a chance to win MacBook Neo, iPad & AI subscriptions!",
  icons: {
    icon: "/assets/chikoo-logo.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${quicksand.variable} ${dancingScript.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans text-slate-800 bg-[#FAFAFA]">
        <IconSprite />
        <Script
          src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"
          strategy="afterInteractive"
        />
        {children}
      </body>
    </html>
  );
}
