import { useEffect } from 'react';
import { WEBSITE_HOME_URL } from '../lib/mainSite';

/** Blank page that leaves the app for the website's home page (a real page load, not in-app navigation). */
export default function GoToWebsite({ ready }: { ready: boolean }) {
  useEffect(() => {
    // `replace`, so the browser's Back button does not return to this blank page.
    if (ready) window.location.replace(WEBSITE_HOME_URL);
  }, [ready]);
  return <div className="fixed inset-0 w-full h-full bg-[#FCFDFE]" />;
}
