import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import {
  getCookingLog, addCookingLogEntry, getStreakData, saveStreakData,
  getUnlockedBadges, unlockBadge, getTodayKey, getYesterdayKey,
  CookingLogEntry, StreakData,
} from '../services/gamificationStorage';
import { checkForNewBadges, BadgeCheckContext, BADGE_DEFINITIONS } from '../services/badgeDefinitions';
import { getFavoriteRecipes, getMealPlanHistory, getAllRatings } from '../services/storage';
import { ToastData, ToastType } from '../components/Toast';
import { CelebrationType } from '../components/CelebrationOverlay';
import { t } from '../utils/language';

interface GamificationContextType {
  // Streak
  currentStreak: number;
  bestStreak: number;
  cookedToday: boolean;

  // Stats
  totalMealsCooked: number;
  cookingLog: CookingLogEntry[];

  // Badges
  unlockedBadges: string[];

  // Actions
  markAsCooked: (dishName: string, cuisine?: string, ingredients?: string[]) => Promise<void>;
  refreshStats: () => Promise<void>;

  // Toast
  showToast: (data: Omit<ToastData, 'id'>) => void;
  currentToast: ToastData | null;
  dismissToast: () => void;

  // Celebration
  celebrationType: CelebrationType | null;
  triggerCelebration: (type: CelebrationType) => void;
  clearCelebration: () => void;

  // Loading
  isLoaded: boolean;
}

const GamificationContext = createContext<GamificationContextType | null>(null);

export function useGamification(): GamificationContextType {
  const ctx = useContext(GamificationContext);
  if (!ctx) throw new Error('useGamification must be used within GamificationProvider');
  return ctx;
}

const STREAK_MILESTONES = [3, 5, 7, 10, 25, 50, 100];

