import React, { useState, useCallback, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useGamification } from '../contexts/GamificationContext';
import { BADGE_DEFINITIONS } from '../services/badgeDefinitions';
import CookingCalendar from '../components/CookingCalendar';
import StarRating from '../components/StarRating';
import { getAllRatings, saveRating } from '../services/storage';
import { t } from '../utils/language';

export default function StatsScreen() {
  const { colors } = useTheme();
  const {
    currentStreak, bestStreak, cookedToday,
    totalMealsCooked, cookingLog, unlockedBadges, showToast,
  } = useGamification();

  const [ratings, setRatings] = useState<Record<string, number>>({});

  useFocusEffect(
    useCallback(() => {
      getAllRatings().then(setRatings);
    }, [])
  );

  const unratedDishes = useMemo(() => {
    const seen = new Set<string>();
    return cookingLog.filter((e) => {
      if (seen.has(e.dishName) || ratings[e.dishName]) return false;
      seen.add(e.dishName);
      return true;
    });
  }, [cookingLog, ratings]);

  const handleRate = async (dishName: string, rating: number) => {
    setRatings((prev) => ({ ...prev, [dishName]: rating }));
    await saveRating(dishName, rating);
  };

  const stats = useMemo(() => {
    const uniqueDishes = new Set(cookingLog.map((e) => e.dishName));
    const uniqueDays = new Set(cookingLog.map((e) => e.dateKey));
    const cuisineCounts = new Map<string, number>();
    for (const e of cookingLog) {
      if (e.cuisine) {
        cuisineCounts.set(e.cuisine, (cuisineCounts.get(e.cuisine) || 0) + 1);
      }
    }
    let topCuisine = '—';
    let topCount = 0;
    for (const [cuisine, count] of cuisineCounts) {
      if (count > topCount) {
        topCuisine = cuisine;
        topCount = count;
      }
    }
    return {
      uniqueDishes: uniqueDishes.size,
      daysActive: uniqueDays.size,
      topCuisine,
    };
  }, [cookingLog]);

  const recentMeals = cookingLog.slice(0, 5);

  if (totalMealsCooked === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={styles.emptyEmoji}>📊</Text>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>{t('stats.noCookingYet')}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      {/* Streak Hero */}
      <View style={[styles.streakHero, { backgroundColor: colors.primary }]}>
        <Text style={styles.heroFlame}>🔥</Text>
        <Text style={styles.heroStreakNum}>{currentStreak}</Text>
        <Text style={styles.heroStreakLabel}>{t('stats.currentStreak')}</Text>
        <View style={styles.heroRow}>
          <View style={styles.heroStat}>
            <Text style={styles.heroStatNum}>{bestStreak}</Text>
            <Text style={styles.heroStatLabel}>{t('stats.bestStreak')}</Text>
          </View>
          <View style={styles.heroDivider} />
          <View style={styles.heroStat}>
            <Text style={styles.heroStatNum}>{cookedToday ? '✅' : '—'}</Text>
            <Text style={styles.heroStatLabel}>Today</Text>
          </View>
        </View>
      </View>

      {/* Quick Stats */}
      <View style={styles.statsGrid}>
        <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
          <Text style={styles.statEmoji}>🍳</Text>
          <Text style={[styles.statNum, { color: colors.text }]}>{totalMealsCooked}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('stats.totalCooked')}</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
          <Text style={styles.statEmoji}>🍽️</Text>
          <Text style={[styles.statNum, { color: colors.text }]}>{stats.uniqueDishes}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('stats.uniqueDishes')}</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
          <Text style={styles.statEmoji}>📅</Text>
          <Text style={[styles.statNum, { color: colors.text }]}>{stats.daysActive}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('stats.daysActive')}</Text>
        </View>
        <View style={[styles.statCard, { backgroundColor: colors.surface }]}>
          <Text style={styles.statEmoji}>🌍</Text>
          <Text style={[styles.statNum, { color: colors.text }]} numberOfLines={1}>{stats.topCuisine}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('stats.topCuisine')}</Text>
        </View>
      </View>

      {/* Cooking Calendar */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('stats.cookingCalendar')}</Text>
        <View style={[styles.calendarCard, { backgroundColor: colors.surface }]}>
          <CookingCalendar cookingLog={cookingLog} />
        </View>
      </View>

      {/* Badges */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('stats.badges')}</Text>
        <Text style={[styles.sectionSubtitle, { color: colors.textSecondary }]}>
          {t('stats.earned', { count: unlockedBadges.length, total: BADGE_DEFINITIONS.length })}
        </Text>
        <View style={styles.badgeGrid}>
          {BADGE_DEFINITIONS.map((badge) => {
            const unlocked = unlockedBadges.includes(badge.id);
            return (
              <TouchableOpacity
                key={badge.id}
                style={[
                  styles.badgeItem,
                  { backgroundColor: colors.surface },
                  !unlocked && { opacity: 0.4 },
                ]}
                onPress={() => {
                  if (unlocked) {
                    showToast({ message: t(badge.descKey), emoji: badge.emoji, type: 'info' });
                  } else {
                    showToast({ message: t(badge.descKey), emoji: '🔒', type: 'info' });
                  }
                }}
                activeOpacity={0.7}
              >
                <Text style={styles.badgeEmoji}>{unlocked ? badge.emoji : '🔒'}</Text>
                <Text style={[styles.badgeName, { color: colors.text }]} numberOfLines={1}>
                  {unlocked ? t(badge.nameKey) : t('stats.locked')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Recently Cooked */}
      {recentMeals.length > 0 && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('stats.recentlyCooked')}</Text>
          {recentMeals.map((entry) => {
            const date = new Date(entry.cookedAt);
            const dateStr = `${date.getDate()}/${date.getMonth() + 1}`;
            const timeStr = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            return (
              <View key={entry.id} style={[styles.recentRow, { backgroundColor: colors.surface }]}>
                <Text style={styles.recentEmoji}>🍽️</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.recentName, { color: colors.text }]} numberOfLines={1}>
                    {entry.dishName}
                  </Text>
                  {entry.cuisine && (
                    <Text style={[styles.recentCuisine, { color: colors.textSecondary }]}>
                      {entry.cuisine}
                    </Text>
                  )}
                </View>
                <Text style={[styles.recentDate, { color: colors.textSecondary }]}>
                  {dateStr} {timeStr}
                </Text>
              </View>
            );
          })}
        </View>
      )}

      {/* Rate Your Dishes */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('stats.rateYourDishes')}</Text>
        {unratedDishes.length === 0 ? (
          <Text style={[styles.allRatedText, { color: colors.textSecondary }]}>
            {t('stats.allRated')}
          </Text>
        ) : (
          unratedDishes.map((entry) => (
            <View key={entry.dishName} style={[styles.rateRow, { backgroundColor: colors.surface }]}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.recentName, { color: colors.text }]} numberOfLines={1}>
                  {entry.dishName}
                </Text>
                {entry.cuisine && (
                  <Text style={[styles.recentCuisine, { color: colors.textSecondary }]}>
                    {entry.cuisine}
                  </Text>
                )}
              </View>
              <StarRating rating={0} onRate={(r) => handleRate(entry.dishName, r)} size={22} color={colors.accent} />
            </View>
          ))
        )}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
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
  emptyEmoji: {
    fontSize: 64,
    marginBottom: SPACING.lg,
  },
  emptyTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '600',
    textAlign: 'center',
  },
  streakHero: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    paddingHorizontal: SPACING.xl,
    borderBottomLeftRadius: BORDER_RADIUS.xl,
    borderBottomRightRadius: BORDER_RADIUS.xl,
  },
  heroFlame: {
    fontSize: 48,
  },
  heroStreakNum: {
    fontSize: 56,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: SPACING.xs,
  },
  heroStreakLabel: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '600',
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.lg,
    gap: SPACING.xl,
  },
  heroStat: {
    alignItems: 'center',
  },
  heroStatNum: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  heroStatLabel: {
    fontSize: FONTS.sizes.xs,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  heroDivider: {
    width: 1,
    height: 32,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.lg,
    gap: SPACING.sm,
  },
  statCard: {
    width: '48%',
    flexGrow: 1,
    flexBasis: '45%',
    alignItems: 'center',
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  statEmoji: {
    fontSize: 24,
    marginBottom: SPACING.xs,
  },
  statNum: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '800',
  },
  statLabel: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    marginTop: 2,
  },
  section: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  sectionSubtitle: {
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.md,
  },
  calendarCard: {
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
  },
  badgeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  badgeItem: {
    alignItems: 'center',
    width: '22%',
    flexGrow: 1,
    flexBasis: '20%',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xs,
    borderRadius: BORDER_RADIUS.md,
  },
  badgeEmoji: {
    fontSize: 28,
    marginBottom: SPACING.xs,
  },
  badgeName: {
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },
  recentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  recentEmoji: {
    fontSize: 20,
  },
  recentName: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  recentCuisine: {
    fontSize: FONTS.sizes.xs,
    marginTop: 1,
  },
  recentDate: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '500',
  },
  rateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  allRatedText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    textAlign: 'center',
    paddingVertical: SPACING.lg,
  },
});
