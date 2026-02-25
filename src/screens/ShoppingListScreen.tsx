import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, Share, Alert,
} from 'react-native';
import * as Clipboard from 'expo-clipboard';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { ShoppingItem } from '../utils/types';
import { t } from '../utils/language';

interface ShoppingListScreenProps {
  route: {
    params: {
      items: ShoppingItem[];
    };
  };
}

export default function ShoppingListScreen({ route }: ShoppingListScreenProps) {
  const { colors } = useTheme();
  const [items, setItems] = useState<ShoppingItem[]>(route.params?.items || []);

  const togglePurchased = (id: string) => {
    setItems(items.map((item) =>
      item.id === id ? { ...item, purchased: !item.purchased } : item
    ));
  };

  const categories = ['Spices', 'Dairy', 'Grains & Lentils', 'Other'] as const;

  const groupedItems = categories.reduce((acc, cat) => {
    const catItems = items.filter((i) => i.category === cat);
    if (catItems.length > 0) acc[cat] = catItems;
    return acc;
  }, {} as Record<string, ShoppingItem[]>);

  const pendingCount = items.filter((i) => !i.purchased).length;

  const getShareText = () => {
    let text = t('shopping.shareTitle') + '\n\n';
    Object.entries(groupedItems).forEach(([category, catItems]) => {
      text += `${category}:\n`;
      catItems.forEach((item) => {
        text += `${item.purchased ? '[x]' : '[ ]'} ${item.name}\n`;
      });
      text += '\n';
    });
    return text;
  };

  const handleShare = async () => {
    try {
      await Share.share({ message: getShareText() });
    } catch (err) {
      Alert.alert(t('common.error'), t('shopping.shareError'));
    }
  };

  const handleCopy = async () => {
    await Clipboard.setStringAsync(getShareText());
    Alert.alert(t('shopping.copied'), t('shopping.copiedMsg'));
  };

  if (items.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={styles.emptyIcon}>✅</Text>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>{t('shopping.allSet')}</Text>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          {t('shopping.noItems')}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{t('shopping.title')}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {t('shopping.remaining', { count: pendingCount })}
        </Text>
      </View>

      {/* Share Buttons */}
      <View style={styles.shareRow}>
        <TouchableOpacity style={[styles.shareButton, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={handleShare}>
          <Text style={styles.shareIcon}>📤</Text>
          <Text style={[styles.shareText, { color: colors.text }]}>{t('shopping.share')}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.shareButton, { backgroundColor: colors.surface, borderColor: colors.border }]} onPress={handleCopy}>
          <Text style={styles.shareIcon}>📋</Text>
          <Text style={[styles.shareText, { color: colors.text }]}>{t('shopping.copy')}</Text>
        </TouchableOpacity>
      </View>

      {/* Items */}
      <ScrollView style={styles.listContainer} showsVerticalScrollIndicator={false}>
        {Object.entries(groupedItems).map(([category, catItems]) => (
          <View key={category} style={styles.categorySection}>
            <Text style={[styles.categoryTitle, { color: colors.textSecondary }]}>{category}</Text>
            {catItems.map((item) => (
              <TouchableOpacity
                key={item.id}
                style={[styles.itemRow, { backgroundColor: colors.surface }, item.purchased && styles.itemRowPurchased]}
                onPress={() => togglePurchased(item.id)}
                activeOpacity={0.7}
              >
                <View style={[styles.checkbox, { borderColor: colors.primary }, item.purchased && { backgroundColor: colors.primary }]}>
                  {item.purchased && <Text style={[styles.checkmark, { color: colors.textLight }]}>✓</Text>}
                </View>
                <Text style={[styles.itemName, { color: colors.text }, item.purchased && { textDecorationLine: 'line-through', color: colors.textSecondary }]}>
                  {item.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        ))}
        <View style={{ height: 40 }} />
      </ScrollView>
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
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
  },
  subtitle: {
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.xs,
  },
  shareRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
    gap: SPACING.md,
  },
  shareButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    gap: SPACING.xs,
  },
  shareIcon: {
    fontSize: 16,
  },
  shareText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: SPACING.xl,
  },
  categorySection: {
    marginBottom: SPACING.xl,
  },
  categoryTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: SPACING.md,
  },
  itemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.sm,
  },
  itemRowPurchased: {
    opacity: 0.6,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  checkmark: {
    fontWeight: '700',
    fontSize: 14,
  },
  itemName: {
    fontSize: FONTS.sizes.md,
  },
});
