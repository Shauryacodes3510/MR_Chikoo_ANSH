"use client";

import { useEffect } from "react";
import {
  APP_HOME_URL,
  OPEN_APP_LABEL,
  isSignupHref,
  readLoggedIn,
} from "@/lib/session";

/**
 * For students who are already logged in to the app:
 * - every "sign up / start free / take the test" link goes straight into the
 *   app instead of the signup page (also links that appear later, e.g. in
 *   the test popup — handled at click time);
 * - CTA labels marked with `data-cta-label` read "Open the app".
 * Guests (and search engines) see the page unchanged.
 */
export default function LoggedInLinks() {
  useEffect(() => {
    if (!readLoggedIn()) return;

    document.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((a) => {
      if (!isSignupHref(a.getAttribute("href"))) return;
      a.setAttribute("href", APP_HOME_URL);
      const label = a.querySelector<HTMLElement>("[data-cta-label]");
      if (label) label.textContent = OPEN_APP_LABEL;
    });

    const onClick = (e: MouseEvent) => {
      const a = (e.target as HTMLElement | null)?.closest?.("a");
      if (a && isSignupHref(a.getAttribute("href"))) {
        a.setAttribute("href", APP_HOME_URL);
      }
    };
    // Capture phase so the href is fixed before the browser follows it.
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}
