// Chikoo Talk — P5: live voice loop hook (mic + energy VAD -> /api/chikoo/turn SSE -> /api/chikoo/tts queue -> barge-in).
import * as React from 'react';
import { supabase } from '../lib/supabase';
import { talkReducer, type TalkEmotion, type TalkState } from '../lib/chikooTalk';
import {
  INITIAL_TURN_STATE,
  advanceTurnState,
  readSseStream,
  type ClientTurnState,
  type TurnStage,
} from '../lib/chikooTurnClient';

const SPEECH_THRESHOLD = 0.022;
const BARGE_IN_THRESHOLD = 0.045;
const BARGE_IN_HOLD_MS = 180;
const SILENCE_HANG_MS = 900;
const MIN_SPEECH_MS = 250;
const MAX_UTTERANCE_MS = 12000;
const VAD_POLL_MS = 60;

function pickRecorderMime(): string | undefined {
  if (typeof MediaRecorder === 'undefined' || !MediaRecorder.isTypeSupported) return undefined;
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/ogg;codecs=opus', 'audio/ogg', 'audio/mp4'];
  return candidates.find((m) => MediaRecorder.isTypeSupported(m));
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  try {
    const { data: { session } } = await supabase.auth.getSession();
    if (session?.access_token) {
      return { Authorization: `Bearer ${session.access_token}` };
    }
  } catch {
    // Unauthenticated dev/fallback
  }
  return {};
}

interface QueuedSentence {
  seq: number;
  text: string;
  emotion: TalkEmotion;
  audioPromise: Promise<Blob | null>;
}

export interface ChikooChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  emotion?: TalkEmotion;
}

export interface UseChikooTalkResult {
  state: TalkState;
  emotion: TalkEmotion;
  emotionSeq: number;
  amplitude: number;
  errorMsg: string | null;
  messages: ChikooChatMessage[];
  onToggleMute: () => void;
  sendText: (text: string) => void;
}

