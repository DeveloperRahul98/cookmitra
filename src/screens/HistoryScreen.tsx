import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { MealPlan } from '../utils/types';
import { getMealPlanHistory, deleteMealPlanFromHistory, clearAllHistory } from '../services/storage';
import { t } from '../utils/language';

export default function HistoryScreen() {
  const { colors } = useTheme();
  const [history, setHistory] = useState<MealPlan[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    const data = await getMealPlanHistory();
    setHistory(data);
  };

  const handleDelete = (planId: string) => {
    Alert.alert(
      t('history.deleteTitle'),
      t('history.deleteMsg'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            await deleteMealPlanFromHistory(planId);
            await loadHistory();
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      t('history.clearAllTitle'),
      t('history.clearAllMsg', { count: history.length }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('home.clearAll'),
          style: 'destructive',
          onPress: async () => {
            await clearAllHistory();
            await loadHistory();
          },
        },
      ]
    );
  };

  const formatDate = (isoString: string) => {
    const date = new Date(isoString);
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getAllDishes = (plan: MealPlan): string[] => {
    return plan.days.flatMap((day) => day.meals.map((meal) => meal.dishName));
  };

  const renderPlanCard = ({ item }: { item: MealPlan }) => {
    const dishes = getAllDishes(item);
    return (
      <View style={[styles.card, { backgroundColor: colors.surface, shadowColor: colors.cardShadow, borderLeftColor: colors.primary }]}>
        <View style={styles.cardHeader}>
          <View>
            <Text style={[styles.planDate, { color: colors.text }]}>{formatDate(item.createdAt)}</Text>
            <Text style={[styles.planMeta, { color: colors.textSecondary }]}>
              {item.days.length} day{item.days.length > 1 ? 's' : ''} • {item.vegetables.length} {t('history.veggies')}
            </Text>
          </View>
          <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
            <Text style={styles.deleteIcon}>🗑️</Text>
          </TouchableOpacity>
        </View>

        {/* Vegetables Used */}
        <View style={styles.veggieRow}>
          <Text style={[styles.veggieLabel, { color: colors.primary }]}>{t('history.vegetables')}</Text>
          <Text style={[styles.veggieList, { color: colors.textSecondary }]} numberOfLines={1}>
            {item.vegetables.join(', ')}
          </Text>
        </View>

        {/* Dishes Preview */}
        <View style={styles.dishesContainer}>
          {dishes.slice(0, 4).map((dish, index) => (
            <View key={index} style={[styles.dishPill, { backgroundColor: colors.chipBackground }]}>
              <Text style={[styles.dishText, { color: colors.chipText }]} numberOfLines={1}>{dish}</Text>
            </View>
          ))}
          {dishes.length > 4 && (
            <View style={[styles.morePill, { backgroundColor: colors.border }]}>
              <Text style={[styles.moreText, { color: colors.textSecondary }]}>{t('history.more', { count: dishes.length - 4 })}</Text>
            </View>
          )}
        </View>
      </View>
    );
  };

  if (history.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={styles.emptyIcon}>📜</Text>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>{t('history.emptyTitle')}</Text>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          {t('history.emptyText')}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={[styles.title, { color: colors.textLight }]}>{t('history.title')}</Text>
            <Text style={styles.subtitle}>{t('history.pastPlans', { count: history.length })}</Text>
          </View>
          <TouchableOpacity style={styles.clearAllBtn} onPress={handleClearAll}>
            <Text style={[styles.clearAllText, { color: colors.textLight }]}>{t('home.clearAll')}</Text>
          </TouchableOpacity>
        </View>
      </View>
      <FlatList
        data={history}
        keyExtractor={(item) => item.id}
        renderItem={renderPlanCard}
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxxl,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    lineHeight: 22,
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxxl + 10,
    paddingBottom: SPACING.lg,
    borderBottomLeftRadius: BORDER_RADIUS.xl,
    borderBottomRightRadius: BORDER_RADIUS.xl,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  clearAllBtn: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  clearAllText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: SPACING.xs,
  },
  list: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.xxxl,
  },
  card: {
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
    elevation: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderLeftWidth: 4,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  planDate: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
  },
  planMeta: {
    fontSize: FONTS.sizes.sm,
    marginTop: 2,
  },
  deleteBtn: {
    padding: SPACING.xs,
  },
  deleteIcon: {
    fontSize: 18,
  },
  veggieRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  veggieLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  veggieList: {
    fontSize: FONTS.sizes.sm,
    flex: 1,
  },
  dishesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.xs,
  },
  dishPill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.xl,
  },
  dishText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '500',
    maxWidth: 120,
  },
  morePill: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs,
    borderRadius: BORDER_RADIUS.xl,
  },
  moreText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '500',
  },
});
