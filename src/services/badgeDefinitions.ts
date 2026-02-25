import { CookingLogEntry } from './gamificationStorage';

export interface BadgeCheckContext {
  totalMealsCooked: number;
  currentStreak: number;
  bestStreak: number;
  uniqueDishesCooked: number;
  uniqueIngredientsUsed: number;
  uniqueCuisinesCooked: number;
  totalFavorites: number;
  totalMealPlansGenerated: number;
  totalRatingsGiven: number;
  cookingLog: CookingLogEntry[];
}

export interface BadgeDefinition {
  id: string;
  emoji: string;
  nameKey: string;
  descKey: string;
  category: 'cooking' | 'streak' | 'exploration' | 'collection';
  check: (stats: BadgeCheckContext) => boolean;
}

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  // Cooking milestones
  {
    id: 'first_meal', emoji: '🥇',
    nameKey: 'badge.firstMeal', descKey: 'badge.firstMealDesc',
    category: 'cooking',
    check: (s) => s.totalMealsCooked >= 1,
  },
  {
    id: 'cook_5', emoji: '👨‍🍳',
    nameKey: 'badge.homeCook', descKey: 'badge.homeCookDesc',
    category: 'cooking',
    check: (s) => s.totalMealsCooked >= 5,
  },
  {
    id: 'cook_25', emoji: '🧑‍🍳',
    nameKey: 'badge.chefMode', descKey: 'badge.chefModeDesc',
    category: 'cooking',
    check: (s) => s.totalMealsCooked >= 25,
  },
  {
    id: 'cook_50', emoji: '👑',
    nameKey: 'badge.masterChef', descKey: 'badge.masterChefDesc',
    category: 'cooking',
    check: (s) => s.totalMealsCooked >= 50,
  },

  // Streak milestones
  {
    id: 'streak_3', emoji: '🔥',
    nameKey: 'badge.onFire', descKey: 'badge.onFireDesc',
    category: 'streak',
    check: (s) => s.bestStreak >= 3,
  },
  {
    id: 'streak_7', emoji: '💪',
    nameKey: 'badge.weekWarrior', descKey: 'badge.weekWarriorDesc',
    category: 'streak',
    check: (s) => s.bestStreak >= 7,
  },
  {
    id: 'streak_30', emoji: '💎',
    nameKey: 'badge.monthlyMaster', descKey: 'badge.monthlyMasterDesc',
    category: 'streak',
    check: (s) => s.bestStreak >= 30,
  },

  // Exploration
  {
    id: 'dishes_10', emoji: '🗺️',
    nameKey: 'badge.explorer', descKey: 'badge.explorerDesc',
    category: 'exploration',
    check: (s) => s.uniqueDishesCooked >= 10,
  },
  {
    id: 'cuisines_3', emoji: '🌍',
    nameKey: 'badge.worldTaste', descKey: 'badge.worldTasteDesc',
    category: 'exploration',
    check: (s) => s.uniqueCuisinesCooked >= 3,
  },
  {
    id: 'ingredients_20', emoji: '🥬',
    nameKey: 'badge.veggieExplorer', descKey: 'badge.veggieExplorerDesc',
    category: 'exploration',
    check: (s) => s.uniqueIngredientsUsed >= 20,
  },

  // Collection
  {
    id: 'favorites_10', emoji: '❤️',
    nameKey: 'badge.collector', descKey: 'badge.collectorDesc',
    category: 'collection',
    check: (s) => s.totalFavorites >= 10,
  },
  {
    id: 'plans_10', emoji: '📋',
    nameKey: 'badge.planner', descKey: 'badge.plannerDesc',
    category: 'collection',
    check: (s) => s.totalMealPlansGenerated >= 10,
  },
  {
    id: 'ratings_10', emoji: '⭐',
    nameKey: 'badge.critic', descKey: 'badge.criticDesc',
    category: 'collection',
    check: (s) => s.totalRatingsGiven >= 10,
  },
  {
    id: 'early_bird', emoji: '🌅',
    nameKey: 'badge.earlyBird', descKey: 'badge.earlyBirdDesc',
    category: 'collection',
    check: (s) => s.cookingLog.some((e) => {
      const hour = new Date(e.cookedAt).getHours();
      return hour < 11;
    }),
  },
];

export function checkForNewBadges(
  context: BadgeCheckContext,
  currentlyUnlocked: string[]
): string[] {
  const newBadges: string[] = [];
  for (const badge of BADGE_DEFINITIONS) {
    if (!currentlyUnlocked.includes(badge.id) && badge.check(context)) {
      newBadges.push(badge.id);
    }
  }
  return newBadges;
}
