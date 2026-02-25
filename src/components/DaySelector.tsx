import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { t } from '../utils/language';

interface DaySelectorProps {
  totalDays: number;
  selectedDay: number;
  onSelectDay: (day: number) => void;
}

export default function DaySelector({ totalDays, selectedDay, onSelectDay }: DaySelectorProps) {
  const { colors } = useTheme();
  const days = Array.from({ length: totalDays }, (_, i) => i + 1);

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.container} contentContainerStyle={styles.contentContainer}>
      {days.map((day) => (
        <TouchableOpacity
          key={day}
          style={[
            styles.dayTab,
            { backgroundColor: colors.surface, borderColor: colors.border },
            selectedDay === day && { backgroundColor: colors.primary, borderColor: colors.primaryDark },
          ]}
          onPress={() => onSelectDay(day)}
          activeOpacity={0.7}
        >
          <Text style={[
            styles.dayLabel,
            { color: colors.textSecondary },
            selectedDay === day && { color: colors.textLight },
          ]}>
            {t('daySelector.day')}
          </Text>
          <Text style={[
            styles.dayNumber,
            { color: colors.text },
            selectedDay === day && { color: colors.textLight },
          ]}>
            {day}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 0,
    paddingTop: SPACING.sm,
    paddingBottom: SPACING.xs,
  },
  contentContainer: {
    paddingHorizontal: SPACING.lg,
  },
  dayTab: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 56,
    height: 64,
    borderRadius: BORDER_RADIUS.md,
    marginRight: SPACING.sm,
    borderWidth: 1.5,
  },
  dayLabel: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '500',
  },
  dayNumber: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
  },
});
