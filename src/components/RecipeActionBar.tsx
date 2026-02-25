import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { t } from '../utils/language';

interface RecipeActionBarProps {
  cookingMode: boolean;
  hasMarkedCooked: boolean;
  missingItemCount: number;
  colors: Record<string, string>;
  onStartCooking: () => void;
  onMarkAsCooked: () => void;
  onScrollToMissing: () => void;
}

export default function RecipeActionBar({
  cookingMode,
  hasMarkedCooked,
  missingItemCount,
  colors,
  onStartCooking,
  onMarkAsCooked,
  onScrollToMissing,
}: RecipeActionBarProps) {
  if (cookingMode) return null;

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      {hasMarkedCooked ? (
        <View style={[styles.cookedBar, { backgroundColor: colors.success }]}>
          <Text style={styles.cookedText}>✅ {t('recipe.alreadyCooked')}</Text>
        </View>
      ) : (
        <View style={styles.actionRow}>
          {missingItemCount > 0 ? (
            <TouchableOpacity
              onPress={onScrollToMissing}
              style={[styles.missingChip, { backgroundColor: colors.chipBackground, borderColor: colors.border }]}
              activeOpacity={0.7}
            >
              <Text style={[styles.missingChipText, { color: colors.error }]}>
                ⚠ {missingItemCount} {t('recipe.itemsNeeded')}
              </Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              onPress={onMarkAsCooked}
              style={styles.cookedLink}
              activeOpacity={0.7}
            >
              <Text style={[styles.cookedLinkText, { color: colors.primary }]}>
                {t('recipe.iCookedThis')}
              </Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity
            style={[styles.startCookingBtn, { backgroundColor: colors.primary }]}
            onPress={onStartCooking}
            activeOpacity={0.8}
          >
            <Text style={styles.startCookingIcon}>👨‍🍳</Text>
            <Text style={styles.startCookingText}>{t('cooking.startCooking')}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopWidth: 1,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
    paddingBottom: SPACING.lg,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  missingChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.xl,
    borderWidth: 1,
  },
  missingChipText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  cookedLink: {
    paddingVertical: SPACING.sm,
  },
  cookedLinkText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  startCookingBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
  },
  startCookingIcon: {
    fontSize: FONTS.sizes.lg,
  },
  startCookingText: {
    color: '#FFFFFF',
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
  },
  cookedBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  cookedText: {
    color: '#FFFFFF',
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
  },
});
