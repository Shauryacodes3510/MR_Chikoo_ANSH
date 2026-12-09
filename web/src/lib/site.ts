/**
 * Single source of truth for brand + URL facts on mrchikoo.com.
 * Keep these identical everywhere (site, schema, llms.txt, Play Store, socials)
 * so search and answer engines see one consistent "Mr Chikoo" entity.
 */

export const SITE_URL = "https://mrchikoo.com";
export const APP_URL = "https://learn.mrchikoo.com";

export const PLAY_PACKAGE = "com.learn.chikoo";
export const PLAY_URL = `https://play.google.com/store/apps/details?id=${PLAY_PACKAGE}`;

/** Play Store link with an install referrer so installs can be traced to a page. */
export function playUrl(medium = "home"): string {
  const referrer = encodeURIComponent(
    `utm_source=mrchikoo&utm_medium=${medium}`,
  );
  return `${PLAY_URL}&referrer=${referrer}`;
}

export const BRAND = {
  /** Brand name used in text. */
  name: "Mr Chikoo",
  /** App name as listed on Google Play. */
  appName: "Mr.Chikoo - Learn AI",
  // TODO(ansh): confirm the registered company / legal name.
  legalName: "Chikoo AI Learning Labs",
  oneLiner:
    "Mr Chikoo is a gamified AI-learning app for students in India. Take a free 15-question AI test, learn AI through short game-like lessons, and get a verified Chikoo AI certificate for ₹9 when you score 80% or more.",
  logo: `${SITE_URL}/assets/chikoo-logo.svg`,
  // TODO(ansh): confirm the support email domain (chikoo.ai is used in the app — is it owned?).
  email: "support@chikoo.ai",
  // TODO(ansh): city / country of the company.
  city: "",
  country: "IN",
  // TODO(ansh): founder name(s) + LinkedIn URLs for Person schema and /about.
  founders: [] as { name: string; url?: string }[],
} as const;

/**
 * Official profiles for Organization `sameAs`. Only add real, brand-owned profiles.
 * TODO(ansh): add brand Instagram, YouTube, LinkedIn page, X. The Instagram link
 * currently in the footer looks like a personal account — confirm before listing it here.
 */
export const SOCIAL_LINKS: string[] = [PLAY_URL];

/** Shared certificate facts — keep in sync with the app. */
export const CERT = {
  price: 9,
  currency: "INR",
  questions: 15,
  passPercent: 80,
  passCount: 12,
} as const;
