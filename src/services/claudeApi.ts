import { MealPlan, Meal, Recipe, DayPlan } from '../utils/types';
import { buildMealPlanPrompt, buildRecipePrompt, buildSwapMealPrompt } from '../utils/promptBuilder';

// In production, this should point to your backend server
// NEVER expose your API key in the mobile app
const API_BASE_URL = 'http://192.168.1.6:3001/api';

export async function generateMealPlan(vegetables: string[], days: number): Promise<MealPlan> {
  const { system, user } = buildMealPlanPrompt(vegetables, days);

  const response = await fetch(`${API_BASE_URL}/generate-meal-plan`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, user, vegetables, days }),
  });

  if (!response.ok) {
    throw new Error(`Failed to generate meal plan: ${response.statusText}`);
  }

  const data = await response.json();

  const mealPlan: MealPlan = {
    id: Date.now().toString(),
    createdAt: new Date().toISOString(),
    vegetables,
    days: data.days.map((day: any) => ({
      day: day.day,
      meals: day.meals.map((meal: any) => ({
        id: `${day.day}-${meal.type}-${Date.now()}`,
        type: meal.type,
        dishName: meal.dishName,
        description: meal.description,
        cookTime: meal.cookTime,
        difficulty: meal.difficulty,
      })),
    })),
  };

  return mealPlan;
}

export async function generateRecipe(dishName: string, vegetables: string[]): Promise<Recipe> {
  const { system, user } = buildRecipePrompt(dishName, vegetables);

  const response = await fetch(`${API_BASE_URL}/generate-recipe`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, user }),
  });

  if (!response.ok) {
    throw new Error(`Failed to generate recipe: ${response.statusText}`);
  }

  return await response.json();
}

export async function swapMeal(
  mealType: string,
  currentDish: string,
  vegetables: string[],
  existingDishes: string[]
): Promise<Meal> {
  const { system, user } = buildSwapMealPrompt(mealType, currentDish, vegetables, existingDishes);

  const response = await fetch(`${API_BASE_URL}/swap-meal`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ system, user }),
  });

  if (!response.ok) {
    throw new Error(`Failed to swap meal: ${response.statusText}`);
  }

  const data = await response.json();
  return {
    id: `swap-${Date.now()}`,
    type: data.type,
    dishName: data.dishName,
    description: data.description,
    cookTime: data.cookTime,
    difficulty: data.difficulty,
  };
}

export async function recognizeVegetables(imageBase64: string): Promise<string[]> {
  const response = await fetch(`${API_BASE_URL}/recognize-veggies`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ image: imageBase64 }),
  });

  if (!response.ok) {
    throw new Error(`Failed to recognize vegetables: ${response.statusText}`);
  }

  const data = await response.json();
  return data.vegetables || [];
}