export function GamificationProvider({ children }: { children: React.ReactNode }) {
  const [cookingLog, setCookingLog] = useState<CookingLogEntry[]>([]);
  const [streakData, setStreakData] = useState<StreakData>({ currentStreak: 0, bestStreak: 0, lastCookedDate: '' });
  const [unlockedBadges, setUnlockedBadges] = useState<string[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  // Toast state
  const [currentToast, setCurrentToast] = useState<ToastData | null>(null);
  const toastQueue = useRef<ToastData[]>([]);
  const toastBusy = useRef(false);

  // Celebration state
  const [celebrationType, setCelebrationType] = useState<CelebrationType | null>(null);

  // Load on mount
  useEffect(() => {
    loadAll();
  }, []);

  const loadAll = async () => {
    const [log, streak, badges] = await Promise.all([
      getCookingLog(),
      getStreakData(),
      getUnlockedBadges(),
    ]);
    setCookingLog(log);
    setStreakData(streak);
    setUnlockedBadges(badges);
    setIsLoaded(true);
  };

  // --- Toast queue system ---
  const processToastQueue = useCallback(() => {
    if (toastBusy.current || toastQueue.current.length === 0) return;
    toastBusy.current = true;
    const next = toastQueue.current.shift()!;
    setCurrentToast(next);
  }, []);

  const showToast = useCallback((data: Omit<ToastData, 'id'>) => {
    const toast: ToastData = { ...data, id: Date.now().toString() + Math.random().toString(36).substr(2, 4) };
    toastQueue.current.push(toast);
    processToastQueue();
  }, [processToastQueue]);

  const dismissToast = useCallback(() => {
    setCurrentToast(null);
    toastBusy.current = false;
    // Process next toast after a brief gap
    setTimeout(processToastQueue, 400);
  }, [processToastQueue]);

  // --- Celebration ---
  const triggerCelebration = useCallback((type: CelebrationType) => {
    setCelebrationType(type);
  }, []);

  const clearCelebration = useCallback(() => {
    setCelebrationType(null);
  }, []);

  // --- Core action: mark as cooked ---
  const markAsCooked = useCallback(async (
    dishName: string,
    cuisine?: string,
    ingredients?: string[]
  ) => {
    const todayKey = getTodayKey();
    const yesterdayKey = getYesterdayKey();

    // 1. Add to cooking log
    const entry: CookingLogEntry = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 4),
      dishName,
      cookedAt: new Date().toISOString(),
      dateKey: todayKey,
      cuisine,
      ingredients,
    };
    const updatedLog = await addCookingLogEntry(entry);
    setCookingLog(updatedLog);

    // 2. Update streak
    let newStreak = { ...streakData };
    if (streakData.lastCookedDate === todayKey) {
      // Already cooked today — no streak change
    } else if (streakData.lastCookedDate === yesterdayKey) {
      newStreak.currentStreak += 1;
      newStreak.bestStreak = Math.max(newStreak.bestStreak, newStreak.currentStreak);
    } else {
      newStreak.currentStreak = 1;
      newStreak.bestStreak = Math.max(newStreak.bestStreak, 1);
    }
    newStreak.lastCookedDate = todayKey;
    await saveStreakData(newStreak);
    setStreakData(newStreak);

    // 3. Show "Marked as Cooked" toast
    showToast({ message: t('toast.markedAsCooked'), emoji: '👨‍🍳', type: 'success' });

    // 4. Trigger cook celebration
    triggerCelebration('cook');

    // 5. Check streak milestones
    if (streakData.lastCookedDate !== todayKey && STREAK_MILESTONES.includes(newStreak.currentStreak)) {
      setTimeout(() => {
        showToast({
          message: t('toast.streakMilestone', { count: newStreak.currentStreak }),
          emoji: '🔥',
          type: 'streak',
        });
        triggerCelebration('streak');
      }, 3000);
    }

    // 6. Check badges
    const [favorites, history, ratings] = await Promise.all([
      getFavoriteRecipes(),
      getMealPlanHistory(),
      getAllRatings(),
    ]);

    const allIngredients = new Set<string>();
    const allDishes = new Set<string>();
    const allCuisines = new Set<string>();
    for (const e of updatedLog) {
      allDishes.add(e.dishName);
      if (e.cuisine) allCuisines.add(e.cuisine);
      if (e.ingredients) e.ingredients.forEach((ing) => allIngredients.add(ing.toLowerCase()));
    }

    const badgeContext: BadgeCheckContext = {
      totalMealsCooked: updatedLog.length,
      currentStreak: newStreak.currentStreak,
      bestStreak: newStreak.bestStreak,
      uniqueDishesCooked: allDishes.size,
      uniqueIngredientsUsed: allIngredients.size,
      uniqueCuisinesCooked: allCuisines.size,
      totalFavorites: favorites.length,
      totalMealPlansGenerated: history.length,
      totalRatingsGiven: Object.keys(ratings).length,
      cookingLog: updatedLog,
    };

    const newBadgeIds = checkForNewBadges(badgeContext, unlockedBadges);
    if (newBadgeIds.length > 0) {
      let updatedBadges = [...unlockedBadges];
      for (const id of newBadgeIds) {
        updatedBadges = await unlockBadge(id);
      }
      setUnlockedBadges(updatedBadges);

      // Show badge toasts with delay
      newBadgeIds.forEach((id, i) => {
        const badge = BADGE_DEFINITIONS.find((b) => b.id === id);
        if (badge) {
          setTimeout(() => {
            showToast({
              message: t('toast.badgeUnlocked', { name: t(badge.nameKey) }),
              emoji: badge.emoji,
              type: 'badge',
            });
            triggerCelebration('badge');
          }, 3500 + i * 3000);
        }
      });
    }
  }, [streakData, unlockedBadges, showToast, triggerCelebration]);

  // --- Refresh stats (for badge checks from other screens) ---
  const refreshStats = useCallback(async () => {
    await loadAll();
  }, []);

  const todayKey = getTodayKey();
  const cookedToday = cookingLog.some((e) => e.dateKey === todayKey);

  return (
    <GamificationContext.Provider
      value={{
        currentStreak: streakData.currentStreak,
        bestStreak: streakData.bestStreak,
        cookedToday,
        totalMealsCooked: cookingLog.length,
        cookingLog,
        unlockedBadges,
        markAsCooked,
        refreshStats,
        showToast,
        currentToast,
        dismissToast,
        celebrationType,
        triggerCelebration,
        clearCelebration,
        isLoaded,
      }}
    >
      {children}
    </GamificationContext.Provider>
  );
}
