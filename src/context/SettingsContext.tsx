import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { I18nKey, LANGUAGES, LanguageCode, translate } from '../i18n';

const STORAGE_KEY = 'yalla30_language';

interface SettingsContextValue {
  language: LanguageCode;
  setLanguage: (language: LanguageCode) => void;
  t: (key: I18nKey | string, vars?: Record<string, string | number>) => string;
}

const SettingsContext = createContext<SettingsContextValue | undefined>(undefined);

const VALID_CODES = new Set(LANGUAGES.map((l) => l.code));

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>('en');

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (mounted && saved && VALID_CODES.has(saved as LanguageCode)) {
          setLanguageState(saved as LanguageCode);
        }
      })
      .catch(() => {});
    return () => {
      mounted = false;
    };
  }, []);

  const setLanguage = useCallback((next: LanguageCode) => {
    setLanguageState(next);
    AsyncStorage.setItem(STORAGE_KEY, next).catch(() => {});
  }, []);

  const t = useCallback(
    (key: I18nKey | string, vars?: Record<string, string | number>) => translate(language, key, vars),
    [language]
  );

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider');
  return ctx;
}
