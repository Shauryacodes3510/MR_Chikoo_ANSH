import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import './volunteer.css';
import App from './App';
import { initAppPlatform } from '../lib/appPlatform';

// The Android app opens the page with ?source=android.
initAppPlatform();

const root = createRoot(document.getElementById('root')!);

async function start() {
  // Decided when the site is built. A live build does not contain the demo at all.
  const backend = import.meta.env.VITE_VOLUNTEER_MODE === 'demo'
    ? await import('./backend/demo').then((m) => m.demoBackend())
    : (await import('./backend/live')).liveBackend();
  root.render(<StrictMode><MotionConfig reducedMotion="user"><App backend={backend} /></MotionConfig></StrictMode>);
}
start().catch((err) => {
  console.error('[Volunteer] could not start', err);
  root.render(<p style={{ padding: 32, textAlign: 'center', fontFamily: 'sans-serif' }}>The app could not start. Please reload the page.</p>);
});

// Installable app. It keeps only static files: never answers about money.
if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => { void navigator.serviceWorker.register('/volunteer-sw.js', { scope: '/volunteers' }).catch(() => {}); });
}
