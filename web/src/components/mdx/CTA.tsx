import { signupUrl, type CtaMedium } from "@/lib/cta";
import { CERT, playUrl } from "@/lib/site";
import type { CtaVariant } from "@/lib/content";

const COPY: Record<CtaVariant, { title: string; text: string; button: string }> = {
  test: {
    title: "Take the free AI test",
    text: `Mr Chikoo's AI test has ${CERT.questions} questions and is free. Any score can get a Chikoo AI certificate for ₹${CERT.price} that shows your AI level (AI Explorer, AI Maker or AI Master).`,
    button: "Start the free test",
  },
  certificate: {
    title: "Get your Chikoo AI certificate",
    text: `Take the free ${CERT.questions}-question AI test and get an independent Chikoo student certificate for ₹${CERT.price} that shows your AI level, with a public verification ID.`,
    button: "Start free",
  },
  app: {
    title: "Learn AI on your phone",
    text: "Short, game-like AI lessons on Android. Start free with the Mr Chikoo app.",
    button: "Get it on Google Play",
  },
};

/**
 * Call-to-action block. `test` / `certificate` go to the app's signup page with
 * UTM tags (medium = content type, campaign = page slug); `app` goes to Google Play.
 */
export default function CTA({
  variant = "test",
  medium,
  campaign,
  title,
  text,
}: {
  variant?: CtaVariant;
  medium: CtaMedium;
  campaign: string;
  title?: string;
  text?: string;
}) {
  const copy = COPY[variant] ?? COPY.test;
  const href = variant === "app" ? playUrl(medium) : signupUrl({ medium, campaign });
  return (
    <aside className="not-prose my-10 rounded-3xl bg-gradient-to-br from-blue-600 to-blue-800 p-8 md:p-10 text-white shadow-xl shadow-blue-600/20">
      <p className="font-heading text-2xl md:text-3xl font-extrabold">{title ?? copy.title}</p>
      <p className="mt-3 max-w-2xl text-blue-50 leading-relaxed">{text ?? copy.text}</p>
      <a
        href={href}
        {...(variant === "app" ? { target: "_blank", rel: "noopener" } : {})}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-bold text-blue-700 shadow-md transition hover:bg-blue-50"
      >
        {variant === "app" ? copy.button : <span data-cta-label>{copy.button}</span>}{" "}
        <span aria-hidden="true">→</span>
      </a>
    </aside>
  );
}
