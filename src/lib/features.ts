// Rewards (real prizes) stay hidden until the official reward rules are final.
// Before turning this on: publish the rules inside the app and update the privacy policy.
export const REWARDS_ENABLED = false;

// Mr.Chikoo Planner (docs/CHIKOO_PLANNER.md). Until this is on, only admins see it.
// The migration is on the live database (26 Dec 2026). Everyone sees it on localhost and on the Vercel preview site
// (built from the Deployment branch); on the students' sites and in the Android app it stays admins only. Set to true to launch.
export const PLANNER_ENABLED: boolean = import.meta.env.DEV
  || (typeof window !== 'undefined' && window.location.hostname.endsWith('.vercel.app'));
