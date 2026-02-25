import { Recipe, Ingredient, NutritionInfo } from './types';
import { LocalRecipe } from './recipeDatabase';
import { MealDBFullMeal } from '../services/themealdbApi';

// --- Meat/fish keywords for diet type detection ---

const NON_VEG_KEYWORDS = [
  'chicken', 'beef', 'pork', 'lamb', 'mutton', 'fish', 'salmon', 'tuna', 'cod',
  'prawns', 'shrimp', 'crab', 'lobster', 'bacon', 'sausage', 'turkey', 'duck',
  'veal', 'venison', 'goat', 'anchov', 'sardine', 'mackerel', 'ham', 'mince',
];

// --- Category → mealType mapping ---

const CATEGORY_TO_MEAL_TYPE: Record<string, ('breakfast' | 'lunch' | 'dinner')[]> = {
  'Breakfast': ['breakfast'],
  'Starter': ['lunch', 'dinner'],
  'Side': ['lunch', 'dinner'],
  'Dessert': ['lunch', 'dinner'],
  'Pasta': ['lunch', 'dinner'],
  'Seafood': ['lunch', 'dinner'],
  'Beef': ['lunch', 'dinner'],
  'Chicken': ['lunch', 'dinner'],
  'Lamb': ['lunch', 'dinner'],
  'Pork': ['lunch', 'dinner'],
  'Goat': ['lunch', 'dinner'],
  'Miscellaneous': ['lunch', 'dinner'],
  'Vegan': ['lunch', 'dinner'],
  'Vegetarian': ['lunch', 'dinner'],
};

// --- Estimated nutrition by category ---

const CATEGORY_NUTRITION: Record<string, NutritionInfo> = {
  'Breakfast': { calories: 350, protein: 12, carbs: 45, fat: 14, fiber: 3 },
  'Starter': { calories: 200, protein: 8, carbs: 20, fat: 10, fiber: 2 },
  'Side': { calories: 180, protein: 6, carbs: 22, fat: 8, fiber: 3 },
  'Dessert': { calories: 400, protein: 6, carbs: 55, fat: 18, fiber: 1 },
  'Vegetarian': { calories: 320, protein: 14, carbs: 40, fat: 12, fiber: 5 },
  'Vegan': { calories: 300, protein: 12, carbs: 42, fat: 10, fiber: 6 },
  'Chicken': { calories: 380, protein: 30, carbs: 25, fat: 16, fiber: 2 },
  'Beef': { calories: 420, protein: 32, carbs: 20, fat: 22, fiber: 2 },
  'Lamb': { calories: 410, protein: 28, carbs: 22, fat: 20, fiber: 2 },
  'Pork': { calories: 400, protein: 26, carbs: 24, fat: 20, fiber: 2 },
  'Goat': { calories: 380, protein: 28, carbs: 20, fat: 18, fiber: 2 },
  'Seafood': { calories: 300, protein: 28, carbs: 18, fat: 12, fiber: 1 },
  'Pasta': { calories: 450, protein: 16, carbs: 58, fat: 14, fiber: 3 },
  'Miscellaneous': { calories: 350, protein: 15, carbs: 35, fat: 15, fiber: 3 },
};

const DEFAULT_NUTRITION: NutritionInfo = { calories: 350, protein: 15, carbs: 35, fat: 15, fiber: 3 };

// --- Helper functions ---

function extractIngredients(meal: MealDBFullMeal, fridgeItems: string[]): Ingredient[] {
  const ingredients: Ingredient[] = [];
  const fridgeLower = fridgeItems.map(f => f.toLowerCase());

  for (let i = 1; i <= 20; i++) {
    const name = meal[`strIngredient${i}`];
    const measure = meal[`strMeasure${i}`];
    if (!name || name.trim() === '') continue;

    const nameTrimmed = name.trim();
    const measureTrimmed = (measure || '').trim();

    const fromFridge = fridgeLower.some(f =>
      nameTrimmed.toLowerCase().includes(f) || f.includes(nameTrimmed.toLowerCase())
    );

    ingredients.push({
      name: nameTrimmed,
      quantity: measureTrimmed || 'to taste',
      fromFridge,
    });
  }

  return ingredients;
}

