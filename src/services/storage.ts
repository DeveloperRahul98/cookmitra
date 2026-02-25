import AsyncStorage from '@react-native-async-storage/async-storage';
import { MealPlan, Recipe, MyShoppingItem } from '../utils/types';

export const STORAGE_KEYS = {
  FRIDGE: 'rahulskitchen_fridge',
  FAVORITES: 'rahulskitchen_favorites',
  HISTORY: 'rahulskitchen_history',
  PANTRY: 'rahulskitchen_pantry',
  CUISINE_PREFS: 'rahulskitchen_cuisine_prefs',
  USER_NAME: 'rahulskitchen_username',
  DIET_MODE: 'rahulskitchen_diet_mode',
  LANGUAGE: 'rahulskitchen_language',
  DARK_MODE: 'rahulskitchen_dark_mode',
  RATINGS: 'rahulskitchen_ratings',
  ONBOARDING: 'rahulskitchen_onboarding',
  MY_SHOPPING: 'rahulskitchen_my_shopping',
  MEALDB_FILTER_CACHE: 'rahulskitchen_mealdb_filter_cache',
  MEALDB_LOOKUP_CACHE: 'rahulskitchen_mealdb_lookup_cache',
  MEALDB_SUGGESTIONS_CACHE: 'rahulskitchen_mealdb_suggestions_cache',
  TRANSLATION_CACHE: 'rahulskitchen_translation_cache',
  COOKING_LOG: 'rahulskitchen_cooking_log',
  STREAK_DATA: 'rahulskitchen_streak_data',
  BADGES: 'rahulskitchen_badges',
  DAILY_CHALLENGE: 'rahulskitchen_daily_challenge',
};

const KEYS = STORAGE_KEYS;

// --- User Profile ---

export async function getUserName(): Promise<string | null> {
  return await AsyncStorage.getItem(KEYS.USER_NAME);
}

export async function saveUserName(name: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.USER_NAME, name);
}

// --- Diet Mode ---

export type DietMode = 'veg' | 'nonveg';

export async function getDietMode(): Promise<DietMode> {
  const mode = await AsyncStorage.getItem(KEYS.DIET_MODE);
  return (mode as DietMode) || 'veg';
}

export async function saveDietMode(mode: DietMode): Promise<void> {
  await AsyncStorage.setItem(KEYS.DIET_MODE, mode);
}

// --- Fridge (list of vegetable names) ---

export async function getFridgeItems(): Promise<string[]> {
  const data = await AsyncStorage.getItem(KEYS.FRIDGE);
  return data ? JSON.parse(data) : [];
}

export async function saveFridgeItems(items: string[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.FRIDGE, JSON.stringify(items));
}

export async function clearFridgeItems(): Promise<void> {
  await AsyncStorage.setItem(KEYS.FRIDGE, JSON.stringify([]));
}

// --- Favorite Recipes ---

export async function getFavoriteRecipes(): Promise<Recipe[]> {
  const data = await AsyncStorage.getItem(KEYS.FAVORITES);
  return data ? JSON.parse(data) : [];
}

export async function addFavoriteRecipe(recipe: Recipe): Promise<void> {
  const favorites = await getFavoriteRecipes();
  const exists = favorites.some((f) => f.dishName === recipe.dishName);
  if (!exists) {
    favorites.unshift(recipe);
    await AsyncStorage.setItem(KEYS.FAVORITES, JSON.stringify(favorites));
  }
}

export async function removeFavoriteRecipe(dishName: string): Promise<void> {
  const favorites = await getFavoriteRecipes();
  const filtered = favorites.filter((f) => f.dishName !== dishName);
  await AsyncStorage.setItem(KEYS.FAVORITES, JSON.stringify(filtered));
}

export async function isFavorite(dishName: string): Promise<boolean> {
  const favorites = await getFavoriteRecipes();
  return favorites.some((f) => f.dishName === dishName);
}

// --- Meal Plan History ---

export async function getMealPlanHistory(): Promise<MealPlan[]> {
  const data = await AsyncStorage.getItem(KEYS.HISTORY);
  return data ? JSON.parse(data) : [];
}

export async function saveMealPlanToHistory(plan: MealPlan): Promise<void> {
  const history = await getMealPlanHistory();
  history.unshift(plan);
  // Keep only last 20 plans
  const trimmed = history.slice(0, 20);
  await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(trimmed));
}

export async function deleteMealPlanFromHistory(planId: string): Promise<void> {
  const history = await getMealPlanHistory();
  const filtered = history.filter((p) => p.id !== planId);
  await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify(filtered));
}

export async function clearAllFavorites(): Promise<void> {
  await AsyncStorage.setItem(KEYS.FAVORITES, JSON.stringify([]));
}

export async function clearAllHistory(): Promise<void> {
  await AsyncStorage.setItem(KEYS.HISTORY, JSON.stringify([]));
}

export async function clearAllData(): Promise<void> {
  await AsyncStorage.multiRemove([KEYS.FRIDGE, KEYS.FAVORITES, KEYS.HISTORY]);
}

// --- Dark Mode ---

export async function getDarkMode(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEYS.DARK_MODE);
  return val === 'true';
}

export async function saveDarkMode(enabled: boolean): Promise<void> {
  await AsyncStorage.setItem(KEYS.DARK_MODE, String(enabled));
}

// --- Recipe Ratings ---

export async function getRating(dishName: string): Promise<number | null> {
  const data = await AsyncStorage.getItem(KEYS.RATINGS);
  const ratings: Record<string, number> = data ? JSON.parse(data) : {};
  return ratings[dishName] ?? null;
}

export async function saveRating(dishName: string, rating: number): Promise<void> {
  const data = await AsyncStorage.getItem(KEYS.RATINGS);
  const ratings: Record<string, number> = data ? JSON.parse(data) : {};
  ratings[dishName] = rating;
  await AsyncStorage.setItem(KEYS.RATINGS, JSON.stringify(ratings));
}

export async function getAllRatings(): Promise<Record<string, number>> {
  const data = await AsyncStorage.getItem(KEYS.RATINGS);
  return data ? JSON.parse(data) : {};
}

// --- Pantry Items ---

export async function getPantryItems(): Promise<string[] | null> {
  const data = await AsyncStorage.getItem(KEYS.PANTRY);
  return data ? JSON.parse(data) : null; // null = never set, use all defaults
}

export async function savePantryItems(items: string[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.PANTRY, JSON.stringify(items));
}

// --- Cuisine Preferences ---

export async function getCuisinePreferences(): Promise<string[]> {
  const data = await AsyncStorage.getItem(KEYS.CUISINE_PREFS);
  return data ? JSON.parse(data) : [];
}

export async function saveCuisinePreferences(prefs: string[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.CUISINE_PREFS, JSON.stringify(prefs));
}

// --- Onboarding ---

export async function isOnboardingComplete(): Promise<boolean> {
  const val = await AsyncStorage.getItem(KEYS.ONBOARDING);
  return val === 'true';
}

export async function markOnboardingComplete(): Promise<void> {
  await AsyncStorage.setItem(KEYS.ONBOARDING, 'true');
}

// --- My Shopping List ---

export async function getMyShoppingList(): Promise<MyShoppingItem[]> {
  const data = await AsyncStorage.getItem(KEYS.MY_SHOPPING);
  return data ? JSON.parse(data) : [];
}

export async function saveMyShoppingList(items: MyShoppingItem[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.MY_SHOPPING, JSON.stringify(items));
}
