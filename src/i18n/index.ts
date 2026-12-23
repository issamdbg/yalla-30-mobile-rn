import en from './locales/en.json';
import fr from './locales/fr.json';
import ar from './locales/ar.json';
import es from './locales/es.json';
import de from './locales/de.json';
import it from './locales/it.json';
import pt from './locales/pt.json';
import zh from './locales/zh.json';
import ja from './locales/ja.json';
import ru from './locales/ru.json';
import tr from './locales/tr.json';
import ko from './locales/ko.json';

export type LanguageCode =
  | 'en'
  | 'fr'
  | 'ar'
  | 'es'
  | 'de'
  | 'it'
  | 'pt'
  | 'zh'
  | 'ja'
  | 'ru'
  | 'tr'
  | 'ko';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  english: string;
  flag: string;
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', english: 'English', flag: '🇬🇧' },
  { code: 'fr', label: 'Français', english: 'French', flag: '🇫🇷' },
  { code: 'ar', label: 'العربية', english: 'Arabic', flag: '🇲🇦' },
  { code: 'es', label: 'Español', english: 'Spanish', flag: '🇪🇸' },
  { code: 'de', label: 'Deutsch', english: 'German', flag: '🇩🇪' },
  { code: 'it', label: 'Italiano', english: 'Italian', flag: '🇮🇹' },
  { code: 'pt', label: 'Português', english: 'Portuguese', flag: '🇵🇹' },
  { code: 'zh', label: '中文', english: 'Chinese', flag: '🇨🇳' },
  { code: 'ja', label: '日本語', english: 'Japanese', flag: '🇯🇵' },
  { code: 'ru', label: 'Русский', english: 'Russian', flag: '🇷🇺' },
  { code: 'tr', label: 'Türkçe', english: 'Turkish', flag: '🇹🇷' },
  { code: 'ko', label: '한국어', english: 'Korean', flag: '🇰🇷' },
];

export type I18nKey = keyof typeof en;

const enDict: Record<string, string> = en;

const asDict = (value: unknown) => value as Record<string, string>;

const dictionaries: Record<LanguageCode, Record<string, string>> = {
  en: asDict(en),
  fr: asDict(fr),
  ar: asDict(ar),
  es: asDict(es),
  de: asDict(de),
  it: asDict(it),
  pt: asDict(pt),
  zh: asDict(zh),
  ja: asDict(ja),
  ru: asDict(ru),
  tr: asDict(tr),
  ko: asDict(ko),
};

export function translate(
  language: LanguageCode,
  key: I18nKey | string,
  vars?: Record<string, string | number>
): string {
  const dict = dictionaries[language] || enDict;
  let value = dict[key] ?? enDict[key] ?? key;
  if (vars) {
    for (const [name, replacement] of Object.entries(vars)) {
      value = value.replace(new RegExp(`\\{${name}\\}`, 'g'), String(replacement));
    }
  }
  return value;
}
