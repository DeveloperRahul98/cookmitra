import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, Share, Image,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList, Recipe } from '../utils/types';
import { getLocalRecipe, getMealDBRecipe } from '../services/mealEngine';
import { addFavoriteRecipe, removeFavoriteRecipe, isFavorite, getRating, saveRating, getPantryItems, savePantryItems, getMyShoppingList, saveMyShoppingList } from '../services/storage';
import { PANTRY_STAPLES } from '../utils/veggieList';
import { MyShoppingItem } from '../utils/types';
import NutritionBadge from '../components/NutritionBadge';
import StarRating from '../components/StarRating';
import RecipeActionBar from '../components/RecipeActionBar';
import { t, getLanguage } from '../utils/language';
import { scaleQuantity } from '../utils/quantityParser';
import { translateText, translateBatch } from '../services/translationService';
import { useGamification } from '../contexts/GamificationContext';

// Hindi names for common ingredients
const HINDI_INGREDIENT_NAMES: Record<string, string> = {
  'potato': 'Aloo', 'tomato': 'Tamatar', 'onion': 'Pyaaz', 'spinach': 'Palak',
  'cauliflower': 'Gobi', 'cabbage': 'Patta Gobi', 'carrot': 'Gajar',
  'green peas': 'Matar', 'capsicum': 'Shimla Mirch', 'eggplant': 'Baingan',
  'okra': 'Bhindi', 'bottle gourd': 'Lauki', 'bitter gourd': 'Karela',
  'ridge gourd': 'Turai', 'pumpkin': 'Kaddu', 'cucumber': 'Kheera',
  'beetroot': 'Chukandar', 'radish': 'Mooli', 'sweet potato': 'Shakarkandi',
  'turnip': 'Shalgam', 'corn': 'Makka', 'mushroom': 'Mushroom',
  'broccoli': 'Broccoli', 'french beans': 'Beans', 'fenugreek leaves': 'Methi',
  'mustard greens': 'Sarson', 'coriander leaves': 'Dhaniya Patti',
  'mint leaves': 'Pudina', 'curry leaves': 'Kadi Patta', 'drumstick': 'Sahjan',
  'raw banana': 'Kachha Kela', 'lotus stem': 'Kamal Kakdi', 'colocasia': 'Arbi',
  'pointed gourd': 'Parwal', 'ivy gourd': 'Tindora', 'cluster beans': 'Guar Phali',
  'wheat flour': 'Atta', 'cooking oil': 'Tel', 'ghee': 'Ghee', 'salt': 'Namak',
  'turmeric': 'Haldi', 'red chili powder': 'Lal Mirch', 'cumin seeds': 'Jeera',
  'cumin powder': 'Jeera Powder', 'coriander powder': 'Dhaniya Powder',
  'garam masala': 'Garam Masala', 'mustard seeds': 'Rai', 'green chilies': 'Hari Mirch',
  'ginger': 'Adrak', 'garlic': 'Lahsun', 'lemon juice': 'Nimbu Ka Ras',
  'lemon': 'Nimbu', 'rice': 'Chawal', 'basmati rice': 'Basmati Chawal',
  'moong dal': 'Moong Dal', 'toor dal': 'Arhar Dal', 'chana dal': 'Chana Dal',
  'urad dal': 'Urad Dal', 'curd': 'Dahi', 'yogurt': 'Dahi', 'milk': 'Doodh',
  'paneer': 'Paneer', 'butter': 'Makhan', 'cream': 'Malai', 'besan': 'Besan',
  'gram flour': 'Besan', 'black pepper': 'Kali Mirch', 'asafoetida': 'Heeng',
  'bay leaf': 'Tej Patta', 'cinnamon': 'Dalchini', 'cloves': 'Laung',
  'cardamom': 'Elaichi', 'fennel seeds': 'Saunf', 'fenugreek seeds': 'Methi Dana',
  'tamarind': 'Imli', 'jaggery': 'Gud', 'sugar': 'Cheeni', 'water': 'Paani',
  'green chilli': 'Hari Mirch', 'red chilli': 'Lal Mirch',
  'black mustard seeds': 'Rai', 'carom seeds': 'Ajwain',
  'amchur powder': 'Amchur', 'kasuri methi': 'Kasuri Methi', 'saffron': 'Kesar',
  'chicken': 'Murgi', 'eggs': 'Ande', 'egg': 'Anda', 'mutton': 'Mutton',
  'fish': 'Machli', 'prawns': 'Jhinga', 'lamb': 'Lamb', 'minced meat': 'Keema',
};

