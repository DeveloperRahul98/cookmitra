import React, { useMemo } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../contexts/ThemeContext';
import { CookingLogEntry } from '../services/gamificationStorage';
import { SPACING, FONTS } from '../utils/theme';

interface CookingCalendarProps {
  cookingLog: CookingLogEntry[];
}

const WEEKS = 12;
const CELL_SIZE = 14;
const CELL_GAP = 3;

export default function CookingCalendar({ cookingLog }: CookingCalendarProps) {
  const { colors } = useTheme();

  const { grid, monthLabels } = useMemo(() => {
    // Count meals per day
    const countByDate = new Map<string, number>();
    for (const entry of cookingLog) {
      countByDate.set(entry.dateKey, (countByDate.get(entry.dateKey) || 0) + 1);
    }

    // Build grid: 7 rows (Mon=0 ... Sun=6) x WEEKS columns
    const today = new Date();
    const todayDay = today.getDay(); // 0=Sun, 1=Mon, ...
    // Adjust so Monday = 0
    const todayMondayIdx = todayDay === 0 ? 6 : todayDay - 1;

    // Total days to go back
    const totalDays = (WEEKS - 1) * 7 + todayMondayIdx + 1;
    const startDate = new Date(today);
    startDate.setDate(startDate.getDate() - totalDays + 1);

    const gridData: { dateKey: string; count: number }[][] = [];
    const months: { label: string; col: number }[] = [];
    let lastMonth = -1;

    for (let col = 0; col < WEEKS; col++) {
      const column: { dateKey: string; count: number }[] = [];
      for (let row = 0; row < 7; row++) {
        const dayIndex = col * 7 + row;
        const date = new Date(startDate);
        date.setDate(date.getDate() + dayIndex);

        // Don't show future dates
        if (date > today) {
          column.push({ dateKey: '', count: -1 }); // -1 = hidden
        } else {
          const y = date.getFullYear();
          const m = String(date.getMonth() + 1).padStart(2, '0');
          const d = String(date.getDate()).padStart(2, '0');
          const dateKey = `${y}-${m}-${d}`;
          column.push({ dateKey, count: countByDate.get(dateKey) || 0 });

          // Track month labels
          const monthIdx = date.getMonth();
          if (monthIdx !== lastMonth) {
            const monthName = date.toLocaleString('default', { month: 'short' });
            months.push({ label: monthName, col });
            lastMonth = monthIdx;
          }
        }
      }
      gridData.push(column);
    }

    return { grid: gridData, monthLabels: months };
  }, [cookingLog]);

  const getCellColor = (count: number): string => {
    if (count < 0) return 'transparent';
    if (count === 0) return colors.border;
    if (count === 1) return colors.primary + '55';
    if (count === 2) return colors.primary + 'AA';
    return colors.primary;
  };

  return (
    <View style={styles.container}>
      {/* Month labels */}
      <View style={[styles.monthRow, { marginLeft: 0 }]}>
        {monthLabels.map((m, i) => (
          <Text
            key={i}
            style={[
              styles.monthLabel,
              { color: colors.textSecondary, left: m.col * (CELL_SIZE + CELL_GAP) },
            ]}
          >
            {m.label}
          </Text>
        ))}
      </View>

      {/* Grid */}
      <View style={styles.gridContainer}>
        {grid.map((col, colIdx) => (
          <View key={colIdx} style={styles.column}>
            {col.map((cell, rowIdx) => (
              <View
                key={rowIdx}
                style={[
                  styles.cell,
                  { backgroundColor: getCellColor(cell.count) },
                ]}
              />
            ))}
          </View>
        ))}
      </View>

      {/* Legend */}
      <View style={styles.legend}>
        <Text style={[styles.legendText, { color: colors.textSecondary }]}>Less</Text>
        <View style={[styles.cell, { backgroundColor: colors.border }]} />
        <View style={[styles.cell, { backgroundColor: colors.primary + '55' }]} />
        <View style={[styles.cell, { backgroundColor: colors.primary + 'AA' }]} />
        <View style={[styles.cell, { backgroundColor: colors.primary }]} />
        <Text style={[styles.legendText, { color: colors.textSecondary }]}>More</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  monthRow: {
    position: 'relative',
    width: WEEKS * (CELL_SIZE + CELL_GAP),
    height: 16,
    marginBottom: SPACING.xs,
  },
  monthLabel: {
    position: 'absolute',
    fontSize: 10,
    fontWeight: '500',
  },
  gridContainer: {
    flexDirection: 'row',
    gap: CELL_GAP,
  },
  column: {
    gap: CELL_GAP,
  },
  cell: {
    width: CELL_SIZE,
    height: CELL_SIZE,
    borderRadius: 3,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: SPACING.md,
  },
  legendText: {
    fontSize: 10,
    fontWeight: '500',
  },
});
