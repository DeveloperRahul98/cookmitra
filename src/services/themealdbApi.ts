const BASE_URL = 'https://www.themealdb.com/api/json/v1/1';

// --- Raw response types from TheMealDB ---

export interface MealDBFilterResult {
  idMeal: string;
  strMeal: string;
  strMealThumb: string;
}

export interface MealDBFullMeal {
  idMeal: string;
  strMeal: string;
  strCategory: string;
  strArea: string;
  strInstructions: string;
  strMealThumb: string;
  strTags: string | null;
  strYoutube: string | null;
  strSource: string | null;
  [key: string]: string | null;
}

// --- Ingredient name mapping (app veggie names → TheMealDB names) ---

const VEGGIE_TO_MEALDB: Record<string, string[]> = {
  'Potato': ['Potatoes', 'Potato'],
  'Tomato': ['Tomatoes', 'Chopped Tomatoes', 'Tomato'],
  'Carrot': ['Carrots', 'Carrot'],
  'Spinach': ['Spinach', 'Baby Spinach'],
  'Cauliflower': ['Cauliflower'],
  'Cabbage': ['Cabbage'],
  'Eggplant': ['Aubergine'],
  'Green Peas': ['Peas', 'Frozen Peas'],
  'Capsicum': ['Red Pepper', 'Green Pepper', 'Yellow Pepper'],
  'Onion': ['Onions', 'Red Onions', 'Onion'],
  'Mushroom': ['Mushrooms', 'Chestnut Mushrooms'],
  'Broccoli': ['Broccoli'],
  'Corn': ['Sweetcorn'],
  'Cucumber': ['Cucumber'],
  'Beetroot': ['Beetroot'],
  'Radish': ['Radishes'],
  'Sweet Potato': ['Sweet Potatoes'],
  'Pumpkin': ['Pumpkin'],
  'Zucchini': ['Zucchini', 'Courgettes'],
  'French Beans': ['Green Beans'],
  'Garlic': ['Garlic', 'Garlic Clove', 'Minced Garlic'],
  'Ginger': ['Ginger', 'Fresh Ginger', 'Ginger Paste'],
  'Lemon': ['Lemon', 'Lemon Juice', 'Lemons'],
  // Protein
  'Chicken': ['Chicken', 'Chicken Breast', 'Chicken Thighs', 'Chicken Legs'],
  'Eggs': ['Eggs', 'Egg'],
  'Mutton': ['Lamb', 'Lamb Mince', 'Lamb Loin Chops'],
  'Fish': ['Salmon', 'White Fish', 'Cod', 'Tuna'],
  'Prawns': ['Prawns', 'King Prawns', 'Raw King Prawns'],
  'Lamb': ['Lamb', 'Lamb Mince'],
  'Minced Meat': ['Minced Beef', 'Lamb Mince', 'Minced Pork'],
};

function getMealDBIngredientNames(veggieNameFromApp: string): string[] {
  const mapped = VEGGIE_TO_MEALDB[veggieNameFromApp];
  if (mapped) return mapped;

  // Fallback heuristics: try as-is, then pluralized
  const names = [veggieNameFromApp];
  if (!veggieNameFromApp.endsWith('s')) {
    names.push(veggieNameFromApp + 's');
  }
  return names;
}

// --- Safe fetch with timeout ---

async function safeFetch<T>(url: string): Promise<T | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!response.ok) return null;
    return await response.json();
  } catch {
    return null;
  }
}

// --- API Functions ---

export async function filterByIngredient(ingredient: string): Promise<MealDBFilterResult[]> {
  const data = await safeFetch<{ meals: MealDBFilterResult[] | null }>(
    `${BASE_URL}/filter.php?i=${encodeURIComponent(ingredient)}`
  );
  return data?.meals || [];
}

export async function getMealById(id: string): Promise<MealDBFullMeal | null> {
  const data = await safeFetch<{ meals: MealDBFullMeal[] | null }>(
    `${BASE_URL}/lookup.php?i=${encodeURIComponent(id)}`
  );
  return data?.meals?.[0] || null;
}

export async function getIndianMeals(): Promise<MealDBFilterResult[]> {
  const data = await safeFetch<{ meals: MealDBFilterResult[] | null }>(
    `${BASE_URL}/filter.php?a=Indian`
  );
  return data?.meals || [];
}

export async function filterByCategory(category: string): Promise<MealDBFilterResult[]> {
  const data = await safeFetch<{ meals: MealDBFilterResult[] | null }>(
    `${BASE_URL}/filter.php?c=${encodeURIComponent(category)}`
  );
  return data?.meals || [];
}

// --- Multi-ingredient search with concurrency limiter ---

interface ScoredFilterResult {
  meal: MealDBFilterResult;
  matchCount: number;
  matchedIngredients: string[];
}

async function runWithConcurrency<T>(
  tasks: (() => Promise<T>)[],
  limit: number
): Promise<T[]> {
  const results: T[] = [];
  let index = 0;

  async function runNext(): Promise<void> {
    while (index < tasks.length) {
      const currentIndex = index++;
      results[currentIndex] = await tasks[currentIndex]();
    }
  }

  const workers = Array.from({ length: Math.min(limit, tasks.length) }, () => runNext());
  await Promise.allSettled(workers);
  return results;
}

export async function searchByIngredients(
  fridgeItems: string[],
  maxResults: number = 30
): Promise<ScoredFilterResult[]> {
  const mealMap = new Map<string, ScoredFilterResult>();

  // Build tasks: for each fridge item, try all mapped MealDB ingredient names
  const tasks: (() => Promise<{ ingredient: string; results: MealDBFilterResult[] }>)[] = [];

  for (const item of fridgeItems) {
    const mealdbNames = getMealDBIngredientNames(item);
    for (const name of mealdbNames) {
      tasks.push(async () => ({
        ingredient: item,
        results: await filterByIngredient(name),
      }));
    }
  }

  // Execute with concurrency limit of 5
  const allResults = await runWithConcurrency(tasks, 5);

  // Track which fridge items matched for each meal (deduplicate per fridge item)
  const mealIngredientSets = new Map<string, Set<string>>();

  for (const { ingredient, results } of allResults) {
    if (!results) continue;
    for (const meal of results) {
      if (!mealIngredientSets.has(meal.idMeal)) {
        mealIngredientSets.set(meal.idMeal, new Set());
        mealMap.set(meal.idMeal, {
          meal,
          matchCount: 0,
          matchedIngredients: [],
        });
      }
      const set = mealIngredientSets.get(meal.idMeal)!;
      if (!set.has(ingredient)) {
        set.add(ingredient);
        const entry = mealMap.get(meal.idMeal)!;
        entry.matchCount++;
        entry.matchedIngredients.push(ingredient);
      }
    }
  }

  // Sort by match count descending
  return Array.from(mealMap.values())
    .sort((a, b) => b.matchCount - a.matchCount)
    .slice(0, maxResults);
}
