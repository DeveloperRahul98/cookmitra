import React, { useState, useEffect } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, Image, StyleSheet,
  ActivityIndicator, Alert, Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../utils/types';
import { MealDBFilterResult, getMealById, getIndianMeals } from '../services/themealdbApi';
import { getCachedSuggestions, cacheSuggestions, getCachedMealDetails, cacheMealDetails } from '../services/mealdbCache';
import { convertToLocalRecipe } from '../utils/mealdbAdapter';
import { getCurrentMealType } from '../services/mealEngine';
import { t, getLanguage } from '../utils/language';
import { translateBatch } from '../services/translationService';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const CARD_WIDTH = SCREEN_WIDTH * 0.52;
const CARD_HEIGHT = 170;

interface SuggestionCarouselProps {
  dietMode: 'veg' | 'nonveg';
}

const MEAL_TYPE_COLORS: Record<string, string> = {
  breakfast: '#FF7043',
  lunch: '#66BB6A',
  dinner: '#5C6BC0',
};

const MEAL_TYPE_EMOJIS: Record<string, string> = {
  breakfast: '🌅',
  lunch: '☀️',
  dinner: '🌙',
};

const NON_VEG_KEYWORDS = [
  'chicken', 'lamb', 'mutton', 'beef', 'pork', 'fish', 'prawn', 'shrimp',
  'salmon', 'tuna', 'cod', 'crab', 'lobster', 'meat', 'keema', 'tandoori chicken',
  'egg', 'goat', 'duck', 'turkey', 'seafood', 'anchov',
];

function isNonVegMeal(name: string): boolean {
  const lower = name.toLowerCase();
  return NON_VEG_KEYWORDS.some((kw) => lower.includes(kw));
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

export default function SuggestionCarousel({ dietMode }: SuggestionCarouselProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { colors } = useTheme();
  const [suggestions, setSuggestions] = useState<MealDBFilterResult[]>([]);
  const [translatedNames, setTranslatedNames] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [tappedId, setTappedId] = useState<string | null>(null);

  const mealType = getCurrentMealType();
  const accentColor = MEAL_TYPE_COLORS[mealType];

  useEffect(() => {
    fetchSuggestions();
  }, [dietMode]);

  // Translate recipe names when suggestions change and language is not English
  useEffect(() => {
    const lang = getLanguage();
    if (lang === 'en' || suggestions.length === 0) return;

    const names = suggestions.map((s) => s.strMeal);
    translateBatch(names, lang).then((translated) => {
      const map: Record<string, string> = {};
      suggestions.forEach((s, i) => {
        if (translated[i] && translated[i] !== s.strMeal) {
          map[s.idMeal] = translated[i];
        }
      });
      setTranslatedNames(map);
    });
  }, [suggestions]);

  const fetchSuggestions = async () => {
    setLoading(true);
    try {
      const cacheKey = `suggestions_indian_${dietMode}`;

      // Check cache
      const cached = await getCachedSuggestions(cacheKey);
      if (cached && cached.length > 0) {
        const filtered = dietMode === 'veg'
          ? cached.filter((m) => !isNonVegMeal(m.strMeal))
          : cached;
        if (filtered.length > 0) {
          setSuggestions(shuffleArray(filtered).slice(0, 10));
          setLoading(false);
          return;
        }
      }

      // Only fetch Indian meals — no international cuisines
      const indianResults = await getIndianMeals();
      const meals: MealDBFilterResult[] = [];

      for (const meal of indianResults) {
        if (dietMode === 'veg' && isNonVegMeal(meal.strMeal)) continue;
        meals.push(meal);
      }

      if (meals.length > 0) {
        await cacheSuggestions(cacheKey, meals);
        setSuggestions(shuffleArray(meals).slice(0, 10));
      }
    } catch {
      // Silently fail — carousel just won't show
    } finally {
      setLoading(false);
    }
  };

  const handleCardPress = async (meal: MealDBFilterResult) => {
    setTappedId(meal.idMeal);
    try {
      let fullMeal = await getCachedMealDetails(meal.idMeal);
      if (!fullMeal) {
        fullMeal = await getMealById(meal.idMeal);
        if (fullMeal) {
          await cacheMealDetails(meal.idMeal, fullMeal);
        }
      }
      if (!fullMeal) {
        Alert.alert(t('common.error'), t('recipe.notFound'));
        return;
      }

      const localRecipe = convertToLocalRecipe(fullMeal, []);

      navigation.navigate('RecipeDetail', {
        meal: {
          id: `suggestion-${meal.idMeal}`,
          type: mealType,
          dishName: localRecipe.dishName,
          description: localRecipe.description,
          cookTime: localRecipe.cookTime,
          difficulty: localRecipe.difficulty,
          source: 'mealdb',
          mealdbId: meal.idMeal,
          thumbnailUrl: meal.strMealThumb,
        },
        vegetables: [],
      });
    } catch {
      Alert.alert(t('common.error'), t('recipe.notFound'));
    } finally {
      setTappedId(null);
    }
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionEmoji]}>{MEAL_TYPE_EMOJIS[mealType]}</Text>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            {t('home.suggestedFor')} {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
          </Text>
        </View>
        <View style={styles.loadingRow}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={[styles.skeletonCard, { backgroundColor: colors.surface }]} />
          ))}
        </View>
      </View>
    );
  }

  if (suggestions.length === 0) return null;

  return (
    <View style={styles.container}>
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionEmoji}>{MEAL_TYPE_EMOJIS[mealType]}</Text>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {t('home.suggestedFor')} {mealType.charAt(0).toUpperCase() + mealType.slice(1)}
        </Text>
      </View>

      <FlatList
        data={suggestions}
        horizontal
        keyExtractor={(item) => item.idMeal}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.card, { borderTopColor: accentColor }]}
            onPress={() => handleCardPress(item)}
            activeOpacity={0.85}
            disabled={tappedId !== null}
          >
            <Image
              source={{ uri: item.strMealThumb }}
              style={styles.cardImage}
              resizeMode="cover"
            />
            <View style={styles.cardGradient}>
              {tappedId === item.idMeal ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Text style={styles.cardTitle} numberOfLines={translatedNames[item.idMeal] ? 1 : 2}>{item.strMeal}</Text>
                  {translatedNames[item.idMeal] && (
                    <Text style={styles.cardTitleTranslated} numberOfLines={1}>{translatedNames[item.idMeal]}</Text>
                  )}
                </>
              )}
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: SPACING.xl,
  },
  loadingContainer: {
    paddingTop: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.md,
  },
  sectionEmoji: {
    fontSize: 20,
    marginRight: SPACING.sm,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  listContent: {
    paddingHorizontal: SPACING.xl,
    gap: SPACING.md,
  },
  card: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    borderTopWidth: 3,
    elevation: 3,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  cardImage: {
    width: '100%',
    height: '100%',
    position: 'absolute',
  },
  cardGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
    minHeight: 48,
  },
  cardTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 18,
  },
  cardTitleTranslated: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.8)',
    lineHeight: 14,
    marginTop: 1,
  },
  loadingRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.xl,
    gap: SPACING.md,
  },
  skeletonCard: {
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: BORDER_RADIUS.lg,
  },
});