function parseInstructions(instructions: string): string[] {
  if (!instructions) return ['Follow the recipe instructions.'];

  // Strategy 1: Split by \r\n
  let steps = instructions.split(/\r\n|\n/).map(s => s.trim()).filter(s => s.length > 0);

  // If that gives good results (3+ steps), use it
  if (steps.length >= 3) {
    return steps.filter(s => s.length >= 10).slice(0, 15);
  }

  // Strategy 2: Split by numbered patterns (e.g., "1.", "Step 1")
  const numbered = instructions.split(/(?:Step\s+)?\d+[\.\)]\s+/i).map(s => s.trim()).filter(s => s.length > 0);
  if (numbered.length >= 3) {
    return numbered.filter(s => s.length >= 10).slice(0, 15);
  }

  // Strategy 3: Split by sentences (period followed by space and capital)
  const sentences = instructions.split(/\.\s+(?=[A-Z])/).map(s => s.trim().replace(/\.$/, '').trim()).filter(s => s.length > 0);
  if (sentences.length >= 2) {
    return sentences.filter(s => s.length >= 10).slice(0, 15);
  }

  // Fallback: return as single step
  return [instructions.trim()];
}

function mapMealType(category: string): ('breakfast' | 'lunch' | 'dinner')[] {
  return CATEGORY_TO_MEAL_TYPE[category] || ['lunch', 'dinner'];
}

function determineDietType(ingredients: Ingredient[]): 'veg' | 'nonveg' {
  for (const ing of ingredients) {
    const lower = ing.name.toLowerCase();
    if (NON_VEG_KEYWORDS.some(kw => lower.includes(kw))) {
      return 'nonveg';
    }
  }
  return 'veg';
}

function estimateDifficulty(ingredientCount: number): 'Easy' | 'Medium' | 'Hard' {
  if (ingredientCount <= 5) return 'Easy';
  if (ingredientCount <= 10) return 'Medium';
  return 'Hard';
}

function estimateNutrition(category: string): NutritionInfo {
  return CATEGORY_NUTRITION[category] || DEFAULT_NUTRITION;
}

function generateDescription(meal: MealDBFullMeal): string {
  const parts: string[] = [];
  if (meal.strArea && meal.strArea !== 'Unknown') {
    parts.push(meal.strArea);
  }
  if (meal.strCategory) {
    parts.push(meal.strCategory.toLowerCase());
  }
  if (parts.length > 0) {
    return `A delicious ${parts.join(' ')} dish from TheMealDB`;
  }
  return 'A delicious dish from TheMealDB';
}

function parseTags(meal: MealDBFullMeal): string[] {
  const tags: string[] = [];
  if (meal.strArea && meal.strArea !== 'Unknown') {
    tags.push(meal.strArea.toLowerCase());
  }
  if (meal.strTags) {
    const parsed = meal.strTags.split(',').map(t => t.trim().toLowerCase()).filter(t => t.length > 0);
    tags.push(...parsed);
  }
  return tags;
}

function estimateCookTime(category: string): string {
  const quick = ['Starter', 'Side', 'Breakfast'];
  if (quick.includes(category)) return '20 mins';
  return '40 mins';
}

function estimatePrepTime(ingredientCount: number): string {
  if (ingredientCount <= 5) return '10 mins';
  if (ingredientCount <= 10) return '15 mins';
  return '20 mins';
}

// --- Main conversion functions ---

export function convertToLocalRecipe(
  meal: MealDBFullMeal,
  fridgeItems: string[]
): LocalRecipe {
  const ingredients = extractIngredients(meal, fridgeItems);
  const fridgeLower = fridgeItems.map(f => f.toLowerCase());

  // Determine which veggies from fridge are required/optional
  const ingredientNames = ingredients.map(i => i.name.toLowerCase());
  const requiredVeggies: string[] = [];
  const optionalVeggies: string[] = [];

  for (const item of fridgeItems) {
    if (ingredientNames.some(n => n.includes(item.toLowerCase()) || item.toLowerCase().includes(n))) {
      requiredVeggies.push(item);
    }
  }

  return {
    id: `mealdb-${meal.idMeal}`,
    dishName: meal.strMeal,
    description: generateDescription(meal),
    mealType: mapMealType(meal.strCategory),
    requiredVeggies,
    optionalVeggies,
    dietType: determineDietType(ingredients),
    tags: parseTags(meal),
    servings: 4,
    prepTime: estimatePrepTime(ingredients.length),
    cookTime: estimateCookTime(meal.strCategory),
    difficulty: estimateDifficulty(ingredients.length),
    ingredients,
    steps: parseInstructions(meal.strInstructions),
    nutrition: estimateNutrition(meal.strCategory),
  };
}

export function convertToRecipe(
  meal: MealDBFullMeal,
  fridgeItems: string[]
): Recipe {
  const ingredients = extractIngredients(meal, fridgeItems);

  return {
    dishName: meal.strMeal,
    description: generateDescription(meal),
    servings: 4,
    prepTime: estimatePrepTime(ingredients.length),
    cookTime: estimateCookTime(meal.strCategory),
    difficulty: estimateDifficulty(ingredients.length),
    ingredients,
    steps: parseInstructions(meal.strInstructions),
    nutrition: estimateNutrition(meal.strCategory),
  };
}
