// Chikoo Talk v2 — live voice loop.
// Mic is read through Web Audio (not MediaRecorder): we keep ~0.5s of audio from BEFORE the student
// starts talking, so the first word is never cut, and we send a plain WAV the server can check.
// Chikoo's voice comes back as streamed PCM and is played chunk by chunk as it arrives.
import * as React from 'react';
import { supabase } from '../lib/supabase';
import {
  downsample, encodeWav, pcm16ToFloat, rms, talkReducer,
  type TalkEmotion, type TalkState,
} from '../lib/chikooTalk';

const FRAME = 2048; // ScriptProcessor buffer (~43ms @48k)
const PRE_ROLL_MS = 500; // audio kept from before a normal start of speech
const BARGE_PRE_ROLL_MS = 1500; // on interrupt we only notice after a few words, so keep more
const START_VOICED_MS = 120; // voice must last this long to count as "started talking"
const END_SILENCE_MS = 850; // this much quiet = student finished
const MIN_SPEECH_MS = 350;
const MAX_UTTERANCE_MS = 15000;
const BARGE_HOLD_MS = 300; // this much loud voice (short word gaps allowed) while Chikoo talks = interrupt
const SEND_RATE = 16000;
const HISTORY_ITEMS = 12;

type History = { role: 'student' | 'chikoo'; text: string }[];

export interface Caption {
  heard: string;
  reply: string;
}

export interface UseChikooTalkResult {
  state: TalkState;
  micOn: boolean;
  mood: TalkEmotion;
  moodSeq: number;
  mouthOpen: boolean;
  caption: Caption | null;
  errorMsg: string | null;
  /** Talk time left today in seconds (null until known). */
  timeLeftSec: number | null;
  /** Today's talk time is used up: mic and typing are locked until tomorrow. */
  timeUp: boolean;
  toggleMic: () => void;
  interrupt: () => void;
  sendText: (text: string) => void;
}

async function authHeaders(): Promise<Record<string, string>> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) return { Authorization: `Bearer ${session.access_token}` };
  } catch {
    /* guest */
  }
  return {};
}

const dec = (s: string | null) => {
  try {
    return s ? decodeURIComponent(s) : '';
  } catch {
    return '';
  }
};