// Telugu names for common ingredients
const TELUGU_INGREDIENT_NAMES: Record<string, string> = {
  'potato': 'Bangaladumpa', 'tomato': 'Tomato', 'onion': 'Ullipaya',
  'spinach': 'Paalakura', 'cauliflower': 'Cauliflower', 'cabbage': 'Cabbage',
  'carrot': 'Carrot', 'green peas': 'Bathaani', 'capsicum': 'Capsicum',
  'eggplant': 'Vankaya', 'okra': 'Bendakaya', 'bottle gourd': 'Sorakaya',
  'bitter gourd': 'Kakarakaya', 'ridge gourd': 'Beerakaya', 'pumpkin': 'Gummadikaya',
  'cucumber': 'Dosakaya', 'beetroot': 'Beetroot', 'radish': 'Mullangi',
  'sweet potato': 'Chilakada Dumpa', 'turnip': 'Turnip', 'corn': 'Mokka Jonnalu',
  'mushroom': 'Puttugaddalu', 'broccoli': 'Broccoli', 'french beans': 'Chikkudukaya',
  'fenugreek leaves': 'Menthi Kura', 'mustard greens': 'Aavalu',
  'coriander leaves': 'Kothimeera', 'mint leaves': 'Pudina',
  'curry leaves': 'Karivepaku', 'drumstick': 'Mulakkada',
  'raw banana': 'Arati Kaya', 'lotus stem': 'Thamara Dumpa', 'colocasia': 'Chamagadda',
  'pointed gourd': 'Parwal', 'ivy gourd': 'Dondakaya', 'cluster beans': 'Goruchikkudu',
  'wheat flour': 'Godhumapindi', 'cooking oil': 'Noone', 'ghee': 'Neyyi',
  'salt': 'Uppu', 'turmeric': 'Pasupu', 'red chili powder': 'Mirapa Podi',
  'cumin seeds': 'Jeelakarra', 'cumin powder': 'Jeelakarra Podi',
  'coriander powder': 'Dhaniya Podi', 'garam masala': 'Garam Masala',
  'mustard seeds': 'Aavalu', 'green chilies': 'Pachi Mirapa',
  'ginger': 'Allam', 'garlic': 'Vellulli', 'lemon juice': 'Nimma Rasam',
  'lemon': 'Nimma Kaya', 'rice': 'Biyyam', 'basmati rice': 'Basmati Biyyam',
  'moong dal': 'Pesara Pappu', 'toor dal': 'Kandi Pappu',
  'chana dal': 'Senaga Pappu', 'urad dal': 'Minapa Pappu',
  'curd': 'Perugu', 'yogurt': 'Perugu', 'milk': 'Paalu',
  'paneer': 'Paneer', 'butter': 'Venna', 'cream': 'Meegada',
  'besan': 'Senaga Pindi', 'gram flour': 'Senaga Pindi',
  'black pepper': 'Miriyalu', 'asafoetida': 'Inguva',
  'bay leaf': 'Biryani Aaku', 'cinnamon': 'Dalchina Chakka', 'cloves': 'Lavangalu',
  'cardamom': 'Elakulu', 'fennel seeds': 'Sompu', 'fenugreek seeds': 'Menthi Ginjalu',
  'tamarind': 'Chintapandu', 'jaggery': 'Bellam', 'sugar': 'Chekkara',
  'water': 'Neellu', 'green chilli': 'Pachi Mirapa', 'red chilli': 'Mirapa Kaayalu',
  'black mustard seeds': 'Aavalu', 'carom seeds': 'Vaamu',
  'amchur powder': 'Mamidi Podi', 'kasuri methi': 'Kasuri Methi', 'saffron': 'Kumkuma Puvvu',
  'chicken': 'Kodi', 'eggs': 'Gudlu', 'egg': 'Guddu', 'mutton': 'Mamsam',
  'fish': 'Chepalu', 'prawns': 'Royyalu', 'lamb': 'Gorre Mamsam', 'minced meat': 'Keema',
};

function getLocalName(ingredientName: string): string | null {
  const lang = getLanguage();
  if (lang === 'en') return null;

  const nameMap = lang === 'hi' ? HINDI_INGREDIENT_NAMES : TELUGU_INGREDIENT_NAMES;
  const nameLower = ingredientName.toLowerCase();

  if (nameMap[nameLower]) return nameMap[nameLower];

  for (const [key, localName] of Object.entries(nameMap)) {
    if (nameLower.startsWith(key) || nameLower.includes(key)) {
      return localName;
    }
  }
  return null;
}

type RecipeDetailScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'RecipeDetail'>;
  route: RouteProp<RootStackParamList, 'RecipeDetail'>;
};

