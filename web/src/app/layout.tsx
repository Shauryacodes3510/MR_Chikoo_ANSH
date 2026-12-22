import type { Metadata } from "next";
import { Inter, Quicksand, Dancing_Script, M_PLUS_Rounded_1c } from "next/font/google";
import "./globals.css";
import IconSprite from "@/components/IconSprite";
import JsonLd from "@/components/JsonLd";
import Analytics from "@/components/Analytics";
import LoggedInLinks from "@/components/LoggedInLinks";
import { BRAND, SITE_URL, SOCIAL_LINKS } from "@/lib/site";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

const quicksand = Quicksand({
  variable: "--font-quicksand",
  subsets: ["latin"],
  display: "swap",
});

const dancingScript = Dancing_Script({
  variable: "--font-dancing",
  subsets: ["latin"],
  display: "swap",
});

const rounded = M_PLUS_Rounded_1c({
  variable: "--font-mplus-rounded",
  subsets: ["latin"],
  weight: ["500", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Mr Chikoo — Learn AI with Games, Take a Free AI Test & Get Certified",
  description:
    "Learn AI in short game-like lessons, take the free 15-question AI test, see your AI level and get a verified Chikoo AI certificate for ₹9.",
};

// Site-wide entity schema. No AggregateRating / Review (honesty rule 4).
const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: BRAND.name,
  legalName: BRAND.legalName,
  url: SITE_URL,
  logo: BRAND.logo,
  description: BRAND.oneLiner,
  email: BRAND.email,
  sameAs: SOCIAL_LINKS,
};

const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: BRAND.name,
  url: SITE_URL,
  inLanguage: "en-IN",
  publisher: { "@id": `${SITE_URL}/#organization` },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en-IN"
      className={`${inter.variable} ${quicksand.variable} ${dancingScript.variable} ${rounded.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col font-sans text-slate-800 bg-[#FAFAFA]">
        <IconSprite />
        <JsonLd data={[organizationSchema, websiteSchema]} />
        {children}
        <Analytics />
        <LoggedInLinks />
      </body>
    </html>
  );
}
