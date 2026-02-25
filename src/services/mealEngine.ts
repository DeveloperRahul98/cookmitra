import { MealPlan, Meal, DayPlan, Recipe, AlmostMatchingMeal } from '../utils/types';
import { RECIPE_DATABASE, LocalRecipe } from '../utils/recipeDatabase';
import { VEGGIE_LIST } from '../utils/veggieList';
import { searchByIngredients, getMealById } from './themealdbApi';
import { convertToLocalRecipe, convertToRecipe } from '../utils/mealdbAdapter';
import { getCachedMealDetails, cacheMealDetails } from './mealdbCache';

function scoreRecipe(recipe: LocalRecipe, vegetables: string[], cuisinePrefs: string[] = []): number {
  const veggiesLower = vegetables.map((v) => v.toLowerCase());
  let score = 0;

  // At least one of the user's veggies must be a required ingredient
  // Skip recipes where the user's veggies are only optional additions
  const matchedRequired = recipe.requiredVeggies.filter((req) =>
    veggiesLower.includes(req.toLowerCase())
  );
  if (matchedRequired.length === 0) {
    return 0;
  }

  // All required veggies must be present - if any missing, score is 0
  for (const req of recipe.requiredVeggies) {
    if (!veggiesLower.includes(req.toLowerCase())) {
      return 0;
    }
    score += 10;
  }

  // Optional veggies boost the score
  for (const opt of recipe.optionalVeggies) {
    if (veggiesLower.includes(opt.toLowerCase())) {
      score += 5;
    }
  }

  // Cuisine preference boost
  if (cuisinePrefs.length > 0) {
    const matchedTags = recipe.tags.filter((tag) => cuisinePrefs.includes(tag)).length;
    score += matchedTags * 3;
  }

  return score;
}