export default function RecipeDetailScreen({ navigation, route }: RecipeDetailScreenProps) {
  const { meal, vegetables } = route.params;
  const { colors } = useTheme();
  const [recipe, setRecipe] = useState<Recipe | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFav, setIsFav] = useState(false);
  const [adjustedServings, setAdjustedServings] = useState(2);
  const [rating, setRating] = useState(0);
  const [cookingMode, setCookingMode] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [translatedDishName, setTranslatedDishName] = useState<string | null>(null);
  const [translatedIngredients, setTranslatedIngredients] = useState<Record<string, string>>({});
  const [missingPantryItems, setMissingPantryItems] = useState<{ name: string; quantity: string }[]>([]);
  const [selectedHaveItems, setSelectedHaveItems] = useState<Set<string>>(new Set());
  const [addedToPantry, setAddedToPantry] = useState(false);
  const [addedToList, setAddedToList] = useState(false);
  const [hasMarkedCooked, setHasMarkedCooked] = useState(false);
  const [translatedSteps, setTranslatedSteps] = useState<string[]>([]);
  const [stepsTranslating, setStepsTranslating] = useState(false);
  const [showEnglishSteps, setShowEnglishSteps] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const missingY = useRef(0);
  const { markAsCooked, cookingLog } = useGamification();
  const lang = getLanguage();

  useEffect(() => {
    fetchRecipe();
    checkFavorite();
    loadRating();
  }, []);

  // Translate dish name and unknown ingredient names for non-English users
  useEffect(() => {
    if (lang === 'en' || !recipe) return;

    // Translate dish name (for MealDB recipes which have English names)
    if (meal.source === 'mealdb') {
      translateText(recipe.dishName, lang).then((translated) => {
        if (translated !== recipe.dishName) setTranslatedDishName(translated);
      });
    }

    // Translate ingredient names not found in the local dictionary
    const unknownIngredients = recipe.ingredients
      .filter((ing) => !getLocalName(ing.name))
      .map((ing) => ing.name);

    if (unknownIngredients.length > 0) {
      translateBatch(unknownIngredients, lang).then((translated) => {
        const map: Record<string, string> = {};
        unknownIngredients.forEach((name, i) => {
          if (translated[i] && translated[i].toLowerCase() !== name.toLowerCase()) {
            map[name] = translated[i];
          }
        });
        setTranslatedIngredients(map);
      });
    }
  }, [recipe, lang]);

  // Detect missing pantry items
  useEffect(() => {
    if (!recipe) return;
    checkMissingItems();
  }, [recipe, adjustedServings]);

  // Check if already cooked today
  useEffect(() => {
    if (!recipe) return;
    const today = new Date().toISOString().split('T')[0];
    const alreadyCooked = cookingLog.some(
      (e) => e.dishName === recipe.dishName && e.dateKey === today
    );
    setHasMarkedCooked(alreadyCooked);
  }, [cookingLog, recipe]);

  const handleMarkAsCooked = async () => {
    if (!recipe || hasMarkedCooked) return;
    const ingredientNames = recipe.ingredients.map((i) => i.name);
    const cuisine = meal.source === 'mealdb' ? 'International' : 'Indian';
    await markAsCooked(recipe.dishName, cuisine, ingredientNames);
    setHasMarkedCooked(true);
  };

  const checkMissingItems = async () => {
    if (!recipe) return;
    const storedPantry = await getPantryItems();
    // null means user never configured pantry — treat as "has all defaults"
    const userPantry = storedPantry ?? [...PANTRY_STAPLES];
    const pantryLower = userPantry.map((p) => p.toLowerCase());

    const scaled = recipe.ingredients.map((ing) => ({
      ...ing,
      quantity: scaleQuantity(ing.quantity, recipe.servings, adjustedServings),
    }));

    const missing = scaled
      .filter((ing) => !ing.fromFridge)
      .filter((ing) => {
        const nameLower = ing.name.toLowerCase();
        return !pantryLower.some((p) => nameLower.includes(p) || p.includes(nameLower));
      });

    setMissingPantryItems(missing.map((m) => ({ name: m.name, quantity: m.quantity })));
    setSelectedHaveItems(new Set());
    setAddedToPantry(false);
    setAddedToList(false);
  };

  const toggleMissingItem = (itemName: string) => {
    setSelectedHaveItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemName)) next.delete(itemName);
      else next.add(itemName);
      return next;
    });
  };

  const handleAddToPantry = async () => {
    if (selectedHaveItems.size === 0) return;
    const storedPantry = await getPantryItems();
    const pantryList = storedPantry ?? [...PANTRY_STAPLES];
    const pantryLower = pantryList.map((p) => p.toLowerCase());

    const toAdd: string[] = [];
    for (const name of selectedHaveItems) {
      if (!pantryLower.some((p) => name.toLowerCase().includes(p) || p.includes(name.toLowerCase()))) {
        toAdd.push(name);
      }
    }

    if (toAdd.length > 0) {
      await savePantryItems([...pantryList, ...toAdd]);
    }
    setAddedToPantry(true);
  };

  const handleAddToShoppingList = async () => {
    // Only add items NOT checked (items user doesn't have)
    const itemsToAdd = missingPantryItems.filter((item) => !selectedHaveItems.has(item.name));
    if (itemsToAdd.length === 0) return;

    const existing = await getMyShoppingList();
    const existingLower = existing.map((i) => i.name.toLowerCase());

    const newItems: MyShoppingItem[] = [];
    for (const item of itemsToAdd) {
      const nameWithQty = item.quantity ? `${item.name} — ${item.quantity}` : item.name;
      if (!existingLower.includes(nameWithQty.toLowerCase()) && !existingLower.includes(item.name.toLowerCase())) {
        newItems.push({
          id: Date.now().toString() + Math.random().toString(36).substr(2, 4),
          name: nameWithQty,
          checked: false,
          createdAt: new Date().toISOString(),
        });
      }
    }

    if (newItems.length > 0) {
      await saveMyShoppingList([...newItems, ...existing]);
    }
    setAddedToList(true);
  };

  const fetchRecipe = async () => {
    setLoading(true);
    setError(null);
    try {
      // Try local recipe first
      let data = getLocalRecipe(meal.dishName, vegetables);

      // If not found locally and this is a MealDB recipe, fetch from API
      if (!data && meal.source === 'mealdb' && meal.mealdbId) {
        data = await getMealDBRecipe(meal.mealdbId, vegetables);
      }

      if (!data) throw new Error('Recipe not found');
      setRecipe(data);
      setAdjustedServings(data.servings);
    } catch (err: any) {
      setError(err.message || 'Failed to load recipe');
    } finally {
      setLoading(false);
    }
  };

  const checkFavorite = async () => {
    const fav = await isFavorite(meal.dishName);
    setIsFav(fav);
  };

  const loadRating = async () => {
    const r = await getRating(meal.dishName);
    if (r !== null) setRating(r);
  };

  const handleRate = async (r: number) => {
    setRating(r);
    await saveRating(meal.dishName, r);
  };

  const toggleFavorite = async () => {
    if (!recipe) return;
    if (isFav) {
      await removeFavoriteRecipe(recipe.dishName);
      setIsFav(false);
    } else {
      // Attach source metadata so favorites can re-fetch MealDB recipes
      await addFavoriteRecipe({
        ...recipe,
        source: meal.source,
        mealdbId: meal.mealdbId,
        thumbnailUrl: meal.thumbnailUrl,
      });
      setIsFav(true);
    }
  };

  const scaledIngredients = useMemo(() => {
    if (!recipe) return [];
    return recipe.ingredients.map(ing => ({
      ...ing,
      quantity: scaleQuantity(ing.quantity, recipe.servings, adjustedServings),
    }));
  }, [recipe, adjustedServings]);

  const scaledNutrition = useMemo(() => {
    if (!recipe) return null;
    const ratio = adjustedServings / recipe.servings;
    return {
      calories: Math.round(recipe.nutrition.calories * ratio),
      protein: Math.round(recipe.nutrition.protein * ratio),
      carbs: Math.round(recipe.nutrition.carbs * ratio),
      fat: Math.round(recipe.nutrition.fat * ratio),
      fiber: Math.round(recipe.nutrition.fiber * ratio),
    };
  }, [recipe, adjustedServings]);

  const handleShare = async () => {
    if (!recipe) return;
    try {
      let text = `${recipe.dishName}\n${recipe.description}\n\n`;
      text += `Serves: ${adjustedServings} | Prep: ${recipe.prepTime} | Cook: ${recipe.cookTime}\n\n`;
      text += `Ingredients:\n`;
      scaledIngredients.forEach(ing => {
        text += `- ${ing.name}: ${ing.quantity}\n`;
      });
      const steps = lang === 'hi' && recipe.stepsHi ? recipe.stepsHi
        : lang === 'te' && recipe.stepsTe ? recipe.stepsTe : recipe.steps;
      text += `\nSteps:\n`;
      steps.forEach((step, i) => {
        text += `${i + 1}. ${step}\n`;
      });
      text += `\n${t('share.sharedFrom')}`;
      await Share.share({ message: text });
    } catch {
      Alert.alert(t('common.error'), t('share.error'));
    }
  };

  if (loading) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={styles.loadingEmoji}>🍳</Text>
        <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: SPACING.lg }} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>{t('recipe.loading')}</Text>
        <Text style={[styles.loadingDish, { color: colors.text }]}>{meal.dishName}</Text>
      </View>
    );
  }

  if (error || !recipe) {
    return (
      <View style={[styles.centerContainer, { backgroundColor: colors.background }]}>
        <Text style={styles.errorIcon}>⚠️</Text>
        <Text style={[styles.errorText, { color: colors.error }]}>{error || t('recipe.notFound')}</Text>
        <TouchableOpacity style={[styles.retryButton, { backgroundColor: colors.primary }]} onPress={fetchRecipe}>
          <Text style={styles.retryText}>{t('recipe.retry')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const fridgeIngredients = scaledIngredients.filter((i) => i.fromFridge);
  const pantryIngredients = scaledIngredients.filter((i) => !i.fromFridge);

  const getDifficultyColor = (level: string) => {
    if (level === 'Easy') return colors.success;
    if (level === 'Medium') return colors.accent;
    return colors.error;
  };

  const hasNativeTranslation = (lang === 'hi' && recipe.stepsHi) || (lang === 'te' && recipe.stepsTe);
  const activeSteps = showEnglishSteps ? recipe.steps
    : lang === 'hi' && recipe.stepsHi ? recipe.stepsHi
    : lang === 'te' && recipe.stepsTe ? recipe.stepsTe
    : translatedSteps.length > 0 ? translatedSteps : recipe.steps;
  // Show translate button for non-English recipes without native translation
  const showTranslateBtn = lang !== 'en' && !hasNativeTranslation && translatedSteps.length === 0;
  // Show language toggle for natively translated recipes or after API translation
  const showLangToggle = lang !== 'en' && (hasNativeTranslation || translatedSteps.length > 0);

  const handleTranslateSteps = async () => {
    setStepsTranslating(true);
    try {
      const translated = await translateBatch(recipe.steps, lang);
      if (translated.length === recipe.steps.length) {
        setTranslatedSteps(translated);
      }
    } catch {
      // silently fail — keep English steps
    } finally {
      setStepsTranslating(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView ref={scrollRef} style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
        {/* Thumbnail for MealDB recipes */}
        {meal.thumbnailUrl && (
          <Image
            source={{ uri: meal.thumbnailUrl }}
            style={styles.thumbnailImage}
            resizeMode="cover"
          />
        )}

        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.primary }]}>
          <View style={styles.headerTop}>
            <View style={{ flex: 1, marginRight: SPACING.md }}>
              <Text style={styles.dishName}>{recipe.dishName}</Text>
              {translatedDishName && (
                <Text style={styles.dishNameTranslated}>{translatedDishName}</Text>
              )}
              <View style={styles.difficultyBadge}>
                <View style={[styles.difficultyDot, { backgroundColor: getDifficultyColor(recipe.difficulty) }]} />
                <Text style={styles.difficultyText}>{recipe.difficulty}</Text>
              </View>
              {meal.source === 'mealdb' && (
                <View style={styles.sourceBadge}>
                  <Text style={styles.sourceBadgeText}>TheMealDB</Text>
                </View>
              )}
            </View>
            <View style={styles.headerActions}>
              <TouchableOpacity onPress={handleShare} style={styles.actionButton}>
                <Text style={styles.actionIcon}>📤</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={toggleFavorite} style={styles.actionButton}>
                <Text style={styles.actionIcon}>{isFav ? '❤️' : '🤍'}</Text>
              </TouchableOpacity>
            </View>
          </View>
          <Text style={styles.description}>{recipe.description}</Text>

          {/* Meta Info */}
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>⏱</Text>
              <Text style={styles.metaLabel}>{t('recipe.prep')}</Text>
              <Text style={styles.metaValue}>{recipe.prepTime}</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>🔥</Text>
              <Text style={styles.metaLabel}>{t('recipe.cook')}</Text>
              <Text style={styles.metaValue}>{recipe.cookTime}</Text>
            </View>
            <View style={styles.metaDivider} />
            <View style={styles.metaItem}>
              <Text style={styles.metaIcon}>🍽</Text>
              <Text style={styles.metaLabel}>{t('recipe.servings')}</Text>
              <View style={styles.servingsAdjuster}>
                <TouchableOpacity
                  onPress={() => setAdjustedServings(Math.max(1, adjustedServings - 1))}
                  style={styles.servingsBtn}
                >
                  <Text style={styles.servingsBtnText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.metaValue}>{adjustedServings}</Text>
                <TouchableOpacity
                  onPress={() => setAdjustedServings(adjustedServings + 1)}
                  style={styles.servingsBtn}
                >
                  <Text style={styles.servingsBtnText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>

        {/* Rating */}
        <View style={[styles.ratingSection, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <Text style={[styles.ratingLabel, { color: colors.textSecondary }]}>{t('recipe.rateThis')}</Text>
          <StarRating rating={rating} onRate={handleRate} size={28} color={colors.accent} />
        </View>

        {/* Nutrition */}
        <View style={styles.sectionContainer}>
          {meal.source === 'mealdb' && (
            <Text style={[styles.estimatedLabel, { color: colors.textSecondary }]}>Nutrition (Estimated)</Text>
          )}
          {scaledNutrition && <NutritionBadge nutrition={scaledNutrition} />}
        </View>

        {/* Ingredients */}
        <View style={styles.sectionContainer}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('recipe.ingredients')}</Text>

          {fridgeIngredients.length > 0 && (
            <View style={styles.ingredientGroup}>
              <View style={styles.ingredientGroupHeader}>
                <View style={[styles.dot, { backgroundColor: colors.primary }]} />
                <Text style={[styles.ingredientGroupLabel, { color: colors.textSecondary }]}>{t('recipe.fromFridge')}</Text>
              </View>
              {fridgeIngredients.map((ing, index) => {
                const localName = getLocalName(ing.name) || translatedIngredients[ing.name];
                return (
                  <View key={index} style={[styles.ingredientRow, { backgroundColor: colors.surface }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.ingredientName, { color: colors.text }]}>{ing.name}</Text>
                      {localName && <Text style={[styles.ingredientHindi, { color: colors.textSecondary }]}>{localName}</Text>}
                    </View>
                    <Text style={[styles.ingredientQty, { color: colors.textSecondary }]}>{ing.quantity}</Text>
                  </View>
                );
              })}
            </View>
          )}

          {pantryIngredients.length > 0 && (
            <View style={styles.ingredientGroup}>
              <View style={styles.ingredientGroupHeader}>
                <View style={[styles.dot, { backgroundColor: colors.accent }]} />
                <Text style={[styles.ingredientGroupLabel, { color: colors.textSecondary }]}>{t('recipe.fromPantry')}</Text>
              </View>
              {pantryIngredients.map((ing, index) => {
                const localName = getLocalName(ing.name) || translatedIngredients[ing.name];
                return (
                  <View key={index} style={[styles.ingredientRow, { backgroundColor: colors.surface }]}>
                    <View style={{ flex: 1 }}>
                      <Text style={[styles.ingredientName, { color: colors.text }]}>{ing.name}</Text>
                      {localName && <Text style={[styles.ingredientHindi, { color: colors.textSecondary }]}>{localName}</Text>}
                    </View>
                    <Text style={[styles.ingredientQty, { color: colors.textSecondary }]}>{ing.quantity}</Text>
                  </View>
                );
              })}
            </View>
          )}
        </View>

        {/* Missing Items */}
        {missingPantryItems.length > 0 && (
          <View style={styles.sectionContainer} onLayout={(e) => { missingY.current = e.nativeEvent.layout.y; }}>
            <View style={styles.missingHeader}>
              <Text style={styles.missingEmoji}>⚠️</Text>
              <Text style={[styles.sectionTitle, { color: colors.error, marginBottom: 0 }]}>{t('recipe.missingItems')}</Text>
            </View>
            <Text style={[styles.missingSubtext, { color: colors.textSecondary }]}>{t('recipe.missingFromPantry')}</Text>

            {missingPantryItems.map((item, index) => {
              const isChecked = selectedHaveItems.has(item.name);
              return (
                <TouchableOpacity
                  key={index}
                  style={[
                    styles.missingRow,
                    {
                      backgroundColor: isChecked ? colors.success + '10' : colors.error + '10',
                      borderColor: isChecked ? colors.success + '30' : colors.error + '30',
                    },
                  ]}
                  onPress={() => toggleMissingItem(item.name)}
                  activeOpacity={0.7}
                >
                  <View style={[
                    styles.missingCheckbox,
                    { borderColor: isChecked ? colors.success : colors.border },
                    isChecked && { backgroundColor: colors.success },
                  ]}>
                    {isChecked && <Text style={styles.missingCheckmark}>✓</Text>}
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.ingredientName, { color: colors.text }]}>{item.name}</Text>
                  </View>
                  {item.quantity ? (
                    <Text style={[styles.ingredientQty, { color: colors.textSecondary }]}>{item.quantity}</Text>
                  ) : null}
                </TouchableOpacity>
              );
            })}

            <View style={styles.missingButtonRow}>
              {selectedHaveItems.size > 0 && (
                <TouchableOpacity
                  style={[
                    styles.addToListBtn,
                    { backgroundColor: addedToPantry ? colors.success : colors.accent, flex: 1 },
                  ]}
                  onPress={handleAddToPantry}
                  disabled={addedToPantry}
                  activeOpacity={0.8}
                >
                  <Text style={styles.addToListBtnText}>
                    {addedToPantry ? '✓ Pantry' : `🥫 +${selectedHaveItems.size} Pantry`}
                  </Text>
                </TouchableOpacity>
              )}
              {missingPantryItems.length - selectedHaveItems.size > 0 && (
                <TouchableOpacity
                  style={[
                    styles.addToListBtn,
                    { backgroundColor: addedToList ? colors.success : colors.primary, flex: 1 },
                  ]}
                  onPress={handleAddToShoppingList}
                  disabled={addedToList}
                  activeOpacity={0.8}
                >
                  <Text style={styles.addToListBtnText}>
                    {addedToList ? '✓ List' : `🛒 +${missingPantryItems.length - selectedHaveItems.size} List`}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Steps */}
        <View style={styles.sectionContainer}>
          <View style={styles.stepsHeaderRow}>
            <Text style={[styles.sectionTitle, { color: colors.text, marginBottom: 0, flex: 1 }]} numberOfLines={1}>{t('recipe.steps')}</Text>
            {showTranslateBtn && (
              <TouchableOpacity
                style={[styles.translateBtn, { backgroundColor: colors.accent }]}
                onPress={handleTranslateSteps}
                disabled={stepsTranslating}
                activeOpacity={0.7}
              >
                {stepsTranslating ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.translateBtnText}>
                    {lang === 'hi' ? 'हिंदी में पढ़ें' : 'తెలుగులో చదవండి'}
                  </Text>
                )}
              </TouchableOpacity>
            )}
            {showLangToggle && (
              <TouchableOpacity
                style={[styles.translateBtn, showEnglishSteps
                  ? { backgroundColor: colors.accent }
                  : { backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1 }
                ]}
                onPress={() => setShowEnglishSteps(!showEnglishSteps)}
                activeOpacity={0.7}
              >
                <Text style={[styles.translateBtnText, showEnglishSteps ? {} : { color: colors.text }]}>
                  {showEnglishSteps
                    ? (lang === 'hi' ? 'हिंदी' : 'తెలుగు')
                    : 'English'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
          {activeSteps.map((step, index) => (
            <View key={index} style={styles.stepRow}>
              <View style={[styles.stepNumber, { backgroundColor: colors.primary }]}>
                <Text style={styles.stepNumberText}>{index + 1}</Text>
              </View>
              <Text style={[styles.stepText, { color: colors.text }]}>{step}</Text>
            </View>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerEmoji}>👩‍🍳</Text>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>{t('recipe.footer')}</Text>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* Bottom Action Bar */}
      {!cookingMode && (
        <RecipeActionBar
          cookingMode={cookingMode}
          hasMarkedCooked={hasMarkedCooked}
          missingItemCount={missingPantryItems.length}
          colors={colors}
          onStartCooking={() => { setCurrentStep(0); setCookingMode(true); }}
          onMarkAsCooked={handleMarkAsCooked}
          onScrollToMissing={() => scrollRef.current?.scrollTo({ y: missingY.current, animated: true })}
        />
      )}

      {/* Step-by-Step Cooking Mode Overlay */}
      {cookingMode && (
        <View style={[styles.cookingOverlay, { backgroundColor: colors.background }]}>
          {/* Cooking mode header with dish name */}
          <View style={styles.cookingHeader}>
            <View style={{ flex: 1, marginRight: SPACING.md }}>
              <Text style={[styles.cookingDishName, { color: colors.text }]} numberOfLines={1}>
                {recipe.dishName}
              </Text>
              <Text style={[styles.cookingStepLabel, { color: colors.textSecondary }]}>
                {t('cooking.stepOf', { current: currentStep + 1, total: activeSteps.length })}
              </Text>
            </View>
            <TouchableOpacity onPress={() => setCookingMode(false)} style={[styles.cookingCloseBtn, { backgroundColor: colors.surface }]}>
              <Text style={[styles.cookingCloseText, { color: colors.textSecondary }]}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Step dots */}
          <View style={styles.cookingDots}>
            {activeSteps.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.cookingDot,
                  {
                    backgroundColor: i < currentStep ? colors.primary : i === currentStep ? colors.primary : colors.border,
                    opacity: i <= currentStep ? 1 : 0.4,
                    flex: 1,
                  },
                ]}
              />
            ))}
          </View>

          {/* Centered step content */}
          <ScrollView
            style={styles.cookingContent}
            contentContainerStyle={styles.cookingContentInner}
          >
            <View style={[styles.cookingStepBadge, { backgroundColor: colors.primary }]}>
              <Text style={styles.cookingStepBadgeText}>{currentStep + 1}</Text>
            </View>
            <Text style={[styles.cookingStepText, { color: colors.text }]}>
              {activeSteps[currentStep]}
            </Text>

            {/* Ingredients needed for this step */}
            {(() => {
              const stepText = activeSteps[currentStep].toLowerCase();
              const mentioned = scaledIngredients.filter(
                (ing) => stepText.includes(ing.name.toLowerCase())
              );
              if (mentioned.length === 0) return null;
              return (
                <View style={[styles.cookingIngHint, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                  <Text style={[styles.cookingIngHintTitle, { color: colors.textSecondary }]}>
                    📦 {t('recipe.ingredients')}
                  </Text>
                  {mentioned.map((ing, idx) => (
                    <Text key={idx} style={[styles.cookingIngHintItem, { color: colors.text }]}>
                      {ing.name} — {ing.quantity}
                    </Text>
                  ))}
                </View>
              );
            })()}
          </ScrollView>

          {/* Navigation buttons */}
          <View style={styles.cookingNav}>
            <TouchableOpacity
              style={[styles.cookingNavBtn, { backgroundColor: colors.surface, borderColor: colors.border }]}
              onPress={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
              activeOpacity={0.7}
            >
              <Text style={[styles.cookingNavText, { color: currentStep === 0 ? colors.border : colors.text }]}>
                ← {t('cooking.previous')}
              </Text>
            </TouchableOpacity>

            {currentStep < activeSteps.length - 1 ? (
              <TouchableOpacity
                style={[styles.cookingNavBtn, { backgroundColor: colors.primary }]}
                onPress={() => setCurrentStep(currentStep + 1)}
                activeOpacity={0.7}
              >
                <Text style={[styles.cookingNavText, { color: '#FFFFFF' }]}>
                  {t('cooking.next')} →
                </Text>
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[styles.cookingNavBtn, { backgroundColor: colors.success }]}
                onPress={() => { setCookingMode(false); handleMarkAsCooked(); }}
                activeOpacity={0.7}
              >
                <Text style={[styles.cookingNavText, { color: '#FFFFFF' }]}>
                  ✓ {t('cooking.done')}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  thumbnailImage: {
    width: '100%',
    height: 200,
  },
  sourceBadge: {
    backgroundColor: 'rgba(255,255,255,0.25)',
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    marginLeft: SPACING.sm,
  },
  sourceBadgeText: {
    fontSize: 10,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  estimatedLabel: {
    fontSize: FONTS.sizes.xs,
    fontStyle: 'italic',
    marginBottom: SPACING.xs,
  },
  centerContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.xxxl,
  },
  header: {
    padding: SPACING.xl,
    paddingTop: SPACING.lg,
    borderBottomLeftRadius: BORDER_RADIUS.xl,
    borderBottomRightRadius: BORDER_RADIUS.xl,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerActions: {
    flexDirection: 'row',
    gap: SPACING.sm,
  },
  actionButton: {
    padding: SPACING.sm,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: BORDER_RADIUS.full,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIcon: {
    fontSize: 20,
  },
  dishName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dishNameTranslated: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 2,
  },
  difficultyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: SPACING.sm,
  },
  difficultyDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: SPACING.xs,
  },
  difficultyText: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
  },
  description: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.85)',
    lineHeight: 22,
    marginTop: SPACING.sm,
    marginBottom: SPACING.lg,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: BORDER_RADIUS.md,
    padding: SPACING.md,
  },
  metaItem: {
    flex: 1,
    alignItems: 'center',
  },
  metaIcon: {
    fontSize: 18,
    marginBottom: SPACING.xs,
  },
  metaLabel: {
    fontSize: FONTS.sizes.xs,
    color: 'rgba(255,255,255,0.7)',
  },
  metaValue: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '700',
    color: '#FFFFFF',
    marginTop: 2,
  },
  metaDivider: {
    width: 1,
    height: 36,
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  servingsAdjuster: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginTop: 2,
  },
  servingsBtn: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,255,255,0.3)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  servingsBtnText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  ratingSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    borderBottomWidth: 1,
    gap: SPACING.md,
  },
  ratingLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
  },
  sectionContainer: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    marginBottom: SPACING.lg,
  },
  stepCount: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    marginBottom: SPACING.lg,
  },
  ingredientGroup: {
    marginBottom: SPACING.lg,
  },
  ingredientGroupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginRight: SPACING.sm,
  },
  ingredientGroupLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  ingredientRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.xs,
  },
  ingredientName: {
    fontSize: FONTS.sizes.md,
  },
  ingredientHindi: {
    fontSize: 11,
    marginTop: 1,
  },
  ingredientQty: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
  },
  stepRow: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  stepNumber: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
    marginTop: 2,
  },
  stepNumberText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: FONTS.sizes.sm,
  },
  stepText: {
    flex: 1,
    fontSize: FONTS.sizes.md,
    lineHeight: 24,
  },
  loadingText: {
    fontSize: FONTS.sizes.md,
    marginTop: SPACING.xl,
  },
  loadingDish: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    marginTop: SPACING.sm,
  },
  loadingEmoji: {
    fontSize: 64,
  },
  errorIcon: {
    fontSize: 48,
    marginBottom: SPACING.lg,
  },
  errorText: {
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    marginBottom: SPACING.xl,
  },
  retryButton: {
    paddingHorizontal: SPACING.xxl,
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.md,
  },
  retryText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: SPACING.xxxl,
    marginTop: SPACING.xl,
  },
  footerEmoji: {
    fontSize: 36,
    marginBottom: SPACING.sm,
  },
  footerText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '500',
  },
  startCookingBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    marginLeft: 'auto',
  },
  startCookingIcon: {
    fontSize: 18,
    marginRight: SPACING.xs,
  },
  startCookingText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  cookingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 100,
  },
  cookingHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxl,
    paddingBottom: SPACING.sm,
  },
  cookingDishName: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  cookingStepLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    marginTop: 2,
  },
  cookingCloseBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cookingCloseText: {
    fontSize: 20,
    fontWeight: '700',
  },
  cookingDots: {
    flexDirection: 'row',
    gap: 4,
    paddingHorizontal: SPACING.xl,
    marginBottom: SPACING.md,
  },
  cookingDot: {
    height: 5,
    borderRadius: 3,
  },
  cookingContent: {
    flex: 1,
  },
  cookingContentInner: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.xxl,
    alignItems: 'center',
  },
  cookingStepBadge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SPACING.xl,
  },
  cookingStepBadgeText: {
    fontSize: 30,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  cookingStepText: {
    fontSize: 22,
    lineHeight: 34,
    textAlign: 'center',
    fontWeight: '500',
  },
  cookingIngHint: {
    marginTop: SPACING.xxl,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1,
    width: '100%',
  },
  cookingIngHintTitle: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    marginBottom: SPACING.sm,
  },
  cookingIngHintItem: {
    fontSize: FONTS.sizes.md,
    lineHeight: 24,
  },
  cookingNav: {
    flexDirection: 'row',
    gap: SPACING.md,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.xl,
    paddingBottom: SPACING.xxl,
  },
  cookingNavBtn: {
    flex: 1,
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  cookingNavText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  missingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xs,
  },
  missingEmoji: {
    fontSize: 18,
  },
  missingSubtext: {
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.md,
  },
  missingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: SPACING.sm,
    paddingHorizontal: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.xs,
    borderWidth: 1,
  },
  missingCheckbox: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.sm,
  },
  missingCheckmark: {
    fontWeight: '700',
    fontSize: 13,
    color: '#FFFFFF',
  },
  missingButtonRow: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginTop: SPACING.md,
  },
  addToListBtn: {
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
  },
  addToListBtnText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  stepsHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  translateBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: BORDER_RADIUS.sm,
    minWidth: 60,
    alignItems: 'center',
  },
  translateBtnText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
