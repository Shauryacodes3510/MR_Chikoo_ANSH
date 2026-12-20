// Chikoo Talk v3 — Chikoo lives in a room. Every pose is a layer that cross-fades; on top of the
// pose frames, Chikoo breathes, sways, bounces with his own voice, leans in when you talk, and
// mood replies throw an emoji burst + a camera move. Tap him when nobody is talking for a reaction.
import * as React from 'react';
import './ChikooTalkPage.css';
import {
  BLINK_GROUPS, EMOTION_HOLD_MS, MASCOT_FRAMES, MOOD_FX, POKE_MOODS, TALK_ROOM_URL, blinkGroup, blinkUrl, frameUrl,
  hintText, moodBurst, muteButtonLabel, pickFrame, statusText,
  type BlinkPhase, type BurstParticle, type MascotFrame, type PokeMood, type TalkEmotion,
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

// flip-book pairs swap instantly (only the mouth / hand moves); everything else cross-fades
const FLIP = new Set<MascotFrame>(['talk1', 'talk2', 'talk_mid', 'talk_wide', 'talk_oo', 'think1', 'think2']);

// light motes floating in the lamp's cone (scene %), fixed so renders are stable
const MOTES = [
  [22, 22, 0], [30, 30, 1.6], [26, 40, 3.1], [36, 26, 0.8], [19, 34, 2.4],
  [33, 44, 4.0], [28, 18, 5.2], [40, 36, 2.0], [24, 48, 3.6], [35, 52, 1.1],
] as const;

type Burst = { id: number; parts: BurstParticle[] };

export default function ChikooTalkPage({ onBack }: { onBack?: () => void }) {
  const talk = useChikooTalk();
  const { state, micOn, mood, moodSeq, mouthOpen, mouth, caption, errorMsg, getLevels } = talk;
  const reducedMotion = useReducedMotion();
  const [typing, setTyping] = React.useState(false);
  const [draft, setDraft] = React.useState('');
  const [tick, setTick] = React.useState(0);
  const [emotionActive, setEmotionActive] = React.useState(false);
  const [poke, setPoke] = React.useState<PokeMood | null>(null);
  const [bursts, setBursts] = React.useState<Burst[]>([]);
  const [blink, setBlink] = React.useState<BlinkPhase>(0);
  const [oo, setOo] = React.useState(false);

  const pageRef = React.useRef<HTMLElement | null>(null);
  const sceneRef = React.useRef<HTMLDivElement | null>(null);
  const popRef = React.useRef<HTMLDivElement | null>(null);
  const hopRef = React.useRef<HTMLDivElement | null>(null);
  const burstIdRef = React.useRef(0);

  // preload room + every frame so switching never flashes
  React.useEffect(() => {
    const blinks = BLINK_GROUPS.flatMap((g) => [blinkUrl(g, 1), blinkUrl(g, 2)]);
    for (const src of [TALK_ROOM_URL, ...MASCOT_FRAMES.map(frameUrl), ...blinks]) {
      const img = new Image();
      img.src = src;
    }
  }, []);

  React.useEffect(() => {
    if (state !== 'thinking') return;
    const id = window.setInterval(() => setTick((t) => t + 1), 600);
    return () => window.clearInterval(id);
  }, [state]);

  // ---- mood effects ----
  const fireMood = React.useCallback((m: TalkEmotion) => {
    if (reducedMotion || m === 'neutral') return;
    const id = ++burstIdRef.current;
    setBursts((b) => [...b.slice(-2), { id, parts: moodBurst(m) }]);
    window.setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 1700);
    const scene = sceneRef.current;
    if (!scene?.animate) return;
    const cam = MOOD_FX[m].camera;
    if (cam === 'shake') {
      scene.animate(
        [0, -7, 6, -5, 4, -2, 0].map((x, i) => ({ transform: `translate(${x}px, ${i % 2 ? 2 : -2}px)` })),
        { duration: 420, easing: 'ease-out' },
      );
    } else if (cam === 'punch') {
      scene.animate(
        [{ transform: 'scale(1)' }, { transform: 'scale(1.06)', offset: 0.25 }, { transform: 'scale(1)' }],
        { duration: 650, easing: 'cubic-bezier(.2,.9,.3,1)' },
      );
    } else if (cam === 'dip') {
      scene.animate(
        [{ filter: 'brightness(1)' }, { filter: 'brightness(0.82)', offset: 0.3 }, { filter: 'brightness(1)' }],
        { duration: 900 },
      );
    }
  }, [reducedMotion]);

  React.useEffect(() => {
    if (!moodSeq || mood === 'neutral') return;
    setEmotionActive(true);
    fireMood(mood);
    const id = window.setTimeout(() => setEmotionActive(false), EMOTION_HOLD_MS);
    return () => window.clearTimeout(id);
  }, [moodSeq, mood, fireMood]);

  // ---- live levels -> CSS vars, every frame, no React re-render ----
  React.useEffect(() => {
    const page = pageRef.current;
    if (!page || reducedMotion) return;
    let raf = 0;
    let voice = 0;
    let mic = 0;
    const loop = () => {
      const l = getLevels();
      voice += (l.voice - voice) * (l.voice > voice ? 0.55 : 0.18); // fast attack, slow release
      mic += (l.mic - mic) * (l.mic > mic ? 0.4 : 0.1);
      page.style.setProperty('--ck-lvl', voice.toFixed(3));
      page.style.setProperty('--ck-mic', mic.toFixed(3));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [getLevels, reducedMotion]);

  // parallax: the room drifts against the pointer, Chikoo with it (desktop; phones get the idle drift)
  React.useEffect(() => {
    const page = pageRef.current;
    if (!page || reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const r = page.getBoundingClientRect();
      page.style.setProperty('--ck-px', (((e.clientX - r.left) / r.width) * 2 - 1).toFixed(3));
      page.style.setProperty('--ck-py', (((e.clientY - r.top) / r.height) * 2 - 1).toFixed(3));
    };
    page.addEventListener('pointermove', onMove);
    return () => page.removeEventListener('pointermove', onMove);
  }, [reducedMotion]);

  // idle life: every few seconds while nobody talks, a little hop
  React.useEffect(() => {
    if (reducedMotion || (state !== 'muted' && state !== 'listening')) return;
    let id = 0;
    const schedule = () => {
      id = window.setTimeout(() => {
        hopRef.current?.animate?.(
          [
            { transform: 'translateY(0) scale(1,1)' },
            { transform: 'translateY(0) scale(1.05,0.95)', offset: 0.15 },
            { transform: 'translateY(-14px) scale(0.97,1.03)', offset: 0.45 },
            { transform: 'translateY(0) scale(1.04,0.96)', offset: 0.75 },
            { transform: 'translateY(0) scale(1,1)' },
          ],
          { duration: 620, easing: 'ease-in-out' },
        );
        schedule();
      }, 6000 + Math.random() * 5000);
    };
    schedule();
    return () => window.clearTimeout(id);
  }, [state, reducedMotion]);

  // each time the mouth opens to level 2, sometimes make it a round "oo" instead (feels like real words)
  const prevMouthRef = React.useRef(mouth);
  React.useEffect(() => {
    if (mouth === 2 && prevMouthRef.current < 2) setOo(Math.random() < 0.3);
    prevMouthRef.current = mouth;
  }, [mouth]);

  // blink: open -> half -> shut -> half -> open, every 2-5.5s, sometimes a double blink
  React.useEffect(() => {
    if (reducedMotion) return;
    const timers: number[] = [];
    const at = (ms: number, fn: () => void) => timers.push(window.setTimeout(fn, ms));
    const once = (t0: number) => {
      at(t0, () => setBlink(1));
      at(t0 + 45, () => setBlink(2));
      at(t0 + 135, () => setBlink(1));
      at(t0 + 185, () => setBlink(0));
      return t0 + 185;
    };
    const schedule = () => {
      const wait = 2000 + Math.random() * 3500;
      let end = once(wait);
      if (Math.random() < 0.2) end = once(end + 110);
      at(end + 20, schedule);
    };
    schedule();
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [reducedMotion]);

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

  const idleNow = state === 'muted' || state === 'listening';
  const frame: MascotFrame = poke && idleNow
    ? poke
    : pickFrame({ state, emotion: mood, emotionActive, mouthOpen, mouth, oo, tick, reducedMotion });
  const eyes = blink ? blinkGroup(frame) : null;

  // squash-and-stretch whenever Chikoo changes pose (not on lip-flap)
  const prevFrameRef = React.useRef<MascotFrame>(frame);
  // lip-flap / thinking flip-book swaps instantly; every other change cross-fades
  const instant = reducedMotion || (FLIP.has(frame) && FLIP.has(prevFrameRef.current));
  React.useEffect(() => {
    const prev = prevFrameRef.current;
    prevFrameRef.current = frame;
    if (prev === frame || reducedMotion) return;
    if (FLIP.has(prev) && FLIP.has(frame) && prev.slice(0, 4) === frame.slice(0, 4)) return;
    popRef.current?.animate?.(
      [
        { transform: 'scale(1.06, 0.94)' },
        { transform: 'scale(0.97, 1.04)', offset: 0.45 },
        { transform: 'scale(1, 1)' },
      ],
      { duration: 380, easing: 'cubic-bezier(.3,1.4,.5,1)' },
    );
  }, [frame, reducedMotion]);

  const pokeTimerRef = React.useRef(0);
  React.useEffect(() => () => window.clearTimeout(pokeTimerRef.current), []);
  const goBack = onBack ?? (() => (window.history.length > 1 ? window.history.back() : window.location.assign('/')));
  const canStop = state === 'thinking' || state === 'speaking';

  const onChikooTap = () => {
    if (canStop) {
      talk.interrupt();
      return;
    }
    const pool = POKE_MOODS.filter((m) => m !== poke);
    const m = pool[Math.floor(Math.random() * pool.length)];
    setPoke(m);
    fireMood(m);
    window.clearTimeout(pokeTimerRef.current);
    pokeTimerRef.current = window.setTimeout(() => setPoke(null), 1300);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const t = draft.trim();
    if (!t) return;
    setDraft('');
    talk.sendText(t);
  };

  return (
    <main
      ref={pageRef}
      className="ck-page"
      data-state={state}
      data-typing={typing}
      data-rm={reducedMotion}
      aria-label="Chikoo se baat karo"
    >
      {/* ---- the room (decorative) ---- */}
      <div className="ck-scene-wrap" aria-hidden="true">
        <div className="ck-scene" ref={sceneRef}>
          <div className="ck-room" style={{ backgroundImage: `url(${TALK_ROOM_URL})` }} />
          <div className="ck-lamp-glow" />
          <div className="ck-motes">
            {MOTES.map(([x, y, d], i) => (
              <span key={i} style={{ left: `${x}%`, top: `${y}%`, animationDelay: `${-d}s` }} />
            ))}
          </div>
          <div className="ck-spot" />
          <div className="ck-shadow" />

          <div className="ck-chikoo">
            <div className="ck-enter">
              <div className="ck-hop" ref={hopRef}>
                <div className="ck-lean">
                  <div className="ck-voice">
                    <div className="ck-breathe">
                      <div className={`ck-pop${instant ? ' instant' : ''}`} ref={popRef}>
                        {MASCOT_FRAMES.map((f) => (
                          <img
                            key={f}
                            className={`ck-frame${f === frame ? ' on' : ''}`}
                            src={frameUrl(f)}
                            alt=""
                            draggable={false}
                            decoding="async"
                          />
                        ))}
                        {BLINK_GROUPS.flatMap((g) => ([1, 2] as const).map((ph) => (
                          <img
                            key={`${g}-${ph}`}
                            className={`ck-lid${eyes === g && blink === ph ? ' on' : ''}`}
                            src={blinkUrl(g, ph)}
                            alt=""
                            draggable={false}
                            decoding="async"
                          />
                        )))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="ck-think-fx">
              <span>?</span><span>?</span><span>?</span>
            </div>
            <div className="ck-bursts">
              {bursts.map((b) => (
                <div key={b.id} className="ck-burst">
                  {b.parts.map((p, i) => (
                    <span
                      key={i}
                      style={{
                        '--dx': `${p.dx}px`, '--dy': `${p.dy}px`, '--rot': `${p.rot}deg`,
                        animationDelay: `${p.delay}ms`, fontSize: `${p.size}px`,
                      } as React.CSSProperties}
                    >
                      {p.glyph}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* tap target over Chikoo: stop him while he talks, poke him otherwise */}
      <button
        type="button"
        className="ck-mascot-btn"
        onClick={onChikooTap}
        aria-label={canStop ? 'Chikoo ko roko' : 'Chikoo ko tap karo'}
      />

      <header className="ck-top">
        <button type="button" className="ck-back" onClick={goBack} aria-label="Wapas jao">
          <span aria-hidden="true">←</span> Wapas
        </button>
        <p className="ck-status" role="status" aria-live="polite">
          <span className="ck-dot" aria-hidden="true" />
          {statusText(state)}
        </p>
      </header>

      <section className="ck-bubble-zone">
        <div className={`ck-bubble${caption?.reply ? ' has-reply' : ''}`} aria-live="polite" key={caption?.reply || state}>
          {state === 'thinking' ? (
            <p className="ck-dots" aria-label="Soch raha hoon"><i /><i /><i /></p>
          ) : caption ? (
            <>
              {caption.heard && <p className="ck-heard">Tune bola: “{caption.heard}”</p>}
              {caption.reply && <p className="ck-reply">{caption.reply}</p>}
              <p className="ck-hint ck-hint-small">{hintText(state)}</p>
            </>
          ) : (
            <p className="ck-hint">{hintText(state)}</p>
          )}
        </div>
        {errorMsg && <div className="ck-error" role="alert">{errorMsg}</div>}
      </section>

      <footer className="ck-bottom">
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
          <span className="ck-mic-wrap">
            <span className="ck-mic-ring" aria-hidden="true" />
            <span className="ck-mic-ring r2" aria-hidden="true" />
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
          </span>
          <span className="ck-small-btn ck-spacer" aria-hidden="true" />
        </div>
      </footer>
    </main>
  );
}