function parseCookTimeMins(cookTime: string): number {
  const hourMatch = cookTime.match(/(\d+)\s*h/i);
  const minMatch = cookTime.match(/(\d+)\s*m/i);
  let total = 0;
  if (hourMatch) total += parseInt(hourMatch[1]) * 60;
  if (minMatch) total += parseInt(minMatch[1]);
  if (total === 0) {
    const numMatch = cookTime.match(/(\d+)/);
    if (numMatch) total = parseInt(numMatch[1]);
  }
  return total;
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function pickRecipes(
  mealType: 'breakfast' | 'lunch' | 'dinner',
  vegetables: string[],
  count: number,
  usedDishNames: Set<string>,
  dietMode: 'veg' | 'nonveg' = 'veg',
  cuisinePrefs: string[] = [],
  cookTimeRange?: { min?: number; max?: number }
): LocalRecipe[] {
  const candidates = RECIPE_DATABASE
    .filter((r) => r.mealType.includes(mealType))
    .filter((r) => r.dietType === dietMode)
    .filter((r) => !usedDishNames.has(r.dishName))
    .filter((r) => {
      if (!cookTimeRange) return true;
      const mins = parseCookTimeMins(r.cookTime);
      if (cookTimeRange.min && mins < cookTimeRange.min) return false;
      if (cookTimeRange.max && mins > cookTimeRange.max) return false;
      return true;
    })
    .map((r) => ({ recipe: r, score: scoreRecipe(r, vegetables, cuisinePrefs) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);

  // Take top candidates and shuffle among equally-scored ones for variety
  const picked: LocalRecipe[] = [];
  let remaining = [...candidates];

  for (let i = 0; i < count && remaining.length > 0; i++) {
    const topScore = remaining[0].score;
    const topTier = remaining.filter((r) => r.score >= topScore * 0.7);
    const shuffledTier = shuffleArray(topTier);
    const selected = shuffledTier[0];
    picked.push(selected.recipe);
    usedDishNames.add(selected.recipe.dishName);
    remaining = remaining.filter((r) => r.recipe.id !== selected.recipe.id);
  }

  return picked;
}

export function generateLocalMealPlan(vegetables: string[], days: number, dietMode: 'veg' | 'nonveg' = 'veg', cuisinePrefs: string[] = [], cookTimeRange?: { min?: number; max?: number }): MealPlan {
  const usedDishNames = new Set<string>();
  const dayPlans: DayPlan[] = [];
  let hasRepeatedMeals = false;

  for (let d = 1; d <= days; d++) {
    const meals: Meal[] = [];

    for (const mealType of ['breakfast', 'lunch', 'dinner'] as const) {
      const recipes = pickRecipes(mealType, vegetables, 1, usedDishNames, dietMode, cuisinePrefs, cookTimeRange);

      if (recipes.length > 0) {
        const recipe = recipes[0];
        meals.push({
          id: `${d}-${mealType}-${Date.now()}-${Math.random()}`,
          type: mealType,
          dishName: recipe.dishName,
          description: recipe.description,
          cookTime: recipe.cookTime,
          difficulty: recipe.difficulty,
        });
      }
      // No fallback to random recipes — only show meals that match the user's vegetables
    }

    dayPlans.push({ day: d, meals });
  }

  return {
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    vegetables,
    days: dayPlans,
    hasRepeatedMeals,
  };
}

export function getLocalRecipe(dishName: string, vegetables: string[]): Recipe | null {
  const recipe = RECIPE_DATABASE.find(
    (r) => r.dishName.toLowerCase() === dishName.toLowerCase()
  );

  if (!recipe) return null;

  const veggiesLower = vegetables.map((v) => v.toLowerCase());

  // Mark which ingredients are from the fridge
  const ingredients = recipe.ingredients.map((ing) => ({
    ...ing,
    fromFridge: veggiesLower.some((v) => ing.name.toLowerCase().includes(v)),
  }));

  return {
    dishName: recipe.dishName,
    description: recipe.description,
    servings: recipe.servings,
    prepTime: recipe.prepTime,
    cookTime: recipe.cookTime,
    difficulty: recipe.difficulty,
    ingredients,
    steps: recipe.steps,
    stepsHi: recipe.stepsHi,
    stepsTe: recipe.stepsTe,
    nutrition: recipe.nutrition,
  };
}

export function getCurrentMealType(): 'breakfast' | 'lunch' | 'dinner' {
  const hour = new Date().getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 16) return 'lunch';
  return 'dinner';
}

export function generateQuickMeal(
  vegetables: string[],
  dietMode: 'veg' | 'nonveg' = 'veg',
  cuisinePrefs: string[] = [],
  cookTimeRange?: { min?: number; max?: number }
): Meal | null {
  const mealType = getCurrentMealType();
  const usedDishNames = new Set<string>();
  const recipes = pickRecipes(mealType, vegetables, 1, usedDishNames, dietMode, cuisinePrefs, cookTimeRange);

  if (recipes.length > 0) {
    const recipe = recipes[0];
    return {
      id: `quick-${Date.now()}`,
      type: mealType,
      dishName: recipe.dishName,
      description: recipe.description,
      cookTime: recipe.cookTime,
      difficulty: recipe.difficulty,
    };
  }

  // No fallback to random recipes — only show meals that match the user's vegetables
  return null;
}

export function swapLocalMeal(
  mealType: 'breakfast' | 'lunch' | 'dinner',
  currentDish: string,
  vegetables: string[],
  existingDishes: string[],
  dietMode: 'veg' | 'nonveg' = 'veg',
  cuisinePrefs: string[] = [],
  cookTimeRange?: { min?: number; max?: number }
): Meal | null {
  const usedDishNames = new Set(existingDishes);
  const recipes = pickRecipes(mealType, vegetables, 1, usedDishNames, dietMode, cuisinePrefs, cookTimeRange);

  if (recipes.length > 0) {
    const recipe = recipes[0];
    return {
      id: `swap-${Date.now()}`,
      type: mealType,
      dishName: recipe.dishName,
      description: recipe.description,
      cookTime: recipe.cookTime,
      difficulty: recipe.difficulty,
    };
  }

  // No fallback to random recipes — only show meals that match the user's vegetables
  return null;
}

// ============================================================
// TheMealDB Hybrid Functions
// ============================================================

interface ExternalRecipe extends LocalRecipe {
  thumbnailUrl?: string;
}

export async function fetchExternalRecipes(
  vegetables: string[],
  dietMode: 'veg' | 'nonveg' = 'veg',
  limit: number = 20
): Promise<ExternalRecipe[]> {
  try {
    const results = await searchByIngredients(vegetables, limit);
    if (results.length === 0) return [];

    const topResults = results.slice(0, Math.min(limit, 15));
    const recipes: ExternalRecipe[] = [];

    for (const result of topResults) {
      try {
        let fullMeal = await getCachedMealDetails(result.meal.idMeal);
        if (!fullMeal) {
          fullMeal = await getMealById(result.meal.idMeal);
          if (fullMeal) {
            await cacheMealDetails(result.meal.idMeal, fullMeal);
          }
        }
        if (!fullMeal) continue;

        const localRecipe = convertToLocalRecipe(fullMeal, vegetables);
        if (dietMode === 'veg' && localRecipe.dietType === 'nonveg') continue;

        recipes.push({
          ...localRecipe,
          thumbnailUrl: fullMeal.strMealThumb || undefined,
        });
      } catch {
        continue;
      }
    }

    // Sort: Indian first, then by matched ingredient count
    recipes.sort((a, b) => {
      const aIsIndian = a.tags.includes('indian') ? 1 : 0;
      const bIsIndian = b.tags.includes('indian') ? 1 : 0;
      if (bIsIndian !== aIsIndian) return bIsIndian - aIsIndian;
      return b.requiredVeggies.length - a.requiredVeggies.length;
    });

    return recipes;
  } catch {
    return [];
  }
}

export async function generateHybridMealPlan(
  vegetables: string[],
  days: number,
  dietMode: 'veg' | 'nonveg' = 'veg',
  cuisinePrefs: string[] = [],
  cookTimeRange?: { min?: number; max?: number }
): Promise<MealPlan> {
  // Try API first — provides recipe images
  try {
    const externalRecipes = await fetchExternalRecipes(vegetables, dietMode, days * 3 + 10);
    if (externalRecipes.length > 0) {
      const usedDishNames = new Set<string>();
      const dayPlans: DayPlan[] = [];
      let hasRepeatedMeals = false;

      for (let d = 1; d <= days; d++) {
        const meals: Meal[] = [];

        for (const mealType of ['breakfast', 'lunch', 'dinner'] as const) {
          // Try external recipe first (has images)
          const extMatch = externalRecipes.find(
            r => r.mealType.includes(mealType) && !usedDishNames.has(r.dishName) &&
            (!cookTimeRange || (() => {
              const mins = parseCookTimeMins(r.cookTime);
              return (!cookTimeRange.min || mins >= cookTimeRange.min) && (!cookTimeRange.max || mins <= cookTimeRange.max);
            })())
          );

          if (extMatch) {
            usedDishNames.add(extMatch.dishName);
            meals.push({
              id: `${d}-${mealType}-${Date.now()}-${Math.random()}`,
              type: mealType,
              dishName: extMatch.dishName,
              description: extMatch.description,
              cookTime: extMatch.cookTime,
              difficulty: extMatch.difficulty,
              source: 'mealdb',
              mealdbId: extMatch.id.replace('mealdb-', ''),
              thumbnailUrl: extMatch.thumbnailUrl,
            });
          } else {
            // Fill with local recipe only if it matches user's vegetables
            const localRecipes = pickRecipes(mealType, vegetables, 1, usedDishNames, dietMode, cuisinePrefs, cookTimeRange);
            if (localRecipes.length > 0) {
              const recipe = localRecipes[0];
              meals.push({
                id: `${d}-${mealType}-${Date.now()}-${Math.random()}`,
                type: mealType,
                dishName: recipe.dishName,
                description: recipe.description,
                cookTime: recipe.cookTime,
                difficulty: recipe.difficulty,
              });
            }
            // No fallback to random recipes — only show meals that match the user's vegetables
          }
        }

        dayPlans.push({ day: d, meals });
      }

      return {
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        vegetables,
        days: dayPlans,
        hasRepeatedMeals,
      };
    }
  } catch {
    // API failed — fall through to local
  }

  // Fallback: local-only plan
  return generateLocalMealPlan(vegetables, days, dietMode, cuisinePrefs, cookTimeRange);
}

export async function generateHybridQuickMeal(
  vegetables: string[],
  dietMode: 'veg' | 'nonveg' = 'veg',
  cuisinePrefs: string[] = [],
  cookTimeRange?: { min?: number; max?: number }
): Promise<Meal | null> {
  const mealType = getCurrentMealType();

  // Try API first — provides recipe images
  try {
    const externalRecipes = await fetchExternalRecipes(vegetables, dietMode, 5);
    const filtered = cookTimeRange
      ? externalRecipes.filter((r) => {
          const mins = parseCookTimeMins(r.cookTime);
          return (!cookTimeRange.min || mins >= cookTimeRange.min) && (!cookTimeRange.max || mins <= cookTimeRange.max);
        })
      : externalRecipes;
    if (filtered.length > 0) {
      const match = filtered.find(r => r.mealType.includes(mealType)) || filtered[0];
      return {
        id: `quick-mealdb-${Date.now()}`,
        type: mealType,
        dishName: match.dishName,
        description: match.description,
        cookTime: match.cookTime,
        difficulty: match.difficulty,
        source: 'mealdb',
        mealdbId: match.id.replace('mealdb-', ''),
        thumbnailUrl: match.thumbnailUrl,
      };
    }
  } catch {
    // API failed — fall through to local
  }

  // Fallback: local recipes
  return generateQuickMeal(vegetables, dietMode, cuisinePrefs, cookTimeRange);
}

// ============================================================
// Almost-Matching Recipes
// ============================================================

export function findAlmostMatching(
  vegetables: string[],
  mealType: 'breakfast' | 'lunch' | 'dinner',
  dietMode: 'veg' | 'nonveg' = 'veg',
  limit: number = 3,
  cookTimeRange?: { min?: number; max?: number }
): AlmostMatchingMeal[] {
  const veggiesLower = vegetables.map((v) => v.toLowerCase());

  const candidates = RECIPE_DATABASE
    .filter((r) => r.mealType.includes(mealType))
    .filter((r) => r.dietType === dietMode)
    .filter((r) => r.requiredVeggies.length > 0)
    .filter((r) => {
      if (!cookTimeRange) return true;
      const mins = parseCookTimeMins(r.cookTime);
      return (!cookTimeRange.min || mins >= cookTimeRange.min) && (!cookTimeRange.max || mins <= cookTimeRange.max);
    })
    .map((r) => {
      const matched = r.requiredVeggies.filter((v) =>
        veggiesLower.includes(v.toLowerCase())
      );
      const missing = r.requiredVeggies.filter((v) =>
        !veggiesLower.includes(v.toLowerCase())
      );
      return { recipe: r, matched, missing };
    })
    .filter((r) => r.missing.length >= 1 && r.missing.length <= 2)
    .filter((r) => r.matched.length > 0)
    .sort((a, b) => {
      if (a.missing.length !== b.missing.length) return a.missing.length - b.missing.length;
      return b.matched.length - a.matched.length;
    })
    .slice(0, limit);

  return candidates.map((c, i) => ({
    id: `almost-${c.recipe.id}-${i}`,
    type: mealType,
    dishName: c.recipe.dishName,
    description: c.recipe.description,
    cookTime: c.recipe.cookTime,
    difficulty: c.recipe.difficulty,
    missingVeggies: c.missing,
  }));
}

// ============================================================
// Smart Veggie Suggestions
// ============================================================

export function getVeggieSuggestions(
  currentFridge: string[],
  dietMode: 'veg' | 'nonveg' = 'veg',
  limit: number = 3
): { veggieName: string; newRecipeCount: number; sampleRecipes: string[] }[] {
  const fridgeLower = currentFridge.map((v) => v.toLowerCase());

  const allVeggieNames = VEGGIE_LIST
    .filter((v) => dietMode === 'veg' ? v.category !== 'protein' : true)
    .map((v) => v.name)
    .filter((name) => !fridgeLower.includes(name.toLowerCase()));

  const suggestions = allVeggieNames.map((veggieName) => {
    let newRecipeCount = 0;
    const sampleRecipes: string[] = [];

    for (const recipe of RECIPE_DATABASE) {
      if (dietMode === 'veg' && recipe.dietType === 'nonveg') continue;

      const currentlyMatches = scoreRecipe(recipe, currentFridge) > 0;
      if (currentlyMatches) continue;

      const wouldMatch = scoreRecipe(recipe, [...currentFridge, veggieName]) > 0;
      if (wouldMatch) {
        newRecipeCount++;
        if (sampleRecipes.length < 2) {
          sampleRecipes.push(recipe.dishName);
        }
      }
    }

    return { veggieName, newRecipeCount, sampleRecipes };
  });

  return suggestions
    .filter((s) => s.newRecipeCount > 0)
    .sort((a, b) => b.newRecipeCount - a.newRecipeCount)
    .slice(0, limit);
}

export async function getMealDBRecipe(mealdbId: string, vegetables: string[]): Promise<Recipe | null> {
  try {
    let fullMeal = await getCachedMealDetails(mealdbId);
    if (!fullMeal) {
      fullMeal = await getMealById(mealdbId);
      if (fullMeal) {
        await cacheMealDetails(mealdbId, fullMeal);
      }
    }
    if (!fullMeal) return null;
    return convertToRecipe(fullMeal, vegetables);
  } catch {
    return null;
  }
}