export function useChikooTalk(enabled: boolean): UseChikooTalkResult {
  const [state, dispatch] = React.useReducer(talkReducer, 'muted' as TalkState);
  const [emotion, setEmotion] = React.useState<TalkEmotion>('neutral');
  const [emotionSeq, setEmotionSeq] = React.useState(0);
  const [amplitude, setAmplitude] = React.useState(0);
  const [errorMsg, setErrorMsg] = React.useState<string | null>(null);
  const [messages, setMessages] = React.useState<ChikooChatMessage[]>([]);

  const stateRef = React.useRef<TalkState>(state);
  stateRef.current = state;

  const turnStateRef = React.useRef<ClientTurnState>(INITIAL_TURN_STATE);
  const streamRef = React.useRef<MediaStream | null>(null);
  const audioCtxRef = React.useRef<AudioContext | null>(null);
  const analyserRef = React.useRef<AnalyserNode | null>(null);
  const recorderRef = React.useRef<MediaRecorder | null>(null);
  const chunksRef = React.useRef<Blob[]>([]);
  const speechActiveRef = React.useRef(false);
  const speechStartAtRef = React.useRef(0);
  const lastVoiceAtRef = React.useRef(0);
  const bargeInStartAtRef = React.useRef(0);
  const vadTimerRef = React.useRef<number | null>(null);

  const turnAbortRef = React.useRef<AbortController | null>(null);
  const currentAudioRef = React.useRef<HTMLAudioElement | null>(null);
  const currentAudioUrlRef = React.useRef<string | null>(null);
  const playbackEpochRef = React.useRef(0);
  const playbackCtxRef = React.useRef<AudioContext | null>(null);
  const playbackAnalyserRef = React.useRef<AnalyserNode | null>(null);
  const playbackSourceRef = React.useRef<MediaElementAudioSourceNode | null>(null);

  const fillerLoadedRef = React.useRef(false);
  const fillerClipsRef = React.useRef<string[]>([]);
  const fillerTimerRef = React.useRef<number | null>(null);
  const fillerAudioRef = React.useRef<HTMLAudioElement | null>(null);

  const stopFiller = React.useCallback(() => {
    if (fillerTimerRef.current !== null) {
      window.clearTimeout(fillerTimerRef.current);
      fillerTimerRef.current = null;
    }
    if (fillerAudioRef.current) {
      fillerAudioRef.current.pause();
      fillerAudioRef.current.src = '';
      fillerAudioRef.current = null;
    }
  }, []);

  const loadFillerManifest = React.useCallback(async () => {
    if (fillerLoadedRef.current) return;
    fillerLoadedRef.current = true;
    try {
      const res = await fetch('/audio/chikoo/manifest.json');
      if (!res.ok) return;
      const data = (await res.json()) as unknown;
      const raw = Array.isArray(data)
        ? data
        : data && typeof data === 'object' && Array.isArray((data as { clips?: unknown }).clips)
          ? (data as { clips: unknown[] }).clips
          : [];
      fillerClipsRef.current = raw.filter((u): u is string => typeof u === 'string' && u.length > 0);
    } catch {
      // Optional manifest; ignore missing or malformed responses silently
    }
  }, []);

  const stopPlayback = React.useCallback(() => {
    playbackEpochRef.current += 1;
    stopFiller();
    turnAbortRef.current?.abort();
    turnAbortRef.current = null;
    if (playbackSourceRef.current) {
      try {
        playbackSourceRef.current.disconnect();
      } catch {
        // ignore
      }
      playbackSourceRef.current = null;
    }
    if (playbackAnalyserRef.current) {
      try {
        playbackAnalyserRef.current.disconnect();
      } catch {
        // ignore
      }
      playbackAnalyserRef.current = null;
    }
    if (currentAudioRef.current) {
      currentAudioRef.current.pause();
      currentAudioRef.current.src = '';
      currentAudioRef.current = null;
    }
    if (currentAudioUrlRef.current) {
      URL.revokeObjectURL(currentAudioUrlRef.current);
      currentAudioUrlRef.current = null;
    }
  }, [stopFiller]);

  const stopMic = React.useCallback(() => {
    if (vadTimerRef.current !== null) {
      window.clearInterval(vadTimerRef.current);
      vadTimerRef.current = null;
    }
    if (recorderRef.current && recorderRef.current.state !== 'inactive') {
      try {
        recorderRef.current.stop();
      } catch {
        // ignore
      }
    }
    recorderRef.current = null;
    chunksRef.current = [];
    speechActiveRef.current = false;
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;
  }, []);

  const sendTurnPayload = React.useCallback(async (payload: { audio: Blob } | { text: string }) => {
    if ('audio' in payload && (payload.audio.size < 250 || stateRef.current === 'muted')) {
      if (stateRef.current === 'thinking') dispatch({ type: 'ERROR' });
      return;
    }

    stopPlayback();
    const epoch = playbackEpochRef.current;
    const ac = new AbortController();
    turnAbortRef.current = ac;

    const authHeaders = await getAuthHeaders();
    if (ac.signal.aborted) return;

    const form = new FormData();
    if ('audio' in payload) {
      const ext = payload.audio.type.includes('ogg') ? 'ogg' : payload.audio.type.includes('mp4') ? 'mp4' : 'webm';
      form.append('audio', payload.audio, `utterance.${ext}`);
    } else {
      form.append('text', payload.text);
    }
    form.append('state', JSON.stringify(turnStateRef.current));

    const turnId = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const userMsgId = `u-${turnId}`;
    const assistantMsgId = `a-${turnId}`;
    if ('text' in payload) {
      setMessages((prev) => [...prev, { id: userMsgId, role: 'user', text: payload.text }]);
    }

    let heardText = '';
    let metaStage: Exclude<TurnStage, 'start'> | undefined;
    let metaExampleId: string | null = null;
    const saidParts: string[] = [];
    const queue: QueuedSentence[] = [];
    let streamDone = false;
    let wakeWaiter: (() => void) | null = null;
    const notifyQueue = () => {
      const w = wakeWaiter;
      wakeWaiter = null;
      w?.();
    };

    const fetchTts = async (text: string, em: TalkEmotion): Promise<Blob | null> => {
      try {
        const res = await fetch('/api/chikoo/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', ...authHeaders },
          body: JSON.stringify({ text, emotion: em }),
          signal: ac.signal,
        });
        if (!res.ok) return null;
        return await res.blob();
      } catch {
        return null;
      }
    };

    const playLoop = (async () => {
      let idx = 0;
      let startedSpeaking = false;
      while (epoch === playbackEpochRef.current && !ac.signal.aborted) {
        if (idx >= queue.length) {
          if (streamDone) break;
          await new Promise<void>((resolve) => {
            wakeWaiter = resolve;
          });
          continue;
        }
        const item = queue[idx++];
        const audioBlob = await item.audioPromise;
        if (epoch !== playbackEpochRef.current || ac.signal.aborted) break;
        if (!audioBlob || audioBlob.size === 0) continue;

        if (!startedSpeaking) {
          startedSpeaking = true;
          stopFiller();
          dispatch({ type: 'FIRST_AUDIO' });
        }
        setEmotion(item.emotion);
        setEmotionSeq((n) => n + 1);

        await new Promise<void>((resolve) => {
          const url = URL.createObjectURL(audioBlob);
          currentAudioUrlRef.current = url;
          const audio = new Audio(url);
          currentAudioRef.current = audio;

          let source: MediaElementAudioSourceNode | null = null;
          let analyser: AnalyserNode | null = null;
          try {
            const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            if (AudioCtx) {
              if (!playbackCtxRef.current || playbackCtxRef.current.state === 'closed') {
                playbackCtxRef.current = new AudioCtx();
              }
              const ctx = playbackCtxRef.current;
              if (ctx.state === 'suspended') {
                ctx.resume().catch(() => {});
              }
              source = ctx.createMediaElementSource(audio);
              analyser = ctx.createAnalyser();
              analyser.fftSize = 256;
              source.connect(analyser);
              analyser.connect(ctx.destination);
              playbackSourceRef.current = source;
              playbackAnalyserRef.current = analyser;
            }
          } catch {
            playbackSourceRef.current = null;
            playbackAnalyserRef.current = null;
          }

          const finish = () => {
            if (playbackSourceRef.current === source) playbackSourceRef.current = null;
            if (playbackAnalyserRef.current === analyser) playbackAnalyserRef.current = null;
            try {
              source?.disconnect();
              analyser?.disconnect();
            } catch {
              // ignore
            }
            if (currentAudioRef.current === audio) currentAudioRef.current = null;
            if (currentAudioUrlRef.current === url) {
              URL.revokeObjectURL(url);
              currentAudioUrlRef.current = null;
            }
            resolve();
          };
          audio.onended = finish;
          audio.onerror = finish;
          audio.play().catch(finish);
        });
      }
      if (epoch === playbackEpochRef.current && !ac.signal.aborted) {
        if (startedSpeaking) dispatch({ type: 'AUDIO_DONE' });
        else dispatch({ type: 'ERROR' });
      }
    })();

    try {
      const res = await fetch('/api/chikoo/turn', {
        method: 'POST',
        headers: authHeaders,
        body: form,
        signal: ac.signal,
      });

      if (!res.ok || !res.body) {
        let detail = '';
        try {
          const j = await res.json();
          if (j?.error) detail = `: ${j.error}`;
        } catch {
          // non-JSON response (e.g. 404 HTML when API server isn't running)
        }
        setErrorMsg(
          res.status === 429
            ? 'Thoda ruk jao, bahut saare turns ho gaye.'
            : `Chikoo se connect nahi ho paaya (${res.status}${detail}).`,
        );
        streamDone = true;
        notifyQueue();
        await playLoop;
        return;
      }

      setErrorMsg(null);
      await readSseStream(
        res.body,
        (ev) => {
          if (ev.event === 'heard') {
            heardText = ev.data.text;
            if ('audio' in payload && heardText && heardText !== '(unclear)') {
              setMessages((prev) => {
                const idx = prev.findIndex((m) => m.id === userMsgId);
                if (idx >= 0) {
                  const next = [...prev];
                  next[idx] = { ...next[idx], text: heardText };
                  return next;
                }
                return [...prev, { id: userMsgId, role: 'user', text: heardText }];
              });
            }
          } else if (ev.event === 'meta') {
            metaStage = ev.data.stage;
            metaExampleId = ev.data.exampleId;
          } else if (ev.event === 'say') {
            saidParts.push(ev.data.text);
            const combined = saidParts.join(' ');
            setMessages((prev) => {
              const idx = prev.findIndex((m) => m.id === assistantMsgId);
              if (idx >= 0) {
                const next = [...prev];
                next[idx] = { ...next[idx], text: combined, emotion: ev.data.emotion };
                return next;
              }
              return [...prev, { id: assistantMsgId, role: 'assistant', text: combined, emotion: ev.data.emotion }];
            });
            queue.push({
              seq: ev.data.seq,
              text: ev.data.text,
              emotion: ev.data.emotion,
              audioPromise: fetchTts(ev.data.text, ev.data.emotion),
            });
            notifyQueue();
          } else if (ev.event === 'error') {
            const code = ev.data.code || 'error';
            setErrorMsg(
              code === 'upstream_429'
                ? 'Gemini API quota/rate limit (429) — paid GEMINI_API_KEY check karo ya thodi der baad try karo.'
                : `Chikoo ko samajhne mein dikkat aayi (${code}).`,
            );
          }
        },
        ac.signal,
      );

      if (!ac.signal.aborted && (heardText || saidParts.length > 0)) {
        turnStateRef.current = advanceTurnState(turnStateRef.current, {
          heard: heardText,
          said: saidParts.join(' '),
          stage: metaStage,
          exampleId: metaExampleId,
        });
      }
    } catch {
      if (!ac.signal.aborted) {
        setErrorMsg('Network issue — ek baar phir bolo.');
      }
    } finally {
      streamDone = true;
      notifyQueue();
      await playLoop;
    }
  }, [stopFiller, stopPlayback]);

  const startMicLoop = React.useCallback(async () => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setErrorMsg('Is browser mein microphone support nahi hai.');
      dispatch({ type: 'TOGGLE_MUTE' });
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      });
      if (stateRef.current === 'muted') {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;
      const src = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 1024;
      src.connect(analyser);
      analyserRef.current = analyser;

      const mime = pickRecorderMime();
      const samples = new Float32Array(analyser.fftSize);

      const beginRecording = () => {
        if (!streamRef.current || recorderRef.current) return;
        const rec = mime ? new MediaRecorder(streamRef.current, { mimeType: mime }) : new MediaRecorder(streamRef.current);
        chunksRef.current = [];
        rec.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        rec.onstop = () => {
          const duration = performance.now() - speechStartAtRef.current;
          const recorded = new Blob(chunksRef.current, { type: rec.mimeType || mime || 'audio/webm' });
          chunksRef.current = [];
          recorderRef.current = null;
          speechActiveRef.current = false;
          if (duration >= MIN_SPEECH_MS && stateRef.current === 'listening') {
            dispatch({ type: 'TURN_SENT' });
            void sendTurnPayload({ audio: recorded });
          }
        };
        recorderRef.current = rec;
        speechActiveRef.current = true;
        speechStartAtRef.current = performance.now();
        lastVoiceAtRef.current = performance.now();
        rec.start(120);
      };

      vadTimerRef.current = window.setInterval(() => {
        if (!analyserRef.current || stateRef.current === 'muted') return;
        analyserRef.current.getFloatTimeDomainData(samples);
        let sum = 0;
        for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
        const rms = Math.sqrt(sum / samples.length);
        const now = performance.now();

        if (stateRef.current === 'thinking' || stateRef.current === 'speaking') {
          if (rms > BARGE_IN_THRESHOLD) {
            if (!bargeInStartAtRef.current) bargeInStartAtRef.current = now;
            if (now - bargeInStartAtRef.current >= BARGE_IN_HOLD_MS) {
              bargeInStartAtRef.current = 0;
              stopPlayback();
              dispatch({ type: 'INTERRUPT' });
              beginRecording();
            }
          } else {
            bargeInStartAtRef.current = 0;
          }
          return;
        }

        if (stateRef.current === 'listening') {
          if (rms > SPEECH_THRESHOLD) {
            lastVoiceAtRef.current = now;
            if (!speechActiveRef.current) beginRecording();
          }
          if (speechActiveRef.current) {
            const sinceVoice = now - lastVoiceAtRef.current;
            const totalLen = now - speechStartAtRef.current;
            if (sinceVoice >= SILENCE_HANG_MS || totalLen >= MAX_UTTERANCE_MS) {
              if (recorderRef.current && recorderRef.current.state === 'recording') {
                recorderRef.current.stop();
              }
            }
          }
        }
      }, VAD_POLL_MS);
    } catch {
      setErrorMsg('Mic permission nahi mili — browser settings check karo.');
      if (stateRef.current !== 'muted') dispatch({ type: 'TOGGLE_MUTE' });
    }
  }, [sendTurnPayload, stopPlayback]);

  const onToggleMute = React.useCallback(() => {
    if (!enabled) return;
    setErrorMsg(null);
    if (stateRef.current === 'muted') {
      void loadFillerManifest();
      dispatch({ type: 'TOGGLE_MUTE' });
      void startMicLoop();
    } else {
      stopPlayback();
      stopMic();
      dispatch({ type: 'TOGGLE_MUTE' });
    }
  }, [enabled, loadFillerManifest, startMicLoop, stopMic, stopPlayback]);

  // Sample playback amplitude at ~14fps only while speaking
  React.useEffect(() => {
    if (state !== 'speaking') {
      setAmplitude(0);
      return;
    }
    let samples: Float32Array<ArrayBuffer> | null = null;
    const id = window.setInterval(() => {
      const analyser = playbackAnalyserRef.current;
      if (!analyser) {
        setAmplitude(0);
        return;
      }
      if (!samples || samples.length !== analyser.fftSize) {
        samples = new Float32Array(analyser.fftSize);
      }
      analyser.getFloatTimeDomainData(samples);
      let sum = 0;
      for (let i = 0; i < samples.length; i++) sum += samples[i] * samples[i];
      const rms = Math.sqrt(sum / samples.length);
      setAmplitude(Math.min(1, Math.max(0, rms * 3.5)));
    }, 70);
    return () => window.clearInterval(id);
  }, [state]);

  // Play an optional quiet filler clip after ~450ms of thinking if TTS hasn't started
  React.useEffect(() => {
    if (state !== 'thinking') {
      stopFiller();
      return;
    }
    const clips = fillerClipsRef.current;
    if (clips.length === 0) return;

    fillerTimerRef.current = window.setTimeout(() => {
      fillerTimerRef.current = null;
      if (stateRef.current !== 'thinking') return;
      const url = clips[Math.floor(Math.random() * clips.length)];
      const audio = new Audio(url);
      audio.volume = 0.35;
      fillerAudioRef.current = audio;
      const clear = () => {
        if (fillerAudioRef.current === audio) fillerAudioRef.current = null;
      };
      audio.onended = clear;
      audio.onerror = clear;
      audio.play().catch(clear);
    }, 450);

    return () => stopFiller();
  }, [state, stopFiller]);

  React.useEffect(() => {
    return () => {
      stopPlayback();
      stopMic();
      if (playbackCtxRef.current) {
        playbackCtxRef.current.close().catch(() => {});
        playbackCtxRef.current = null;
      }
    };
  }, [stopMic, stopPlayback]);

  const sendText = React.useCallback(
    (raw: string) => {
      if (!enabled) return;
      const text = raw.trim();
      if (!text) return;
      setErrorMsg(null);
      if (stateRef.current === 'listening') dispatch({ type: 'TURN_SENT' });
      void sendTurnPayload({ text });
    },
    [enabled, sendTurnPayload],
  );

  return { state, emotion, emotionSeq, amplitude, errorMsg, messages, onToggleMute, sendText };
}
