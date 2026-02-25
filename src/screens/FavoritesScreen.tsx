import React, { useState, useCallback } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { Recipe, RootStackParamList } from '../utils/types';
import { getFavoriteRecipes, removeFavoriteRecipe, clearAllFavorites, getAllRatings } from '../services/storage';
import { t } from '../utils/language';
import StarRating from '../components/StarRating';

export default function FavoritesScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors } = useTheme();
  const [favorites, setFavorites] = useState<Recipe[]>([]);
  const [ratings, setRatings] = useState<Record<string, number>>({});

  useFocusEffect(
    useCallback(() => {
      loadFavorites();
      loadRatings();
    }, [])
  );

  const loadFavorites = async () => {
    const data = await getFavoriteRecipes();
    setFavorites(data);
  };

  const loadRatings = async () => {
    const data = await getAllRatings();
    setRatings(data);
  };

  const handleRemove = (dishName: string) => {
    Alert.alert(
      t('favorites.removeTitle'),
      t('favorites.removeMsg', { dish: dishName }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('favorites.remove'),
          style: 'destructive',
          onPress: async () => {
            await removeFavoriteRecipe(dishName);
            await loadFavorites();
          },
        },
      ]
    );
  };

  const handleClearAll = () => {
    Alert.alert(
      t('favorites.clearAllTitle'),
      t('favorites.clearAllMsg', { count: favorites.length }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('home.clearAll'),
          style: 'destructive',
          onPress: async () => {
            await clearAllFavorites();
            await loadFavorites();
          },
        },
      ]
    );
  };

  const handleNavigateToRecipe = (recipe: Recipe) => {
    const meal = {
      id: recipe.dishName.toLowerCase().replace(/\s+/g, '-'),
      type: 'lunch' as const,
      dishName: recipe.dishName,
      description: recipe.description,
      cookTime: recipe.cookTime,
      difficulty: recipe.difficulty,
      source: recipe.source,
      mealdbId: recipe.mealdbId,
      thumbnailUrl: recipe.thumbnailUrl,
    };
    const vegetables = recipe.ingredients
      .filter((i) => i.fromFridge)
      .map((i) => i.name);
    navigation.navigate('RecipeDetail', { meal, vegetables });
  };

  const renderRecipeCard = ({ item }: { item: Recipe }) => (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: colors.surface, borderLeftColor: colors.accent }]}
      onPress={() => handleNavigateToRecipe(item)}
      activeOpacity={0.7}
    >
      <View style={styles.cardHeader}>
        <Text style={[styles.dishName, { color: colors.text }]}>{item.dishName}</Text>
      </View>
      <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>{item.description}</Text>
      <View style={styles.metaRow}>
        <Text style={[styles.metaItem, { color: colors.textSecondary }]}>⏱ {item.cookTime}</Text>
        <Text style={[styles.metaItem, { color: colors.textSecondary }]}>🍽 {item.servings} {t('favorites.servings')}</Text>
        <Text style={[styles.metaItem, { color: colors.textSecondary }]}>📊 {item.difficulty}</Text>
      </View>
      {ratings[item.dishName] ? (
        <View style={styles.ratingRow}>
          <StarRating rating={ratings[item.dishName]} size={16} color={colors.accent} />
        </View>
      ) : null}
      <View style={styles.nutritionRow}>
        <Text style={[styles.nutritionItem, { color: colors.primary }]}>{item.nutrition.calories} cal</Text>
        <Text style={[styles.nutritionDot, { color: colors.border }]}>•</Text>
        <Text style={[styles.nutritionItem, { color: colors.primary }]}>{item.nutrition.protein}{t('favorites.protein')}</Text>
        <Text style={[styles.nutritionDot, { color: colors.border }]}>•</Text>
        <Text style={[styles.nutritionItem, { color: colors.primary }]}>{item.nutrition.carbs}{t('favorites.carbs')}</Text>
      </View>
      <View style={[styles.cardFooter, { borderTopColor: colors.border }]}>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => handleRemove(item.dishName)}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <Text style={styles.removeButtonIcon}>🗑️</Text>
          <Text style={[styles.removeButtonText, { color: colors.error }]}>{t('favorites.remove')}</Text>
        </TouchableOpacity>
        <View style={styles.viewRecipeRow}>
          <Text style={[styles.viewRecipeText, { color: colors.primary }]}>{t('favorites.viewRecipe')}</Text>
          <Text style={[styles.viewRecipeArrow, { color: colors.primary }]}>→</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  if (favorites.length === 0) {
    return (
      <View style={[styles.emptyContainer, { backgroundColor: colors.background }]}>
        <Text style={styles.emptyIcon}>🤍</Text>
        <Text style={[styles.emptyTitle, { color: colors.text }]}>{t('favorites.emptyTitle')}</Text>
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          {t('favorites.emptyText')}
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.header, { backgroundColor: colors.primary }]}>
        <View style={styles.headerRow}>
          <View>
            <Text style={styles.title}>{t('favorites.title')}</Text>
            <Text style={styles.subtitle}>{t('favorites.savedRecipes', { count: favorites.length })}</Text>
          </View>
          <TouchableOpacity style={styles.clearAllBtn} onPress={handleClearAll}>
            <Text style={styles.clearAllText}>{t('home.clearAll')}</Text>
          </TouchableOpacity>
        </View>
      </View>
      <FlatList
        data={favorites}
        keyExtractor={(item) => item.dishName}
        renderItem={renderRecipeCard}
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
    color: '#FFFFFF',
    fontWeight: '600',
  },
  title: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
    color: '#FFFFFF',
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
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    borderLeftWidth: 4,
  },
  cardHeader: {
    marginBottom: SPACING.sm,
  },
  dishName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  description: {
    fontSize: FONTS.sizes.sm,
    lineHeight: 20,
    marginBottom: SPACING.md,
  },
  metaRow: {
    flexDirection: 'row',
    gap: SPACING.lg,
    marginBottom: SPACING.sm,
  },
  metaItem: {
    fontSize: FONTS.sizes.sm,
  },
  ratingRow: {
    marginTop: SPACING.xs,
    marginBottom: SPACING.xs,
  },
  nutritionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  nutritionItem: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '500',
  },
  nutritionDot: {
    fontSize: FONTS.sizes.xs,
    marginHorizontal: SPACING.sm,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: SPACING.md,
    paddingTop: SPACING.md,
    borderTopWidth: 1,
  },
  removeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(211,47,47,0.08)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  removeButtonIcon: {
    fontSize: 14,
    marginRight: SPACING.xs,
  },
  removeButtonText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  viewRecipeRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewRecipeText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  viewRecipeArrow: {
    fontSize: FONTS.sizes.md,
    marginLeft: SPACING.xs,
    fontWeight: '600',
  },
});
