"use client";

import { useSyncExternalStore } from "react";
import { readLoggedIn } from "@/lib/session";

// The cookie only changes when the student logs in/out in the app (another
// site), so there is nothing to subscribe to while this page is open.
const subscribe = () => () => {};

/**
 * True when the shared "logged in" cookie from the app is present.
 * Always false on the server (and during hydration), so the HTML that
 * search engines get is the normal guest page.
 */
export function useLoggedIn(): boolean {
  return useSyncExternalStore(subscribe, readLoggedIn, () => false);
}
