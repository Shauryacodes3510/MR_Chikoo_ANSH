// Chikoo Talk v2 — full-screen talking Chikoo. Mascot + caption + mic. No chat log.
import * as React from 'react';
import './ChikooTalkPage.css';
import {
  EMOTION_HOLD_MS, MASCOT_FRAMES, frameUrl, hintText, muteButtonLabel, pickFrame, statusText,
} from '../lib/chikooTalk';
import { useChikooTalk } from '../hooks/useChikooTalk';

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

function KeyboardIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      <rect x="2" y="6" width="20" height="12" rx="2" />
      <path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M7 14h10" />
    </svg>
  );
}

function useReducedMotion(): boolean {
  const [r, setR] = React.useState(false);
  React.useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    setR(mq.matches);
    const on = () => setR(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return r;
}

export function formatTimeLeft(sec: number): string {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export default function ChikooTalkPage({ onBack }: { onBack?: () => void }) {
  const talk = useChikooTalk();
  const { state, micOn, mood, moodSeq, mouthOpen, caption, errorMsg, timeLeftSec, timeUp } = talk;
  const reducedMotion = useReducedMotion();
  const [typing, setTyping] = React.useState(false);
  const [draft, setDraft] = React.useState('');
  const [tick, setTick] = React.useState(0);
  const [emotionActive, setEmotionActive] = React.useState(false);

  // preload every frame so switching never flashes
  React.useEffect(() => {
    for (const f of MASCOT_FRAMES) {
      const img = new Image();
      img.src = frameUrl(f);
    }
  }, []);

  React.useEffect(() => {
    if (state !== 'thinking') return;
    const id = window.setInterval(() => setTick((t) => t + 1), 600);
    return () => window.clearInterval(id);
  }, [state]);

  React.useEffect(() => {
    if (!moodSeq || mood === 'neutral') return;
    setEmotionActive(true);
    const id = window.setTimeout(() => setEmotionActive(false), EMOTION_HOLD_MS);
    return () => window.clearTimeout(id);
  }, [moodSeq, mood]);

  // M = mic on/off (not while typing)
  const { toggleMic } = talk;
  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'm' || e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
      toggleMic();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleMic]);

  const frame = pickFrame({ state, emotion: mood, emotionActive, mouthOpen, tick, reducedMotion });
  const goBack = onBack ?? (() => (window.history.length > 1 ? window.history.back() : window.location.assign('/')));
  const canStop = state === 'thinking' || state === 'speaking';

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    setDraft('');
    talk.sendText(t);
  };

  return (
    <main className="ck-page" data-state={state} data-typing={typing} aria-label="Chikoo se baat karo">
      <header className="ck-top">
        <button type="button" className="ck-back" onClick={goBack} aria-label="Wapas jao">
          <span aria-hidden="true">←</span> Wapas
        </button>
        <p className="ck-status" role="status" aria-live="polite">
          <span className="ck-dot" aria-hidden="true" />
          {timeUp ? 'Aaj ka time khatam' : statusText(state)}
        </p>
        {timeLeftSec !== null && (
          <p
            className={`ck-timer${timeLeftSec <= 60 ? ' ck-timer-low' : ''}`}
            aria-label={`Aaj ka baaki time ${formatTimeLeft(timeLeftSec)} minute`}
          >
            <span aria-hidden="true">⏱</span> {formatTimeLeft(timeLeftSec)}
          </p>
        )}
      </header>

      <section className="ck-stage">
        <button
          type="button"
          className="ck-mascot-btn"
          onClick={talk.interrupt}
          disabled={!canStop}
          aria-label={canStop ? 'Chikoo ko roko' : 'Chikoo'}
        >
          <img className="ck-mascot" src={frameUrl(frame)} alt="" draggable={false} />
        </button>

        <div className="ck-caption" aria-live="polite">
          {caption ? (
            <>
              {caption.heard && <p className="ck-heard">Tune bola: “{caption.heard}”</p>}
              {caption.reply && <p className="ck-reply">{caption.reply}</p>}
            </>
          ) : (
            <p className="ck-hint">{hintText(state)}</p>
          )}
          {caption && <p className="ck-hint ck-hint-small">{hintText(state)}</p>}
        </div>

        {errorMsg && <div className="ck-error" role="alert">{errorMsg}</div>}
      </section>

      <footer className="ck-bottom">
        {timeUp ? (
          <div className="ck-timeup" role="status">
            <p className="ck-timeup-title">Aaj ke 10 minute khatam! 🎉</p>
            <p className="ck-timeup-text">Kal phir aana. Tab tak jo seekha, uski practice kar.</p>
            <button type="button" className="ck-send" onClick={goBack}>Wapas jao</button>
          </div>
        ) : (
        <>
        {typing && (
          <form className="ck-composer" onSubmit={submit}>
            <input
              type="text"
              className="ck-input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Chikoo se puchh..."
              aria-label="Chikoo ko likh ke puchho"
              maxLength={400}
              autoFocus
            />
            <button type="submit" className="ck-send" disabled={!draft.trim()}>Bhej</button>
          </form>
        )}
        <div className="ck-controls">
          <button
            type="button"
            className="ck-small-btn"
            onClick={() => setTyping((v) => !v)}
            aria-pressed={typing}
            aria-label={typing ? 'Typing band karo' : 'Type karke puchho'}
          >
            <KeyboardIcon />
          </button>
          <button
            type="button"
            className={`ck-mute${micOn ? ' ck-mute-on' : ''}`}
            onClick={toggleMic}
            aria-pressed={micOn}
            aria-label={muteButtonLabel(micOn)}
            title={`${muteButtonLabel(micOn)} (M)`}
          >
            <MicIcon off={!micOn} />
          </button>
          <span className="ck-small-btn ck-spacer" aria-hidden="true" />
        </div>
        </>
        )}
      </footer>
    </main>
  );
}
