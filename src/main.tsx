import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import { MotionConfig } from 'framer-motion';
import App from './App.tsx';
import VerifyCertificatePage from './components/certificate/VerifyCertificatePage';
import './index.css';
import { initAppPlatform } from './lib/appPlatform';
import { initPerfMode } from './lib/perfMode';
import { initSignupAttribution } from './lib/signupAttribution';
import { syncRobotsMeta } from './lib/robotsMeta';
import { redirectWebSignupToMainSite } from './lib/mainSite';
import { installGooglePlayAutoVerify } from './lib/certificate';

// Android app: remember ?source=android (survives the Google login redirect) before anything else runs
initAppPlatform();
// html.perf-lite / html.perf-reduced (phones, Android app, weak hardware, reduced motion). Needs the app source above.
initPerfMode();
// Web browsers on learn.mrchikoo.com: signup / login / test happen on mrchikoo.com.
redirectWebSignupToMainSite();
// Marketing CTA params (utm_*, ref, name) -> localStorage, first-touch. Never touches ?source / chikoo_app_source.
initSignupAttribution();
// Default noindex; only exactly /signup becomes index,follow (/verify/* stays noindex)
syncRobotsMeta();
installGooglePlayAutoVerify();

// Diagnostic: Intercept React duplicate key warnings safely
if (import.meta.env.DEV) {
  const originalConsoleError = console.error.bind(console);
  console.error = (...args: any[]) => {
    if (
      typeof args[0] === "string" &&
      args[0].includes("Encountered two children with the same key")
    ) {
      (window as any).__CHIKOO_DUPLICATE_KEY__ = {
        message: args[0],
        key: args[1],
        allArgs: args,
        stack: new Error().stack,
        timestamp: performance.now(),
        route: window.location.href
      };
      debugger;
    }
    originalConsoleError(...args);
  };
}

// Safely suppress harmless Vite HMR WebSocket notices in embedded environment
if (typeof window !== 'undefined') {
  window.addEventListener('unhandledrejection', (event) => {
    const reason = event?.reason?.message || String(event?.reason || '');
    if (
      reason.includes('WebSocket closed without opened') ||
      reason.includes('failed to connect to websocket') ||
      reason.includes('WebSocket')
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  });

  window.addEventListener('error', (event) => {
    const msg = event?.message || '';
    if (
      msg.includes('WebSocket closed without opened') ||
      msg.includes('failed to connect to websocket')
    ) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  });
}

// Register the offline service worker only in production, unregister in development
if ('serviceWorker' in navigator && typeof window !== 'undefined') {
  if ((import.meta as any).env?.DEV) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      for (const registration of registrations) {
        registration.unregister();
        console.log('[Service Worker] Unregistered in development mode:', registration);
      }
    });
  } else {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('[Service Worker] Registered successfully with scope:', registration.scope);
        })
        .catch((error) => {
          console.error('[Service Worker] Registration failed:', error);
        });
    });
  }
}

// Public certificate check page: /verify/<CODE> (no app, no login needed)
const verifyMatch =
  typeof window !== 'undefined'
    ? window.location.pathname.match(/^\/verify\/([A-Za-z0-9-]{6,40})\/?$/)
    : null;

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      {verifyMatch ? <VerifyCertificatePage code={verifyMatch[1]} /> : <App />}
    </MotionConfig>
  </StrictMode>,
);
