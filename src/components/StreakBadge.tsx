import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { t } from '../utils/language';

interface StreakBadgeProps {
  currentStreak: number;
  cookedToday: boolean;
  onPress?: () => void;
}

export default function StreakBadge({ currentStreak, cookedToday, onPress }: StreakBadgeProps) {
  const { colors } = useTheme();
  const pulseAnim = useRef(new Animated.Value(1)).current;

  // Subtle pulse when user hasn't cooked today (reminder)
  useEffect(() => {
    if (!cookedToday && currentStreak > 0) {
      const animation = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 0.5, duration: 1200, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1, duration: 1200, useNativeDriver: true }),
        ])
      );
      animation.start();
      return () => animation.stop();
    } else {
      pulseAnim.setValue(1);
    }
  }, [cookedToday, currentStreak, pulseAnim]);

  const streakText = currentStreak > 0
    ? t('streak.dayStreak', { count: currentStreak })
    : t('streak.newStreak');

  const hintText = currentStreak > 0 && !cookedToday
    ? t('streak.cookToday')
    : currentStreak === 0
    ? t('streak.noCookYet')
    : null;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        {
          backgroundColor: cookedToday ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.12)',
          borderColor: cookedToday ? 'rgba(255,255,255,0.4)' : 'rgba(255,255,255,0.2)',
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.flame}>🔥</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.streakText}>{streakText}</Text>
        {hintText && (
          <View style={styles.hintRow}>
            {!cookedToday && currentStreak > 0 && (
              <Animated.View style={[styles.pulsingDot, { opacity: pulseAnim }]} />
            )}
            <Text style={styles.hintText}>{hintText}</Text>
          </View>
        )}
      </View>
      <Text style={styles.arrow}>›</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  flame: {
    fontSize: 22,
  },
  streakText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  hintRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 1,
    gap: 4,
  },
  pulsingDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FFD54F',
  },
  hintText: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.7)',
  },
  arrow: {
    fontSize: 20,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '600',
  },
});
