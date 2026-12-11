import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { SUPPORTED_LANGUAGES, LanguageInfo, MASTER_LANGUAGE_CODE, NarrationLanguage, NARRATION_LANGUAGES } from './languages';
import { supabase } from '../supabase';

/** 'same' = narration follows the app language. */
export type NarrationPreference = 'same' | NarrationLanguage;
import { translate } from '../../locales';
import { domTranslator } from './domTranslator';

interface TranslationContextType {
  language: string;
  setLanguage: (lang: string) => void;
  languages: LanguageInfo[];
  currentLanguageInfo: LanguageInfo;
  isTranslating: boolean;
  /** What the user picked in Settings for narration ('same' = follow app language). */
  narrationPreference: NarrationPreference;
  setNarrationPreference: (pref: NarrationPreference) => void;
  /** Effective narration language used for lesson audio: 'en' | 'hi' | 'mr'. */
  narrationLanguage: NarrationLanguage;
  isMasterLanguage: boolean;
  t: (
    keyOrText: string, 
    fallbackOrParams?: string | Record<string, string | number>,
    maybeParams?: Record<string, string | number>
  ) => string;
  translateText: (text: string) => Promise<string>;
  cachedCount: number;
  clearCache: () => void;
}

const STORAGE_LANG_KEY = 'chikoo_user_selected_language';
const STORAGE_UI_LANG_KEY = 'chikoo_ui_language';
const STORAGE_NARRATION_KEY = 'chikoo_narration_language';

const isSupportedLang = (code: string | null | undefined): code is string =>
  !!code && SUPPORTED_LANGUAGES.some(l => l.code === code);
const isNarrationPref = (v: string | null | undefined): v is NarrationPreference =>
  v === 'same' || NARRATION_LANGUAGES.some(l => l.code === v);

/** Save language prefs on the Supabase account (user_metadata) so they follow the user across devices. */
function saveLanguagePrefsToAccount(patch: { app_language?: string; narration_language?: NarrationPreference }) {
  try {
    const sb = supabase;
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => {
      if (!data?.session) return;
      sb.auth.updateUser({ data: patch }).catch(() => {});
    }).catch(() => {});
  } catch {}
}

const TranslationContext = createContext<TranslationContextType | null>(null);

export const TranslationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<string>(() => {
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        const stored = localStorage.getItem(STORAGE_LANG_KEY) || localStorage.getItem(STORAGE_UI_LANG_KEY);
        return isSupportedLang(stored) ? stored : MASTER_LANGUAGE_CODE;
      }
    } catch {}
    return MASTER_LANGUAGE_CODE;
  });

  const [narrationPreference, setNarrationPreferenceState] = useState<NarrationPreference>(() => {
    try {
      const stored = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_NARRATION_KEY) : null;
      return isNarrationPref(stored) ? stored : 'same';
    } catch {}
    return 'same';
  });

  const applyLanguage = useCallback((newLang: string) => {
    const target = isSupportedLang(newLang) ? newLang : MASTER_LANGUAGE_CODE;

    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        localStorage.setItem(STORAGE_LANG_KEY, target);
        localStorage.setItem(STORAGE_UI_LANG_KEY, target);
      }
    } catch {}

    if (typeof document !== 'undefined') {
      document.documentElement.lang = target;
    }

    domTranslator.setLanguage(target);
    setLanguageState(target);
    return target;
  }, []);

  const setLanguage = useCallback((newLang: string) => {
    const target = applyLanguage(newLang);
    saveLanguagePrefsToAccount({ app_language: target });
  }, [applyLanguage]);

  const applyNarrationPreference = useCallback((pref: NarrationPreference) => {
    const target: NarrationPreference = isNarrationPref(pref) ? pref : 'same';
    try { localStorage.setItem(STORAGE_NARRATION_KEY, target); } catch {}
    setNarrationPreferenceState(target);
    return target;
  }, []);

  const setNarrationPreference = useCallback((pref: NarrationPreference) => {
    const target = applyNarrationPreference(pref);
    saveLanguagePrefsToAccount({ narration_language: target });
  }, [applyNarrationPreference]);

  // Load saved prefs from the account on sign-in (account wins over this device's localStorage).
  useEffect(() => {
    const sb = supabase;
    if (!sb) return;
    const applyFromUser = (user: any) => {
      const meta = user?.user_metadata || {};
      if (isSupportedLang(meta.app_language)) applyLanguage(meta.app_language);
      if (isNarrationPref(meta.narration_language)) applyNarrationPreference(meta.narration_language);
    };
    sb.auth.getSession().then(({ data }) => applyFromUser(data?.session?.user)).catch(() => {});
    const { data: sub } = sb.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') applyFromUser(session?.user);
    });
    return () => sub?.subscription?.unsubscribe();
  }, [applyLanguage, applyNarrationPreference]);

  const narrationLanguage: NarrationLanguage = narrationPreference === 'same'
    ? ((NARRATION_LANGUAGES.some(l => l.code === language) ? language : 'en') as NarrationLanguage)
    : narrationPreference;

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = language;
    }
    domTranslator.setLanguage(language);
  }, [language]);

  const currentLanguageInfo = useMemo(() => {
    return SUPPORTED_LANGUAGES.find(l => l.code === language) || SUPPORTED_LANGUAGES[0];
  }, [language]);

  const isMasterLanguage = language === MASTER_LANGUAGE_CODE;

  // Synchronous t() helper for fixed interface UI translation
  const t = useCallback((
    keyOrText: string, 
    fallbackOrParams?: string | Record<string, string | number>,
    maybeParams?: Record<string, string | number>
  ): string => {
    if (!keyOrText) return '';

    let params: Record<string, string | number> | undefined;
    let fallback: string | undefined;

    if (typeof fallbackOrParams === 'object' && fallbackOrParams !== null) {
      params = fallbackOrParams;
    } else if (typeof fallbackOrParams === 'string') {
      fallback = fallbackOrParams;
      if (typeof maybeParams === 'object' && maybeParams !== null) {
        params = maybeParams;
      }
    }

    const translated = translate(keyOrText, language, params);
    if (translated && translated !== keyOrText) {
      return translated;
    }

    if (fallback) {
      if (params) {
        return fallback.replace(/{(\w+)}/g, (_, k) => (params && params[k] !== undefined ? String(params[k]) : `{${k}}`));
      }
      return fallback;
    }

    return translated || keyOrText;
  }, [language]);

  const translateText = useCallback(async (text: string): Promise<string> => {
    return translate(text, language);
  }, [language]);

  const clearCache = useCallback(() => {
    // No-op for bundled localization dictionary
  }, []);

  const value = useMemo<TranslationContextType>(() => ({
    language,
    setLanguage,
    languages: SUPPORTED_LANGUAGES,
    currentLanguageInfo,
    isTranslating: false,
    narrationPreference,
    setNarrationPreference,
    narrationLanguage,
    isMasterLanguage,
    t,
    translateText,
    cachedCount: 100,
    clearCache
  }), [
    language,
    setLanguage,
    currentLanguageInfo,
    narrationPreference,
    setNarrationPreference,
    narrationLanguage,
    isMasterLanguage,
    t,
    translateText,
    clearCache
  ]);

  return (
    <TranslationContext.Provider value={value}>
      {children}
    </TranslationContext.Provider>
  );
};

export function useTranslation() {
  const context = useContext(TranslationContext);
  if (!context) {
    throw new Error('useTranslation must be used within a TranslationProvider');
  }
  return context;
}
