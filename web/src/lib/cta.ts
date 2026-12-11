import { SITE_URL } from "./site";

export type CtaMedium =
  | "home"
  | "home-test"
  | "blog"
  | "compare"
  | "best"
  | "glossary"
  | "landing"
  | "nav"
  | "footer";

export interface SignupUrlInput {
  /** Page type the click came from. */
  medium: CtaMedium;
  /** Page slug, e.g. "how-does-chatgpt-work" or "home". */
  campaign: string;
  /** Optional name typed on the marketing site, prefilled on signup. */
  name?: string;
}

/**
 * Every CTA on mrchikoo.com goes to the app's signup page with UTM tags,
 * so we can see which page produced each signup.
 */
export function signupUrl({ medium, campaign, name }: SignupUrlInput): string {
  const params = new URLSearchParams({
    utm_source: "mrchikoo",
    utm_medium: medium,
    utm_campaign: campaign,
    ref: campaign,
  });
  const trimmed = name?.trim();
  if (trimmed) params.set("name", trimmed.slice(0, 40));
  return `${SITE_URL}/signup?${params.toString()}`;
}
