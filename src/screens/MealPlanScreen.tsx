import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Share,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList, MealPlan, DayPlan, Meal, NutritionInfo, ShoppingItem, AlmostMatchingMeal } from '../utils/types';
import { generateLocalMealPlan, generateHybridMealPlan, swapLocalMeal, findAlmostMatching } from '../services/mealEngine';
import { saveMealPlanToHistory, getCuisinePreferences } from '../services/storage';
import { RECIPE_DATABASE } from '../utils/recipeDatabase';
import { t } from '../utils/language';
import MealCard from '../components/MealCard';
import DaySelector from '../components/DaySelector';

function getDayNutrition(dayPlan: DayPlan): NutritionInfo {
  const total = { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 };
  for (const meal of dayPlan.meals) {
    const recipe = RECIPE_DATABASE.find(
      r => r.dishName.toLowerCase() === meal.dishName.toLowerCase()
    );
    if (recipe) {
      total.calories += recipe.nutrition.calories;
      total.protein += recipe.nutrition.protein;
      total.carbs += recipe.nutrition.carbs;
      total.fat += recipe.nutrition.fat;
      total.fiber += recipe.nutrition.fiber;
    } else if (meal.source === 'mealdb') {
      // Estimated nutrition for MealDB recipes
      total.calories += 350;
      total.protein += 15;
      total.carbs += 35;
      total.fat += 15;
      total.fiber += 3;
    }
  }
  return total;
}

type MealPlanScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'MealPlan'>;
  route: RouteProp<RootStackParamList, 'MealPlan'>;
};

