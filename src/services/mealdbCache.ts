import AsyncStorage from '@react-native-async-storage/async-storage';
import { MealDBFilterResult, MealDBFullMeal } from './themealdbApi';
import { STORAGE_KEYS } from './storage';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
}

const FILTER_TTL = 24 * 60 * 60 * 1000; // 24 hours
const LOOKUP_TTL = 7 * 24 * 60 * 60 * 1000; // 7 days
const MAX_LOOKUP_ENTRIES = 100;

// --- Filter cache (ingredient → meal list) ---

type FilterCache = Record<string, CacheEntry<MealDBFilterResult[]>>;

async function getFilterCache(): Promise<FilterCache> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.MEALDB_FILTER_CACHE);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function saveFilterCache(cache: FilterCache): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.MEALDB_FILTER_CACHE, JSON.stringify(cache));
  } catch {
    // Ignore write failures
  }
}

export async function getCachedFilterResults(ingredient: string): Promise<MealDBFilterResult[] | null> {
  const cache = await getFilterCache();
  const entry = cache[ingredient.toLowerCase()];
  if (!entry) return null;
  if (Date.now() - entry.timestamp > FILTER_TTL) return null;
  return entry.data;
}

export async function cacheFilterResults(ingredient: string, results: MealDBFilterResult[]): Promise<void> {
  const cache = await getFilterCache();
  cache[ingredient.toLowerCase()] = { data: results, timestamp: Date.now() };

  // Evict oldest entries if > 50
  const keys = Object.keys(cache);
  if (keys.length > 50) {
    const sorted = keys.sort((a, b) => cache[a].timestamp - cache[b].timestamp);
    for (let i = 0; i < keys.length - 50; i++) {
      delete cache[sorted[i]];
    }
  }

  await saveFilterCache(cache);
}

// --- Lookup cache (meal ID → full meal) ---

type LookupCache = Record<string, CacheEntry<MealDBFullMeal>>;

async function getLookupCache(): Promise<LookupCache> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.MEALDB_LOOKUP_CACHE);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function saveLookupCache(cache: LookupCache): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.MEALDB_LOOKUP_CACHE, JSON.stringify(cache));
  } catch {
    // Ignore write failures
  }
}

export async function getCachedMealDetails(id: string): Promise<MealDBFullMeal | null> {
  const cache = await getLookupCache();
  const entry = cache[id];
  if (!entry) return null;
  if (Date.now() - entry.timestamp > LOOKUP_TTL) return null;
  return entry.data;
}

export async function cacheMealDetails(id: string, meal: MealDBFullMeal): Promise<void> {
  const cache = await getLookupCache();
  cache[id] = { data: meal, timestamp: Date.now() };

  // Evict oldest entries if > MAX_LOOKUP_ENTRIES
  const keys = Object.keys(cache);
  if (keys.length > MAX_LOOKUP_ENTRIES) {
    const sorted = keys.sort((a, b) => cache[a].timestamp - cache[b].timestamp);
    for (let i = 0; i < keys.length - MAX_LOOKUP_ENTRIES; i++) {
      delete cache[sorted[i]];
    }
  }

  await saveLookupCache(cache);
}

// --- Suggestions cache (category-based, 4h TTL) ---

const SUGGESTIONS_TTL = 4 * 60 * 60 * 1000; // 4 hours

type SuggestionsCache = Record<string, CacheEntry<MealDBFilterResult[]>>;

async function getSuggestionsCache(): Promise<SuggestionsCache> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEYS.MEALDB_SUGGESTIONS_CACHE);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function saveSuggestionsCache(cache: SuggestionsCache): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.MEALDB_SUGGESTIONS_CACHE, JSON.stringify(cache));
  } catch {
    // Ignore write failures
  }
}

export async function getCachedSuggestions(key: string): Promise<MealDBFilterResult[] | null> {
  const cache = await getSuggestionsCache();
  const entry = cache[key];
  if (!entry) return null;
  if (Date.now() - entry.timestamp > SUGGESTIONS_TTL) return null;
  return entry.data;
}

export async function cacheSuggestions(key: string, results: MealDBFilterResult[]): Promise<void> {
  const cache = await getSuggestionsCache();
  cache[key] = { data: results, timestamp: Date.now() };
  await saveSuggestionsCache(cache);
}

// --- Clear all MealDB cache ---

export async function clearMealDBCache(): Promise<void> {
  try {
    await AsyncStorage.multiRemove([
      STORAGE_KEYS.MEALDB_FILTER_CACHE,
      STORAGE_KEYS.MEALDB_LOOKUP_CACHE,
      STORAGE_KEYS.MEALDB_SUGGESTIONS_CACHE,
    ]);
  } catch {
    // Ignore
  }
}
