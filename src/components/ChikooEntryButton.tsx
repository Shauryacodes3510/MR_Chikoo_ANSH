// Chikoo Talk — P4: Home entry button. Renders NOTHING unless the feature flag is on (hidden for students until P9).
//   enable locally:  localStorage.setItem('chikoo_talk_enabled', '1')   (or build with VITE_CHIKOO_TALK=1)
import * as React from 'react';
import './ChikooTalkPage.css';
import { isChikooTalkEnabled } from '../lib/chikooTalk';

export default function ChikooEntryButton({ onNavigate, label = 'Chikoo se baat karo' }: { onNavigate?: () => void; label?: string }) {
  if (!isChikooTalkEnabled()) return null;
  return (
    <a
      className="ck-entry"
      href="/chikoo"
      onClick={(e) => {
        if (onNavigate) {
          e.preventDefault(); // use your router's navigate('/chikoo') here
          onNavigate();
        }
      }}
    >
      <span aria-hidden="true">🎤</span> {label}
    </a>
  );
}
