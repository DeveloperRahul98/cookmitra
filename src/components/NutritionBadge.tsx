import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { NutritionInfo } from '../utils/types';
import { t } from '../utils/language';

interface NutritionBadgeProps {
  nutrition: NutritionInfo;
}

interface NutrientItemProps {
  label: string;
  value: number;
  unit: string;
  color: string;
  textColor: string;
  secondaryColor: string;
}

function NutrientItem({ label, value, unit, color, textColor, secondaryColor }: NutrientItemProps) {
  return (
    <View style={styles.nutrientItem}>
      <View style={[styles.nutrientDot, { backgroundColor: color }]} />
      <Text style={[styles.nutrientValue, { color: textColor }]}>{value}{unit}</Text>
      <Text style={[styles.nutrientLabel, { color: secondaryColor }]}>{label}</Text>
    </View>
  );
}

export default function NutritionBadge({ nutrition }: NutritionBadgeProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>{t('nutrition.title')}</Text>
      <View style={styles.grid}>
        <NutrientItem label="Calories" value={nutrition.calories} unit="" color="#FF7043" textColor={colors.text} secondaryColor={colors.textSecondary} />
        <NutrientItem label="Protein" value={nutrition.protein} unit="g" color="#66BB6A" textColor={colors.text} secondaryColor={colors.textSecondary} />
        <NutrientItem label="Carbs" value={nutrition.carbs} unit="g" color="#42A5F5" textColor={colors.text} secondaryColor={colors.textSecondary} />
        <NutrientItem label="Fat" value={nutrition.fat} unit="g" color="#FFA726" textColor={colors.text} secondaryColor={colors.textSecondary} />
        <NutrientItem label="Fiber" value={nutrition.fiber} unit="g" color="#AB47BC" textColor={colors.text} secondaryColor={colors.textSecondary} />
      </View>
      <Text style={[styles.disclaimer, { color: colors.textSecondary }]}>{t('nutrition.disclaimer')}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.lg,
    borderWidth: 1,
  },
  title: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  nutrientItem: {
    alignItems: 'center',
    width: '18%',
    marginBottom: SPACING.sm,
  },
  nutrientDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginBottom: SPACING.xs,
  },
  nutrientValue: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
  },
  nutrientLabel: {
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  disclaimer: {
    fontSize: 11,
    fontStyle: 'italic',
    marginTop: SPACING.sm,
    textAlign: 'center',
  },
});
