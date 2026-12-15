// Chikoo Talk — Chat + Voice + Auto-TTS UI (no mascot).
import * as React from 'react';
import './ChikooTalkPage.css';
import {
  hintText, muteButtonLabel, statusText, talkReducer,
  type TalkState,
} from '../lib/chikooTalk';
import { useChikooTalk, type ChikooChatMessage } from '../hooks/useChikooTalk';

function MicIcon({ off }: { off: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0" />
      <path d="M12 18v3" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
}

export interface ChikooTalkViewProps {
  state: TalkState;
  messages: ChikooChatMessage[];
  onToggleMute: () => void;
  onSendText?: (text: string) => void;
  onBack?: () => void;
  testBadge?: string;
  errorText?: string | null;
}

export function ChikooTalkView({
  state,
  messages,
  onToggleMute,
  onSendText,
  onBack,
  testBadge,
  errorText,
}: ChikooTalkViewProps) {
  const [draft, setDraft] = React.useState('');
  const chatEndRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  // keyboard shortcut: M toggles mute (ignored while typing)
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'm' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      onToggleMute();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onToggleMute]);

  const goBack = onBack ?? (() => (window.history.length > 1 ? window.history.back() : window.location.assign('/')));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !onSendText) return;
    setDraft('');
    onSendText(text);
  };

  return (
    <main className="ck-page" data-state={state} aria-label="Chikoo se baat karo">
      <header className="ck-top">
        <button type="button" className="ck-back" onClick={goBack} aria-label="Wapas jao">
          <span aria-hidden="true">←</span> Wapas
        </button>
        {testBadge ? <span className="ck-badge">{testBadge}</span> : <span />}
      </header>

      <section className="ck-stage">
        <div className="ck-status-row">
          <p className="ck-status" role="status" aria-live="polite" style={{ margin: 0 }}>
            <span className="ck-dot" aria-hidden="true" />
            {statusText(state)}
          </p>
          <p className="ck-hint">{hintText(state)}</p>
        </div>

        <div className="ck-chat" aria-label="Chikoo chat messages">
          {messages.length === 0 ? (
            <p className="ck-chat-empty">
              Mic on karke bolo ya neeche type karo — tumhara message chat mein aayega aur Chikoo ka jawab apne aap TTS mein bolega!
            </p>
          ) : (
            messages.map((m) => (
              <div
                key={m.id}
                className={`ck-msg ${m.role === 'user' ? 'ck-msg-user' : 'ck-msg-assistant'}`}
              >
                <span className="ck-msg-role">{m.role === 'user' ? 'Tum' : 'Chikoo'}</span>
                <span>{m.text}</span>
              </div>
            ))
          )}
          <div ref={chatEndRef} />
        </div>

        {errorText && (
          <div className="ck-error" role="alert">
            {errorText}
          </div>
        )}
      </section>

      <footer className="ck-bottom">
        <button
          type="button"
          className="ck-mute"
          onClick={onToggleMute}
          aria-label={muteButtonLabel(state)}
          title={`${muteButtonLabel(state)} (M)`}
        >
          <MicIcon off={state === 'muted'} />
        </button>
        <form className="ck-composer" onSubmit={handleSubmit}>
          <input
            type="text"
            className="ck-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Type karo ya mic se bolo..."
            aria-label="Message Chikoo"
          />
          <button type="submit" className="ck-send" disabled={!draft.trim() || !onSendText}>
            Bhejo
          </button>
        </form>
      </footer>
    </main>
  );
}

function useDemoFlag(): boolean {
  const [demo] = React.useState(() => {
    try {
      return typeof window !== 'undefined' && new URLSearchParams(window.location.search).get('demo') === '1';
    } catch {
      return false;
    }
  });
  return demo;
}

export default function ChikooTalkPage({ onBack }: { onBack?: () => void }) {
  const demo = useDemoFlag();
  const live = useChikooTalk(!demo);
  const [demoState, demoDispatch] = React.useReducer(talkReducer, 'muted' as TalkState);
  const [demoMessages, setDemoMessages] = React.useState<ChikooChatMessage[]>([]);
  const demoToggle = React.useCallback(() => demoDispatch({ type: 'TOGGLE_MUTE' }), []);

  React.useEffect(() => {
    if (!demo) return;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    if (demoState === 'listening') {
      at(1500, () => {
        setDemoMessages((prev) => [...prev, { id: `du-${Date.now()}`, role: 'user', text: 'AI kya hota hai?' }]);
        demoDispatch({ type: 'TURN_SENT' });
      });
    }
    if (demoState === 'thinking') {
      at(1200, () => {
        setDemoMessages((prev) => [
          ...prev,
          { id: `da-${Date.now()}`, role: 'assistant', text: 'Arey bhai, AI robot nahi hota — woh ek smart software hai jo data se seekhta hai!' },
        ]);
        demoDispatch({ type: 'FIRST_AUDIO' });
      });
    }
    if (demoState === 'speaking') {
      at(3000, () => demoDispatch({ type: 'AUDIO_DONE' }));
    }
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [demo, demoState]);

  if (demo) {
    return (
      <ChikooTalkView
        state={demoState}
        messages={demoMessages}
        onToggleMute={demoToggle}
        onSendText={(t) => setDemoMessages((prev) => [...prev, { id: `du-${Date.now()}`, role: 'user', text: t }])}
        onBack={onBack}
        testBadge="Demo"
      />
    );
  }

  return (
    <ChikooTalkView
      state={live.state}
      messages={live.messages}
      onToggleMute={live.onToggleMute}
      onSendText={live.sendText}
      onBack={onBack}
      errorText={live.errorMsg}
    />
  );
}
