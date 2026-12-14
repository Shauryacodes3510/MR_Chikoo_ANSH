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

    // Home page: open the app directly (middleware.ts does this on the server;
    // this covers a cached copy of the page). Same exceptions as middleware.ts.
    const { pathname, search, hash } = window.location;
    const params = new URLSearchParams(search);
    if (
      pathname === "/" &&
      !params.has("home") &&
      !params.has("code") &&
      params.get("from") !== "learn" &&
      !/access_token|refresh_token|error_description/.test(hash)
    ) {
      params.set("from", "main");
      window.location.replace(`${APP_HOME_URL}?${params.toString()}`);
      return;
    }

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
