import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { Meal } from '../utils/types';
import { t } from '../utils/language';

interface MealCardProps {
  meal: Meal;
  onPress: () => void;
  onLongPress?: () => void;
}

const MEAL_ICONS: Record<string, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
};

export default function MealCard({ meal, onPress, onLongPress }: MealCardProps) {
  const { colors } = useTheme();

  const MEAL_COLORS: Record<string, string> = {
    breakfast: colors.breakfast,
    lunch: colors.lunch,
    dinner: colors.dinner,
  };

  const accentColor = MEAL_COLORS[meal.type] || colors.primary;

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow }]}
      onPress={onPress}
      onLongPress={onLongPress}
      activeOpacity={0.8}
    >
      <View style={[styles.typeIndicator, { backgroundColor: accentColor }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.mealIcon}>{MEAL_ICONS[meal.type]}</Text>
          <Text style={[styles.mealType, { color: accentColor }]}>
            {meal.type.charAt(0).toUpperCase() + meal.type.slice(1)}
          </Text>
          <View style={[styles.difficultyBadge, { backgroundColor: accentColor === '#FF7043' ? 'rgba(255,112,67,0.12)' : accentColor === '#66BB6A' ? 'rgba(102,187,106,0.12)' : 'rgba(92,107,192,0.12)' }]}>
            <Text style={[styles.difficultyText, { color: accentColor }]}>{meal.difficulty}</Text>
          </View>
          {meal.source === 'mealdb' && (
            <View style={[styles.mealdbBadge, { backgroundColor: colors.primary + '18' }]}>
              <Text style={[styles.mealdbBadgeText, { color: colors.primary }]}>MealDB</Text>
            </View>
          )}
        </View>
        <Text style={[styles.dishName, { color: colors.text }]}>{meal.dishName}</Text>
        <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>{meal.description}</Text>
        <View style={styles.footer}>
          <Text style={[styles.cookTime, { color: colors.textSecondary }]}>⏱ {meal.cookTime}</Text>
          <Text style={[styles.viewRecipe, { color: colors.primary }]}>{t('mealCard.viewRecipe')}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    borderRadius: BORDER_RADIUS.md,
    marginBottom: SPACING.md,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    overflow: 'hidden',
  },
  typeIndicator: {
    width: 5,
  },
  content: {
    flex: 1,
    padding: SPACING.lg,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.sm,
  },
  mealIcon: {
    fontSize: FONTS.sizes.md,
    marginRight: SPACING.xs,
  },
  mealType: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    flex: 1,
  },
  difficultyBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  difficultyText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  dishName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    marginBottom: SPACING.xs,
  },
  description: {
    fontSize: FONTS.sizes.sm,
    lineHeight: 20,
    marginBottom: SPACING.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cookTime: {
    fontSize: FONTS.sizes.sm,
  },
  viewRecipe: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  mealdbBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 2,
    borderRadius: BORDER_RADIUS.sm,
    marginLeft: SPACING.xs,
  },
  mealdbBadgeText: {
    fontSize: 10,
    fontWeight: '700',
  },
});
