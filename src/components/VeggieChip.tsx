import React from 'react';
import { TouchableOpacity, Text, View, StyleSheet } from 'react-native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { getLanguage } from '../utils/language';

interface VeggieChipProps {
  name: string;
  hindiName?: string;
  teluguName?: string;
  emoji?: string;
  selected?: boolean;
  onPress?: () => void;
  onRemove?: () => void;
  showRemove?: boolean;
}

export default function VeggieChip({ name, hindiName, teluguName, emoji, selected = false, onPress, onRemove, showRemove = false }: VeggieChipProps) {
  const { colors } = useTheme();
  const lang = getLanguage();
  const subtitle = lang === 'hi' ? hindiName : lang === 'te' ? teluguName : undefined;

  return (
    <TouchableOpacity
      style={[
        styles.chip,
        { backgroundColor: colors.chipBackground, borderColor: 'transparent' },
        selected && { backgroundColor: colors.primary, borderColor: colors.primaryDark },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {emoji && <Text style={styles.emoji}>{emoji}</Text>}
      <View>
        <Text style={[styles.text, { color: colors.chipText }, selected && { color: colors.textLight }]}>{name}</Text>
        {subtitle && subtitle !== name && (
          <Text style={[styles.hindiText, { color: colors.textSecondary }, selected && styles.hindiTextSelected]}>{subtitle}</Text>
        )}
      </View>
      {showRemove && (
        <TouchableOpacity onPress={onRemove} style={styles.removeBtn}>
          <Text style={[styles.removeText, { color: colors.textLight }]}>x</Text>
        </TouchableOpacity>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.xl,
    marginRight: SPACING.sm,
    marginBottom: SPACING.sm,
    borderWidth: 1.5,
  },
  emoji: {
    fontSize: FONTS.sizes.md,
    marginRight: SPACING.xs,
  },
  text: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
  },
  hindiText: {
    fontSize: 10,
    marginTop: 1,
  },
  hindiTextSelected: {
    color: 'rgba(255,255,255,0.7)',
  },
  removeBtn: {
    marginLeft: SPACING.xs,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: 'rgba(0,0,0,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  removeText: {
    fontSize: 12,
    fontWeight: 'bold',
    lineHeight: 14,
  },
});