export function useChikooTalk(): UseChikooTalkResult {
  const [state, dispatch] = React.useReducer(talkReducer, 'muted' as TalkState);
  const [mood, setMood] = React.useState<TalkEmotion>('neutral');
  const [moodSeq, setMoodSeq] = React.useState(0);
  const [mouthOpen, setMouthOpen] = React.useState(false);
  const [caption, setCaption] = React.useState<Caption | null>(null);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [timeLeftSec, setTimeLeftSec] = React.useState<number | null>(null);
  const [timeUp, setTimeUp] = React.useState(false);
  const timeUpRef = React.useRef(false);

  const stateRef = React.useRef<TalkState>(state);
  stateRef.current = state;
  const [micOn, setMicOnState] = React.useState(false);
  const micOnRef = React.useRef(false);
  const setMicOn = React.useCallback((v: boolean) => {
    micOnRef.current = v;
    setMicOnState(v);
  }, []);

  const ctxRef = React.useRef<AudioContext | null>(null);
  const outRef = React.useRef<{ gain: GainNode; analyser: AnalyserNode } | null>(null);
  const micRef = React.useRef<{ stream: MediaStream; src: MediaStreamAudioSourceNode; proc: ScriptProcessorNode; sink: GainNode } | null>(null);
  const historyRef = React.useRef<History>([]);

  // VAD
  const noiseRef = React.useRef(0.01);
  const preRollRef = React.useRef<Float32Array[]>([]);
  const uttRef = React.useRef<Float32Array[] | null>(null);
  const voicedMsRef = React.useRef(0);
  const uttStartRef = React.useRef(0);
  const lastVoiceRef = React.useRef(0);
  const bargeMsRef = React.useRef(0);

  // playback
  const epochRef = React.useRef(0);
  const abortRef = React.useRef<AbortController | null>(null);
  const sourcesRef = React.useRef<AudioBufferSourceNode[]>([]);
  const doneTimerRef = React.useRef<number | null>(null);

  const ensureCtx = React.useCallback((): AudioContext | null => {
    if (ctxRef.current && ctxRef.current.state !== 'closed') return ctxRef.current;
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    if (!AC) return null;
    const ctx: AudioContext = new AC();
    const gain = ctx.createGain();
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 512;
    gain.connect(analyser);
    analyser.connect(ctx.destination);
    ctxRef.current = ctx;
    outRef.current = { gain, analyser };
    return ctx;
  }, []);

  /** Stop Chikoo: cancel the request and silence everything already scheduled. */
  const stopVoice = React.useCallback(() => {
    epochRef.current += 1;
    bargeMsRef.current = 0;
    abortRef.current?.abort();
    abortRef.current = null;
    if (doneTimerRef.current !== null) {
      window.clearTimeout(doneTimerRef.current);
      doneTimerRef.current = null;
    }
    for (const s of sourcesRef.current) {
      try {
        s.stop();
      } catch {
        /* already stopped */
      }
    }
    sourcesRef.current = [];
  }, []);

  const runTurn = React.useCallback(async (payload: { wav: Blob } | { text: string }) => {
    stopVoice();
    const epoch = epochRef.current;
    const ac = new AbortController();
    abortRef.current = ac;
    const ctx = ensureCtx();
    const out = outRef.current;
    if (!ctx || !out) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});

    const form = new FormData();
    if ('wav' in payload) form.append('audio', payload.wav, 'utterance.wav');
    else form.append('text', payload.text);
    form.append('history', JSON.stringify(historyRef.current));

    const alive = () => epoch === epochRef.current && !ac.signal.aborted;
    try {
      const res = await fetch('/api/chikoo/talk', { method: 'POST', headers: await authHeaders(), body: form, signal: ac.signal });
      if (!alive()) return;
      if (!res.ok || !res.body) {
        let msg = '';
        let body: any = null;
        try {
          body = await res.json();
          msg = body?.error || '';
        } catch {
          /* not json */
        }
        if (res.status === 429 && body?.timeUp) {
          setTimeLeftSec(0);
          timeUpRef.current = true;
          setTimeUp(true);
          setErrorMsg(null);
          dispatch({ type: 'ERROR', mic: false });
          return;
        }
        setErrorMsg(res.status === 429 ? msg || 'Thoda ruk ja, bahut baatein ho gayi.' : `Chikoo se baat nahi ho paayi (${res.status}${msg ? `: ${msg}` : ''})`);
        dispatch({ type: 'ERROR', mic: micOnRef.current });
        return;
      }
      const heard = dec(res.headers.get('X-Chikoo-Heard')) || ('text' in payload ? payload.text : '');
      const reply = dec(res.headers.get('X-Chikoo-Reply'));
      const m = (res.headers.get('X-Chikoo-Mood') || 'neutral') as TalkEmotion;
      setCaption({ heard, reply });
      setErrorMsg(null);
      const left = Number(res.headers.get('X-Chikoo-Time-Left'));
      if (res.headers.has('X-Chikoo-Time-Left') && Number.isFinite(left)) setTimeLeftSec(left);
      if (heard) historyRef.current.push({ role: 'student', text: heard });
      if (reply) historyRef.current.push({ role: 'chikoo', text: reply });
      historyRef.current = historyRef.current.slice(-HISTORY_ITEMS);

      if (res.headers.get('X-Chikoo-Voice') !== 'ok') {
        setErrorMsg('Awaaz nahi bani, jawab neeche likha hai.');
        dispatch({ type: 'ERROR', mic: micOnRef.current });
        return;
      }
      const rate = Number(res.headers.get('X-Audio-Rate')) || 24000;
      const reader = res.body.getReader();
      let carry: Uint8Array | null = null;
      let nextTime = 0;
      let started = false;
      for (;;) {
        const { done, value } = await reader.read();
        if (!alive()) {
          reader.cancel().catch(() => {});
          return;
        }
        if (done) break;
        const r = pcm16ToFloat(value, carry);
        carry = r.carry;
        if (!r.samples.length) continue;
        const buf = ctx.createBuffer(1, r.samples.length, rate);
        buf.getChannelData(0).set(r.samples);
        const src = ctx.createBufferSource();
        src.buffer = buf;
        src.connect(out.gain);
        // small cushion on the first chunk so network jitter doesn't cause gaps
        const at = Math.max(nextTime, ctx.currentTime + (started ? 0.03 : 0.12));
        src.start(at);
        nextTime = at + buf.duration;
        sourcesRef.current.push(src);
        src.onended = () => {
          sourcesRef.current = sourcesRef.current.filter((s) => s !== src);
        };
        if (!started) {
          started = true;
          setMood(m);
          setMoodSeq((n) => n + 1);
          dispatch({ type: 'FIRST_AUDIO' });
        }
      }
      if (!started) {
        dispatch({ type: 'ERROR', mic: micOnRef.current });
        return;
      }
      const waitMs = Math.max(0, (nextTime - ctx.currentTime) * 1000) + 120;
      doneTimerRef.current = window.setTimeout(() => {
        doneTimerRef.current = null;
        if (epoch === epochRef.current) dispatch({ type: 'AUDIO_DONE', mic: micOnRef.current });
      }, waitMs);
    } catch {
      if (!alive()) return;
      setErrorMsg('Network gadbad hai, ek baar phir bol.');
      dispatch({ type: 'ERROR', mic: micOnRef.current });
    }
  }, [ensureCtx, stopVoice]);

  const finishUtterance = React.useCallback(() => {
    const chunks = uttRef.current;
    uttRef.current = null;
    const ctx = ctxRef.current;
    if (!chunks || !ctx) return;
    const spokenMs = voicedMsRef.current;
    voicedMsRef.current = 0;
    if (spokenMs < MIN_SPEECH_MS || stateRef.current !== 'listening') return;
    const total = chunks.reduce((n, c) => n + c.length, 0);
    const all = new Float32Array(total);
    let o = 0;
    for (const c of chunks) {
      all.set(c, o);
      o += c.length;
    }
    const wav = new Blob([encodeWav(downsample(all, ctx.sampleRate, SEND_RATE), SEND_RATE)], { type: 'audio/wav' });
    dispatch({ type: 'TURN_SENT' });
    void runTurn({ wav });
  }, [runTurn]);

  const onMicFrame = React.useCallback((input: Float32Array, sampleRate: number) => {
    const frame = new Float32Array(input); // input buffer is reused by the browser
    const frameMs = (frame.length / sampleRate) * 1000;
    const level = rms(frame);
    const st = stateRef.current;
    const now = performance.now();

    // pre-roll ring buffer
    const pre = preRollRef.current;
    pre.push(frame);
    const maxPre = Math.ceil(BARGE_PRE_ROLL_MS / frameMs);
    while (pre.length > maxPre) pre.shift();

    const noise = noiseRef.current;
    const speechThr = Math.max(0.015, noise * 3);

    if (st === 'thinking' || st === 'speaking') {
      // Chikoo's own voice leaks into the mic on speakers: needs to be clearly louder to count.
      const bargeThr = Math.max(0.06, noise * 6);
      // Hinglish has small gaps between words: let loudness build up, fade slowly in gaps.
      bargeMsRef.current = level > bargeThr ? bargeMsRef.current + frameMs : Math.max(0, bargeMsRef.current - frameMs * 0.5);
      if (bargeMsRef.current >= BARGE_HOLD_MS) {
        bargeMsRef.current = 0;
        stopVoice();
        dispatch({ type: 'INTERRUPT', mic: micOnRef.current });
        uttRef.current = [...pre];
        uttStartRef.current = now - BARGE_PRE_ROLL_MS;
        lastVoiceRef.current = now;
        voicedMsRef.current = BARGE_HOLD_MS;
      }
      return;
    }
    if (st !== 'listening') return;

    if (!uttRef.current) {
      // learn the room's background noise only while nobody is talking
      if (level < speechThr) noiseRef.current = Math.min(0.05, Math.max(0.002, noise * 0.97 + level * 0.03));
      voicedMsRef.current = level > speechThr ? voicedMsRef.current + frameMs : 0;
      if (voicedMsRef.current >= START_VOICED_MS) {
        uttRef.current = pre.slice(-Math.ceil(PRE_ROLL_MS / frameMs));
        uttStartRef.current = now;
        lastVoiceRef.current = now;
      }
      return;
    }

    uttRef.current.push(frame);
    if (level > speechThr) {
      lastVoiceRef.current = now;
      voicedMsRef.current += frameMs;
    }
    if (now - lastVoiceRef.current >= END_SILENCE_MS || now - uttStartRef.current >= MAX_UTTERANCE_MS) {
      finishUtterance();
    }
  }, [finishUtterance, stopVoice]);

  const onMicFrameRef = React.useRef(onMicFrame);
  onMicFrameRef.current = onMicFrame;

  const stopMic = React.useCallback(() => {
    const m = micRef.current;
    micRef.current = null;
    if (m) {
      m.proc.onaudioprocess = null;
      try {
        m.src.disconnect();
        m.proc.disconnect();
        m.sink.disconnect();
      } catch {
        /* ignore */
      }
      m.stream.getTracks().forEach((t) => t.stop());
    }
    uttRef.current = null;
    preRollRef.current = [];
    voicedMsRef.current = 0;
  }, []);

  const startMic = React.useCallback(async () => {
    const ctx = ensureCtx();
    if (!ctx || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Is browser mein mic nahi chalega. Neeche type karke puchh.');
      setMicOn(false);
      if (stateRef.current === 'listening') dispatch({ type: 'MIC_OFF' });
      return;
    }
    ctx.resume().catch(() => {});
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true, channelCount: 1 },
      });
      if (!micOnRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      const src = ctx.createMediaStreamSource(stream);
      const proc = ctx.createScriptProcessor(FRAME, 1, 1);
      const sink = ctx.createGain();
      sink.gain.value = 0; // processor must reach destination to run, but must not be heard
      proc.onaudioprocess = (e) => onMicFrameRef.current(e.inputBuffer.getChannelData(0), ctx.sampleRate);
      src.connect(proc);
      proc.connect(sink);
      sink.connect(ctx.destination);
      micRef.current = { stream, src, proc, sink };
    } catch {
      setErrorMsg('Mic ki permission nahi mili. Browser settings mein allow kar, ya neeche type kar.');
      setMicOn(false);
      if (stateRef.current === 'listening') dispatch({ type: 'MIC_OFF' });
    }
  }, [ensureCtx, setMicOn]);

  const toggleMic = React.useCallback(() => {
    setErrorMsg(null);
    if (!micOnRef.current) {
      if (timeUpRef.current) return;
      setMicOn(true);
      dispatch({ type: 'MIC_ON' });
      void startMic();
    } else {
      stopVoice();
      stopMic();
      setMicOn(false);
      dispatch({ type: 'MIC_OFF' });
    }
  }, [setMicOn, startMic, stopMic, stopVoice]);

  const interrupt = React.useCallback(() => {
    if (stateRef.current !== 'speaking' && stateRef.current !== 'thinking') return;
    stopVoice();
    dispatch({ type: 'INTERRUPT', mic: micOnRef.current });
  }, [stopVoice]);

  const sendText = React.useCallback((raw: string) => {
    const text = raw.trim();
    if (!text || timeUpRef.current) return;
    setErrorMsg(null);
    ensureCtx()?.resume().catch(() => {}); // this tap is the user gesture that unlocks audio
    // typing works with the mic on or off
    if (stateRef.current === 'thinking' || stateRef.current === 'speaking') {
      stopVoice();
      dispatch({ type: 'INTERRUPT', mic: micOnRef.current });
    }
    dispatch({ type: 'TURN_SENT' });
    void runTurn({ text });
  }, [ensureCtx, runTurn, stopVoice]);

  // Today's talk time: load once, then count down locally while Chikoo speaks (server re-syncs every turn).
  React.useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch('/api/chikoo/usage', { headers: await authHeaders() });
        const j = await res.json();
        if (cancelled || typeof j?.leftSec !== 'number') return;
        setTimeLeftSec(j.leftSec);
        if (j.leftSec <= 0) {
          timeUpRef.current = true;
          setTimeUp(true);
        }
      } catch {
        /* server still enforces it */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  React.useEffect(() => {
    if (state !== 'speaking') return;
    const id = window.setInterval(() => setTimeLeftSec((s) => (s === null ? s : Math.max(0, s - 1))), 1000);
    return () => window.clearInterval(id);
  }, [state]);

  // Out of time: let Chikoo finish his sentence, then lock the mic.
  React.useEffect(() => {
    if (timeLeftSec !== 0 || timeUpRef.current) return;
    if (state === 'speaking' || state === 'thinking') return;
    timeUpRef.current = true;
    setTimeUp(true);
    if (micOnRef.current) {
      stopMic();
      setMicOn(false);
      dispatch({ type: 'MIC_OFF' });
    }
  }, [timeLeftSec, state, stopMic, setMicOn]);

  React.useEffect(() => {
    if (!timeUp || !micOnRef.current) return;
    stopMic();
    setMicOn(false);
    dispatch({ type: 'MIC_OFF' });
  }, [timeUp, stopMic, setMicOn]);

  // lip-flap from the real loudness of Chikoo's voice
  React.useEffect(() => {
    if (state !== 'speaking') {
      setMouthOpen(false);
      return;
    }
    const an = outRef.current?.analyser;
    if (!an) return;
    const buf = new Float32Array(an.fftSize);
    let open = false;
    const id = window.setInterval(() => {
      an.getFloatTimeDomainData(buf);
      const lvl = rms(buf);
      const next = open ? lvl > 0.03 : lvl > 0.06; // hysteresis so the mouth doesn't flicker
      if (next !== open) {
        open = next;
        setMouthOpen(next);
      }
    }, 70);
    return () => window.clearInterval(id);
  }, [state]);

  React.useEffect(() => () => {
    stopVoice();
    stopMic();
    ctxRef.current?.close().catch(() => {});
    ctxRef.current = null;
  }, [stopMic, stopVoice]);

  return { state, micOn, mood, moodSeq, mouthOpen, caption, errorMsg, timeLeftSec, timeUp, toggleMic, interrupt, sendText };
}
