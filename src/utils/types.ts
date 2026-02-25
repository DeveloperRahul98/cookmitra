export interface Vegetable {
  id: string;
  name: string;
  hindiName?: string;
  teluguName?: string;
  category: 'leafy' | 'root' | 'gourd' | 'cruciferous' | 'legume' | 'other' | 'protein';
  emoji?: string;
}

export interface Meal {
  id: string;
  type: 'breakfast' | 'lunch' | 'dinner';
  dishName: string;
  description: string;
  cookTime: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  recipe?: Recipe;
  source?: 'local' | 'mealdb';
  mealdbId?: string;
  thumbnailUrl?: string;
}

export interface Recipe {
  dishName: string;
  description: string;
  servings: number;
  prepTime: string;
  cookTime: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  ingredients: Ingredient[];
  steps: string[];
  stepsHi?: string[];
  stepsTe?: string[];
  nutrition: NutritionInfo;
  source?: 'local' | 'mealdb';
  mealdbId?: string;
  thumbnailUrl?: string;
}

export interface Ingredient {
  name: string;
  quantity: string;
  fromFridge: boolean;
}

export interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber: number;
}

export interface DayPlan {
  day: number;
  date?: string;
  meals: Meal[];
}

export interface MealPlan {
  id: string;
  createdAt: string;
  days: DayPlan[];
  vegetables: string[];
  hasRepeatedMeals?: boolean;
}

export interface ShoppingItem {
  id: string;
  name: string;
  category: 'Spices' | 'Dairy' | 'Grains & Lentils' | 'Other';
  purchased: boolean;
}

export interface AlmostMatchingMeal extends Meal {
  missingVeggies: string[];
}

export type RootStackParamList = {
  Welcome: undefined;
  MainTabs: undefined;
  MealPlan: { vegetables: string[]; days: number; dietMode: 'veg' | 'nonveg'; cookTimeRange?: { min?: number; max?: number } };
  RecipeDetail: { meal: Meal; vegetables: string[] };
  ShoppingList: { items: ShoppingItem[] };
  Camera: undefined;
  Settings: undefined;
  Stats: undefined;
};

export interface MyShoppingItem {
  id: string;
  name: string;
  checked: boolean;
  createdAt: string;
}

export type BottomTabParamList = {
  Home: undefined;
  Favorites: undefined;
  Shopping: undefined;
  History: undefined;
};