export default function MealPlanScreen({ navigation, route }: MealPlanScreenProps) {
  const { vegetables, days, dietMode = 'veg', cookTimeRange } = route.params;
  const { colors } = useTheme();
  const [mealPlan, setMealPlan] = useState<MealPlan | null>(null);
  const [selectedDay, setSelectedDay] = useState(1);
  const [loading, setLoading] = useState(true);
  const [swapping, setSwapping] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMealPlan();
  }, []);

  const fetchMealPlan = async () => {
    setLoading(true);
    setError(null);
    try {
      const cuisinePrefs = await getCuisinePreferences();

      // Phase 1: Generate local-only (Indian) meal plan
      const localPlan = generateLocalMealPlan(vegetables, days, dietMode, cuisinePrefs, cookTimeRange);

      // Check if any meal slots are missing
      const totalExpectedMeals = days * 3; // breakfast, lunch, dinner
      const totalActualMeals = localPlan.days.reduce((sum, day) => sum + day.meals.length, 0);
      const hasEmptySlots = totalActualMeals < totalExpectedMeals;

      if (!hasEmptySlots) {
        // All slots filled with Indian recipes
        setMealPlan(localPlan);
        await saveMealPlanToHistory(localPlan);
      } else {
        // Phase 2: Some slots empty — ask user about international
        setLoading(false);
        Alert.alert(
          t('mealPlan.incompleteTitle'),
          t('mealPlan.someSlotsMissing'),
          [
            {
              text: t('common.no'),
              style: 'cancel',
              onPress: async () => {
                setMealPlan(localPlan);
                await saveMealPlanToHistory(localPlan);
              },
            },
            {
              text: t('common.yes'),
              onPress: async () => {
                setLoading(true);
                try {
                  const hybridPlan = await generateHybridMealPlan(vegetables, days, dietMode, cuisinePrefs, cookTimeRange);
                  setMealPlan(hybridPlan);
                  await saveMealPlanToHistory(hybridPlan);
                } catch {
                  // If hybrid fails, use the local plan
                  setMealPlan(localPlan);
                  await saveMealPlanToHistory(localPlan);
                } finally {
                  setLoading(false);
                }
              },
            },
          ]
        );
        return;
      }
    } catch (err: any) {
      setError(err.message || 'Failed to generate meal plan');
    } finally {
      setLoading(false);
    }
  };

  const handleSwapMeal = async (meal: Meal) => {
    if (!mealPlan) return;

    const allDishes = mealPlan.days.flatMap((d) => d.meals.map((m) => m.dishName));

    setSwapping(meal.id);
    try {
      const cuisinePrefs = await getCuisinePreferences();
      const newMeal = swapLocalMeal(meal.type, meal.dishName, vegetables, allDishes, dietMode, cuisinePrefs);
      if (!newMeal) throw new Error('No alternative found');
      const updatedPlan = { ...mealPlan };
      updatedPlan.days = updatedPlan.days.map((day) => {
        if (day.day !== selectedDay) return day;
        return {
          ...day,
          meals: day.meals.map((m) => (m.id === meal.id ? { ...newMeal, id: meal.id } : m)),
        };
      });
      setMealPlan(updatedPlan);
    } catch (err) {
      Alert.alert(t('mealPlan.swapFailed'), t('mealPlan.swapFailed'));
    } finally {
      setSwapping(null);
    }
  };

  const currentDayPlan: DayPlan | undefined = mealPlan?.days.find((d) => d.day === selectedDay);

  const dayNutrition = useMemo(() => {
    if (!currentDayPlan) return null;
    return getDayNutrition(currentDayPlan);
  }, [currentDayPlan]);

  const almostMatchMeals = useMemo(() => {
    if (!currentDayPlan || currentDayPlan.meals.length > 0) return [];
    const types: ('breakfast' | 'lunch' | 'dinner')[] = ['breakfast', 'lunch', 'dinner'];
    const results: AlmostMatchingMeal[] = [];
    for (const mType of types) {
      const matches = findAlmostMatching(vegetables, mType, dietMode, 1, cookTimeRange);
      results.push(...matches);
    }
    return results;
  }, [currentDayPlan, vegetables, dietMode, cookTimeRange]);

  const handleShare = async () => {
    if (!mealPlan) return;
    try {
      let text = `Meal Plan (${days} day${days > 1 ? 's' : ''})\n`;
      text += `Vegetables: ${vegetables.join(', ')}\n\n`;
      mealPlan.days.forEach(day => {
        text += `--- Day ${day.day} ---\n`;
        day.meals.forEach(meal => {
          const type = meal.type.charAt(0).toUpperCase() + meal.type.slice(1);
          text += `${type}: ${meal.dishName}\n`;
          text += `  ${meal.description}\n`;
          text += `  Cook: ${meal.cookTime} | ${meal.difficulty}\n\n`;
        });
      });
      text += t('share.sharedFrom');
      await Share.share({ message: text });
    } catch {
      Alert.alert(t('common.error'), t('share.error'));
    }
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={styles.loadingEmoji}>👩‍🍳</Text>
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: SPACING.lg }} />
        <Text style={[styles.loadingText, { color: colors.text }]}>{t('mealPlan.creating')}</Text>
        <Text style={[styles.loadingSubtext, { color: colors.textSecondary }]}>
          {t('mealPlan.craftingSubtext', { days })}
        </Text>
        <View style={[styles.veggiePreview, { backgroundColor: colors.chipBackground }]}>
          <Text style={[styles.veggiePreviewLabel, { color: colors.primary }]}>{t('mealPlan.usingVeggies')}</Text>
          <Text style={[styles.veggiePreviewText, { color: colors.text }]}>{vegetables.join(', ')}</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>
        <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.primary }]} onPress={fetchMealPlan}>
          <Text style={styles.retryText}>{t('recipe.retry')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.title}>{t('mealPlan.title')}</Text>
            <Text style={styles.subtitle}>
              {days} day{days > 1 ? 's' : ''} • {vegetables.length} {t('mealPlan.vegetables')}
            </Text>
          </View>
          <TouchableOpacity onPress={handleShare} style={styles.headerBadge} activeOpacity={0.7}>
            <Text style={styles.headerBadgeText}>📤</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Day Selector */}
      {days > 1 && (
        <DaySelector
          totalDays={days}
          selectedDay={selectedDay}
          onSelectDay={setSelectedDay}
        />
      )}

      {/* Meals for Selected Day */}
      <ScrollView style={styles.mealsContainer} showsVerticalScrollIndicator={false}>
        {mealPlan?.hasRepeatedMeals && (
          <View style={[styles.warningBanner, { backgroundColor: '#FFF3E0', borderColor: '#FFB74D' }]}>
            <Text style={styles.warningIcon}>⚠️</Text>
            <Text style={[styles.warningText, { color: '#E65100' }]}>
              {t('mealPlan.repeatedWarning')}
            </Text>
          </View>
        )}

        <View style={styles.dayTitleRow}>
          <Text style={[styles.dayTitle, { color: colors.text }]}>{t('mealPlan.day')} {selectedDay}</Text>
          <Text style={[styles.mealCount, { color: colors.textSecondary }]}>{currentDayPlan?.meals.length || 0} {t('mealPlan.meals')}</Text>
        </View>

        {/* Daily Nutrition Summary */}
        {dayNutrition && (
          <View style={[styles.nutritionSummary, { backgroundColor: colors.chipBackground }]}>
            <Text style={[styles.nutritionSummaryTitle, { color: colors.primary }]}>{t('mealPlan.dailyNutrition')}</Text>
            <View style={styles.nutritionSummaryRow}>
              <View style={styles.nutritionSummaryItem}>
                <Text style={[styles.nutritionValue, { color: colors.text }]}>{dayNutrition.calories}</Text>
                <Text style={[styles.nutritionLabel, { color: colors.textSecondary }]}>cal</Text>
              </View>
              <View style={styles.nutritionSummaryItem}>
                <Text style={[styles.nutritionValue, { color: colors.text }]}>{dayNutrition.protein}g</Text>
                <Text style={[styles.nutritionLabel, { color: colors.textSecondary }]}>protein</Text>
              </View>
              <View style={styles.nutritionSummaryItem}>
                <Text style={[styles.nutritionValue, { color: colors.text }]}>{dayNutrition.carbs}g</Text>
                <Text style={[styles.nutritionLabel, { color: colors.textSecondary }]}>carbs</Text>
              </View>
              <View style={styles.nutritionSummaryItem}>
                <Text style={[styles.nutritionValue, { color: colors.text }]}>{dayNutrition.fat}g</Text>
                <Text style={[styles.nutritionLabel, { color: colors.textSecondary }]}>fat</Text>
              </View>
            </View>
          </View>
        )}

        {currentDayPlan && currentDayPlan.meals.length === 0 && (
          <>
            <View style={[styles.emptyDayCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={styles.emptyDayEmoji}>🥗</Text>
              <Text style={[styles.emptyDayTitle, { color: colors.text }]}>{t('mealPlan.noMatchTitle')}</Text>
              <Text style={[styles.emptyDayMsg, { color: colors.textSecondary }]}>{t('mealPlan.noMatchMsg')}</Text>
            </View>

            {almostMatchMeals.length > 0 && (
              <View style={[styles.almostMatchSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <Text style={[styles.almostMatchTitle, { color: colors.text }]}>{t('mealPlan.almostMatch')}</Text>
                {almostMatchMeals.map((m) => (
                  <TouchableOpacity
                    key={m.id}
                    style={[styles.almostMatchCard, { backgroundColor: colors.background, borderColor: colors.border }]}
                    onPress={() => navigation.navigate('RecipeDetail', { meal: m, vegetables })}
                    activeOpacity={0.8}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.almostMatchDish, { color: colors.text }]}>{m.dishName}</Text>
                      <Text style={[styles.almostMatchDesc, { color: colors.textSecondary }]} numberOfLines={1}>{m.description}</Text>
                      <Text style={[styles.almostMatchMissing, { color: colors.error }]}>
                        {t('home.missing')}: {m.missingVeggies.join(', ')}
                      </Text>
                    </View>
                    <Text style={{ color: colors.textSecondary, fontSize: 18 }}>→</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
          </>
        )}

        {currentDayPlan?.meals.map((meal) => (
          <View key={meal.id}>
            {swapping === meal.id ? (
              <View style={[styles.swappingCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.swappingText, { color: colors.textSecondary }]}>{t('mealPlan.findingAlt')}</Text>
              </View>
            ) : (
              <MealCard
                meal={meal}
                onPress={() => navigation.navigate('RecipeDetail', { meal, vegetables })}
                onLongPress={() => {
                  Alert.alert(
                    t('mealPlan.swapTitle'),
                    t('mealPlan.swapMsg', { dish: meal.dishName }),
                    [
                      { text: t('common.cancel'), style: 'cancel' },
                      { text: t('common.swap'), onPress: () => handleSwapMeal(meal) },
                    ]
                  );
                }}
              />
            )}
          </View>
        ))}

        {/* Regenerate Button */}
        <TouchableOpacity style={[styles.regenerateButton, { backgroundColor: colors.surface, borderColor: colors.primary }]} onPress={fetchMealPlan} activeOpacity={0.8}>
          <Text style={styles.regenerateIcon}>🔄</Text>
          <Text style={[styles.regenerateText, { color: colors.primary }]}>{t('mealPlan.regenerate')}</Text>
        </TouchableOpacity>

        {/* Shopping List Button */}
        <TouchableOpacity
          style={[styles.shoppingListButton, { backgroundColor: colors.accent }]}
          onPress={() => {
            if (!mealPlan) return;
            const ingredientMap = new Map<string, string>();
            for (const day of mealPlan.days) {
              for (const meal of day.meals) {
                const recipe = RECIPE_DATABASE.find(
                  (r) => r.dishName.toLowerCase() === meal.dishName.toLowerCase()
                );
                if (recipe) {
                  for (const ing of recipe.ingredients) {
                    if (!ing.fromFridge && !ingredientMap.has(ing.name.toLowerCase())) {
                      ingredientMap.set(ing.name.toLowerCase(), ing.name);
                    }
                  }
                }
              }
            }
            const spices = ['turmeric', 'haldi', 'chili', 'cumin', 'jeera', 'coriander', 'dhaniya', 'garam masala', 'mustard', 'rai', 'salt', 'pepper', 'asafoetida', 'hing', 'fenugreek', 'methi', 'bay leaf', 'clove', 'cardamom', 'cinnamon', 'saffron', 'kasuri'];
            const dairy = ['milk', 'curd', 'yogurt', 'paneer', 'cream', 'butter', 'ghee', 'cheese'];
            const grains = ['rice', 'flour', 'atta', 'besan', 'dal', 'lentil', 'poha', 'rava', 'semolina', 'maida', 'bread', 'roti', 'sooji'];

            const items: ShoppingItem[] = Array.from(ingredientMap.values()).map((name, idx) => {
              const lower = name.toLowerCase();
              let category: ShoppingItem['category'] = 'Other';
              if (spices.some((s) => lower.includes(s))) category = 'Spices';
              else if (dairy.some((d) => lower.includes(d))) category = 'Dairy';
              else if (grains.some((g) => lower.includes(g))) category = 'Grains & Lentils';
              return { id: `shop-${idx}`, name, category, purchased: false };
            });
            navigation.navigate('ShoppingList', { items });
          }}
          activeOpacity={0.8}
        >
          <Text style={styles.shoppingListIcon}>🛒</Text>
          <Text style={styles.shoppingListText}>{t('mealPlan.shoppingList')}</Text>
        </TouchableOpacity>

        <View style={[styles.tipContainer, { backgroundColor: colors.chipBackground }]}>
          <Text style={styles.tipIcon}>💡</Text>
          <Text style={[styles.tipText, { color: colors.primary }]}>
            {t('mealPlan.swapTip')}
          </Text>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxxl,
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerBadge: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerBadgeText: {
    fontSize: 22,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: SPACING.xs,
  },
  loadingEmoji: {
    fontSize: 64,
  },
  loadingText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    marginTop: SPACING.xl,
  },
  loadingSubtext: {
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
  veggiePreview: {
    marginTop: SPACING.xxl,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    width: '100%',
  },
  veggiePreviewLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    marginBottom: SPACING.xs,
  },
  veggiePreviewText: {
    fontSize: FONTS.sizes.sm,
    lineHeight: 20,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: SPACING.lg,
  },
  errorText: {
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  retryButton: {
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  retryText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  mealsContainer: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
  },
  dayTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.sm,
    marginTop: SPACING.xs,
  },
  dayTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  mealCount: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
  },
  nutritionSummary: {
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm,
  },
  nutritionSummaryTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  nutritionSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  nutritionSummaryItem: {
    alignItems: 'center',
  },
  nutritionValue: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  nutritionLabel: {
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  emptyDayCard: {
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xxl,
    marginBottom: SPACING.md,
    borderWidth: 1.5,
  },
  emptyDayEmoji: {
    fontSize: 48,
    marginBottom: SPACING.md,
  },
  emptyDayTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    marginBottom: SPACING.sm,
    textAlign: 'center',
  },
  emptyDayMsg: {
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    lineHeight: 22,
  },
  swappingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.xl,
    marginBottom: SPACING.md,
    borderWidth: 1.5,
    gap: SPACING.md,
  },
  swappingText: {
    fontSize: FONTS.sizes.sm,
  },
  regenerateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  regenerateIcon: {
    fontSize: 18,
  },
  regenerateText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  warningBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    marginBottom: SPACING.sm,
    marginTop: SPACING.sm,
  },
  warningIcon: {
    fontSize: 16,
    marginRight: SPACING.sm,
  },
  warningText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    flex: 1,
  },
  shoppingListButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    marginTop: SPACING.md,
    gap: SPACING.sm,
    elevation: 3,
    shadowColor: '#FF8F00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  shoppingListIcon: {
    fontSize: 20,
  },
  shoppingListText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  tipContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
  },
  tipIcon: {
    fontSize: 14,
    marginRight: SPACING.sm,
  },
  tipText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '500',
  },
  // Almost Matching
  almostMatchSection: {
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    marginBottom: SPACING.md,
  },
  almostMatchTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  almostMatchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  almostMatchDish: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  almostMatchDesc: {
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  almostMatchMissing: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    marginTop: 4,
  },
});
