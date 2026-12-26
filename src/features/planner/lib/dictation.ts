import { useCallback, useEffect, useRef, useState } from 'react';

type Recognition = {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((e: any) => void) | null; onend: (() => void) | null; onerror: ((e: any) => void) | null;
  start(): void; stop(): void; abort(): void;
};
const maker = (): (new () => Recognition) | null =>
  (typeof window === 'undefined' ? null : (window as any).SpeechRecognition ?? (window as any).webkitSpeechRecognition ?? null);

/** Speaking instead of typing, with the browser's own speech recognition. Not in every browser, and not in the Android app. */
export function useDictation(language: string, onText: (text: string) => void, onFail: () => void) {
  const [listening, setListening] = useState(false);
  const live = useRef<Recognition | null>(null);
  const cb = useRef({ onText, onFail });
  cb.current = { onText, onFail };
  const stop = useCallback(() => live.current?.stop(), []);
  useEffect(() => () => { live.current?.abort(); live.current = null; }, []);

  const toggle = useCallback(() => {
    if (live.current) { live.current.stop(); return; }
    const Maker = maker();
    if (!Maker) return;
    const rec = new Maker();
    rec.lang = language === 'hi' ? 'hi-IN' : language === 'mr' ? 'mr-IN' : 'en-IN';
    rec.continuous = true;
    rec.interimResults = false;
    rec.onresult = (e) => {
      for (let i = e.resultIndex; i < e.results.length; i += 1) {
        const text = e.results[i].isFinal ? String(e.results[i][0].transcript).trim() : '';
        if (text) cb.current.onText(text);
      }
    };
    rec.onerror = (e) => { if (e?.error !== 'no-speech' && e?.error !== 'aborted') cb.current.onFail(); };
    rec.onend = () => { if (live.current === rec) { live.current = null; setListening(false); } };
    live.current = rec;
    try { rec.start(); setListening(true); } catch { live.current = null; cb.current.onFail(); }
  }, [language]);

  return { can: !!maker(), listening, toggle, stop };
}
