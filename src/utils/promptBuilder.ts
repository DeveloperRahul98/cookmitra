import { PANTRY_STAPLES } from './veggieList';

export function buildMealPlanPrompt(vegetables: string[], days: number): { system: string; user: string } {
  const system = `You are an expert Indian vegetarian chef and nutritionist. You create practical, delicious meal plans using commonly available Indian ingredients. Always respond with valid JSON only, no markdown or extra text.`;

  const user = `Create a ${days}-day Indian vegetarian meal plan using these vegetables from my fridge: ${vegetables.join(', ')}.

You may also use these pantry staples (assumed always available): ${PANTRY_STAPLES.join(', ')}.

Rules:
- 3 meals per day: breakfast, lunch, dinner
- Use ONLY the listed vegetables and pantry staples
- Indian cuisine focus (North Indian, South Indian, etc.)
- Do NOT repeat the same dish in the plan
- Balance nutrition across the day
- Include a variety of cooking methods

Respond with this exact JSON structure:
{
  "days": [
    {
      "day": 1,
      "meals": [
        {
          "type": "breakfast",
          "dishName": "Dish Name",
          "description": "One line description",
          "cookTime": "20 mins",
          "difficulty": "Easy"
        },
        {
          "type": "lunch",
          "dishName": "...",
          "description": "...",
          "cookTime": "...",
          "difficulty": "..."
        },
        {
          "type": "dinner",
          "dishName": "...",
          "description": "...",
          "cookTime": "...",
          "difficulty": "..."
        }
      ]
    }
  ]
}`;

  return { system, user };
}

export function buildRecipePrompt(dishName: string, vegetables: string[]): { system: string; user: string } {
  const system = `You are an expert Indian vegetarian chef. Provide detailed, authentic recipes with precise measurements. Always respond with valid JSON only, no markdown or extra text.`;

  const user = `Give me a detailed recipe for "${dishName}" (Indian vegetarian dish).

Available vegetables from my fridge: ${vegetables.join(', ')}
Pantry staples available: ${PANTRY_STAPLES.join(', ')}

Respond with this exact JSON structure:
{
  "dishName": "${dishName}",
  "description": "Brief description of the dish",
  "servings": 2,
  "prepTime": "10 mins",
  "cookTime": "20 mins",
  "difficulty": "Easy",
  "ingredients": [
    { "name": "Potato", "quantity": "2 medium, diced", "fromFridge": true },
    { "name": "Cumin Seeds", "quantity": "1 tsp", "fromFridge": false }
  ],
  "steps": [
    "Step 1 description",
    "Step 2 description"
  ],
  "nutrition": {
    "calories": 250,
    "protein": 8,
    "carbs": 35,
    "fat": 10,
    "fiber": 5
  }
}

Mark "fromFridge": true for ingredients that come from the user's vegetable list, false for pantry staples.`;

  return { system, user };
}

export function buildVeggieRecognitionPrompt(): string {
  return `Look at this image and identify all the vegetables you can see.
Return a JSON array of vegetable names in English. Only include vegetables, not fruits or other items.
Example: { "vegetables": ["Potato", "Tomato", "Spinach", "Cauliflower"] }
Respond with valid JSON only, no markdown or extra text.`;
}

export function buildSwapMealPrompt(
  mealType: string,
  currentDish: string,
  vegetables: string[],
  existingDishes: string[]
): { system: string; user: string } {
  const system = `You are an expert Indian vegetarian chef. Suggest an alternative dish. Always respond with valid JSON only, no markdown or extra text.`;

  const user = `Suggest an alternative Indian vegetarian ${mealType} dish to replace "${currentDish}".

Available vegetables: ${vegetables.join(', ')}
Pantry staples: ${PANTRY_STAPLES.join(', ')}

Do NOT suggest any of these dishes (already in the plan): ${existingDishes.join(', ')}

Respond with:
{
  "type": "${mealType}",
  "dishName": "New Dish Name",
  "description": "One line description",
  "cookTime": "20 mins",
  "difficulty": "Easy"
}`;

  return { system, user };
}
