import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from './storage';
import { getLanguage } from '../utils/language';

// MyMemory Translation API — free, no API key required
// Supports Hindi (hi), Telugu (te), and many other languages
// Limit: ~5000 chars/day per IP (anonymous)

const API_URL = 'https://api.mymemory.translated.net/get';

type TranslationCache = Record<string, Record<string, string>>;
// Structure: { "hi": { "Chicken Tikka": "चिकन टिक्का", ... }, "te": { ... } }

let memoryCache: TranslationCache = {};
let cacheLoaded = false;

async function loadCache(): Promise<void> {
  if (cacheLoaded) return;
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.TRANSLATION_CACHE);
    if (raw) memoryCache = JSON.parse(raw);
  } catch {
    memoryCache = {};
  }
  cacheLoaded = true;
}

async function persistCache(): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.TRANSLATION_CACHE, JSON.stringify(memoryCache));
  } catch {
    // Ignore write failures
  }
}

/**
 * Translate a single text string to the target language.
 * Returns the original text if language is 'en' or translation fails.
 */
export async function translateText(text: string, targetLang?: string): Promise<string> {
  const lang = targetLang || getLanguage();
  if (lang === 'en' || !text.trim()) return text;

  await loadCache();

  // Check memory cache
  if (memoryCache[lang]?.[text]) {
    return memoryCache[lang][text];
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);

    const url = `${API_URL}?q=${encodeURIComponent(text)}&langpair=en|${lang}`;
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) return text;

    const data = await response.json();
    const translated = data?.responseData?.translatedText;

    if (!translated || data.responseStatus !== 200) return text;

    // Skip if API returned the same text (no translation available)
    if (translated.toLowerCase() === text.toLowerCase()) return text;

    // Cache the result
    if (!memoryCache[lang]) memoryCache[lang] = {};
    memoryCache[lang][text] = translated;
    // Persist asynchronously — don't block
    persistCache();

    return translated;
  } catch {
    return text;
  }
}

/**
 * Translate multiple texts in parallel (with concurrency limit).
 * Returns array of translated strings in the same order.
 */
export async function translateBatch(texts: string[], targetLang?: string): Promise<string[]> {
  const lang = targetLang || getLanguage();
  if (lang === 'en') return texts;

  await loadCache();

  const results: string[] = new Array(texts.length);
  const toTranslate: { index: number; text: string }[] = [];

  // Check cache first
  for (let i = 0; i < texts.length; i++) {
    const cached = memoryCache[lang]?.[texts[i]];
    if (cached) {
      results[i] = cached;
    } else {
      toTranslate.push({ index: i, text: texts[i] });
    }
  }

  // Translate uncached items with concurrency limit of 3
  if (toTranslate.length > 0) {
    let idx = 0;
    async function worker(): Promise<void> {
      while (idx < toTranslate.length) {
        const current = toTranslate[idx++];
        results[current.index] = await translateText(current.text, lang);
      }
    }

    const workerCount = Math.min(3, toTranslate.length);
    await Promise.allSettled(Array.from({ length: workerCount }, () => worker()));
  }

  // Fill any remaining gaps with original text
  for (let i = 0; i < texts.length; i++) {
    if (!results[i]) results[i] = texts[i];
  }

  return results;
}

/**
 * Clear the translation cache.
 */
export async function clearTranslationCache(): Promise<void> {
  memoryCache = {};
  cacheLoaded = false;
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.TRANSLATION_CACHE);
  } catch {
    // Ignore
  }
}
