import AsyncStorage from '@react-native-async-storage/async-storage';
import translations, { Language } from './translations';

const LANGUAGE_KEY = 'rahulskitchen_language';

let currentLanguage: Language = 'en';

export type { Language };

export function getLanguage(): Language {
  return currentLanguage;
}

export function setLanguage(lang: Language): void {
  currentLanguage = lang;
}

export async function loadLanguage(): Promise<Language> {
  const stored = await AsyncStorage.getItem(LANGUAGE_KEY);
  if (stored === 'hi' || stored === 'te' || stored === 'en') {
    currentLanguage = stored;
  }
  return currentLanguage;
}

export async function saveLanguage(lang: Language): Promise<void> {
  currentLanguage = lang;
  await AsyncStorage.setItem(LANGUAGE_KEY, lang);
}

export function t(key: string, params?: Record<string, string | number>): string {
  const entry = translations[key];
  if (!entry) return key;
  let text = entry[currentLanguage] || entry['en'] || key;
  if (params) {
    for (const [k, v] of Object.entries(params)) {
      text = text.replace(`{${k}}`, String(v));
    }
  }
  return text;
}
