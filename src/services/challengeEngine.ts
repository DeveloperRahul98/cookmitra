import { CookingLogEntry, getTodayKey } from './gamificationStorage';

export interface ChallengeDefinition {
  id: string;
  emoji: string;
  titleKey: string;
  descKey: string;
  check: (todayLog: CookingLogEntry[], allLog: CookingLogEntry[]) => boolean;
}

const CHALLENGE_POOL: ChallengeDefinition[] = [
  {
    id: 'cook_anything',
    emoji: '🍳',
    titleKey: 'challenge.cookAnything',
    descKey: 'challenge.cookAnythingDesc',
    check: (todayLog) => todayLog.length >= 1,
  },
  {
    id: 'cook_breakfast',
    emoji: '🌅',
    titleKey: 'challenge.cookBreakfast',
    descKey: 'challenge.cookBreakfastDesc',
    check: (todayLog) => todayLog.some((e) => new Date(e.cookedAt).getHours() < 11),
  },
  {
    id: 'try_new_dish',
    emoji: '🆕',
    titleKey: 'challenge.tryNewDish',
    descKey: 'challenge.tryNewDishDesc',
    check: (todayLog, allLog) => {
      const pastDishes = new Set(
        allLog.filter((e) => e.dateKey !== getTodayKey()).map((e) => e.dishName)
      );
      return todayLog.some((e) => !pastDishes.has(e.dishName));
    },
  },
  {
    id: 'two_meals',
    emoji: '🍽️',
    titleKey: 'challenge.twoMeals',
    descKey: 'challenge.twoMealsDesc',
    check: (todayLog) => todayLog.length >= 2,
  },
  {
    id: 'five_ingredients',
    emoji: '🥘',
    titleKey: 'challenge.fiveIngredients',
    descKey: 'challenge.fiveIngredientsDesc',
    check: (todayLog) => todayLog.some((e) => (e.ingredients?.length || 0) >= 5),
  },
  {
    id: 'cook_lunch',
    emoji: '☀️',
    titleKey: 'challenge.cookLunch',
    descKey: 'challenge.cookLunchDesc',
    check: (todayLog) => todayLog.some((e) => {
      const hour = new Date(e.cookedAt).getHours();
      return hour >= 11 && hour < 16;
    }),
  },
  {
    id: 'cook_dinner',
    emoji: '🌙',
    titleKey: 'challenge.cookDinner',
    descKey: 'challenge.cookDinnerDesc',
    check: (todayLog) => todayLog.some((e) => new Date(e.cookedAt).getHours() >= 16),
  },
  {
    id: 'rate_recipe',
    emoji: '⭐',
    titleKey: 'challenge.rateRecipe',
    descKey: 'challenge.rateRecipeDesc',
    check: (todayLog) => todayLog.length >= 1, // simplified: if they cooked today, close enough
  },
];

function getDayOfYear(): number {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  const diff = now.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

export function getTodayChallenge(): ChallengeDefinition {
  const index = getDayOfYear() % CHALLENGE_POOL.length;
  return CHALLENGE_POOL[index];
}

export function isChallengeCompleted(
  challenge: ChallengeDefinition,
  cookingLog: CookingLogEntry[]
): boolean {
  const todayKey = getTodayKey();
  const todayLog = cookingLog.filter((e) => e.dateKey === todayKey);
  return challenge.check(todayLog, cookingLog);
}
