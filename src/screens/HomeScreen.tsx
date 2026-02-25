import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView,
  StyleSheet, Alert, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { VEGGIE_LIST } from '../utils/veggieList';
import { RootStackParamList, AlmostMatchingMeal } from '../utils/types';
import { getFridgeItems, saveFridgeItems, getUserName, clearFridgeItems, isOnboardingComplete, markOnboardingComplete, getCuisinePreferences } from '../services/storage';
import VeggieChip from '../components/VeggieChip';
import AppLogo from '../components/AppLogo';
import OnboardingOverlay from '../components/OnboardingOverlay';
import SuggestionCarousel from '../components/SuggestionCarousel';
import StreakBadge from '../components/StreakBadge';
import { generateHybridQuickMeal, generateQuickMeal, getCurrentMealType, findAlmostMatching, getVeggieSuggestions } from '../services/mealEngine';
import { useGamification } from '../contexts/GamificationContext';
import { getTodayChallenge, isChallengeCompleted } from '../services/challengeEngine';
import { t } from '../utils/language';

type HomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'MainTabs'>;
};

export default function HomeScreen({ navigation }: HomeScreenProps) {
  const { colors, dietMode, setDietModeValue } = useTheme();
  const [fridgeItems, setFridgeItems] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [planDays, setPlanDays] = useState(1);
  const [showVeggieList, setShowVeggieList] = useState(false);
  const [userName, setUserName] = useState('');
  const [fridgeExpanded, setFridgeExpanded] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [cookNowLoading, setCookNowLoading] = useState(false);
  const [cookTimeFilter, setCookTimeFilter] = useState<'all' | 'quick' | 'medium' | 'long'>('all');
  const [almostMatchResults, setAlmostMatchResults] = useState<AlmostMatchingMeal[]>([]);
  const [veggieSuggestions, setVeggieSuggestions] = useState<{ veggieName: string; newRecipeCount: number; sampleRecipes: string[] }[]>([]);
  const scrollViewRef = useRef<ScrollView>(null);
  const searchSectionY = useRef(0);

  const { currentStreak, cookedToday, cookingLog } = useGamification();
  const todayChallenge = getTodayChallenge();
  const challengeCompleted = isChallengeCompleted(todayChallenge, cookingLog);

  const isNonVeg = dietMode === 'nonveg';

  const getCookTimeRange = () => {
    if (cookTimeFilter === 'quick') return { max: 20 };
    if (cookTimeFilter === 'medium') return { min: 21, max: 40 };
    if (cookTimeFilter === 'long') return { min: 41 };
    return undefined;
  };

  useEffect(() => {
    if (fridgeItems.length > 0) {
      const suggestions = getVeggieSuggestions(fridgeItems, dietMode, 3);
      setVeggieSuggestions(suggestions);
    } else {
      setVeggieSuggestions([]);
    }
    setAlmostMatchResults([]);
  }, [fridgeItems, dietMode]);

  useFocusEffect(
    useCallback(() => {
      loadFridgeItems();
      loadUserName();
      checkOnboarding();
    }, [])
  );

  const loadFridgeItems = async () => {
    const items = await getFridgeItems();
    setFridgeItems(items);
  };

  const loadUserName = async () => {
    const name = await getUserName();
    if (name) setUserName(name);
  };

  const checkOnboarding = async () => {
    const complete = await isOnboardingComplete();
    if (!complete) setShowOnboarding(true);
  };

  const handleOnboardingComplete = async () => {
    await markOnboardingComplete();
    setShowOnboarding(false);
  };

  const toggleDietMode = () => {
    setDietModeValue(isNonVeg ? 'veg' : 'nonveg');
  };

  const handleClearFridge = () => {
    Alert.alert(
      t('home.clearFridgeTitle'),
      t('home.clearFridgeMsg', { count: fridgeItems.length }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('home.clearAll'),
          style: 'destructive',
          onPress: async () => {
            await clearFridgeItems();
            setFridgeItems([]);
          },
        },
      ]
    );
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return t('home.goodMorning');
    if (hour < 17) return t('home.goodAfternoon');
    return t('home.goodEvening');
  };

  const toggleVeggie = async (name: string) => {
    let updated: string[];
    if (fridgeItems.includes(name)) {
      updated = fridgeItems.filter((item) => item !== name);
    } else {
      updated = [...fridgeItems, name];
    }
    setFridgeItems(updated);
    await saveFridgeItems(updated);
  };

  const removeFromFridge = async (name: string) => {
    const updated = fridgeItems.filter((item) => item !== name);
    setFridgeItems(updated);
    await saveFridgeItems(updated);
  };

  const addCustomVeggie = async () => {
    const trimmed = searchQuery.trim();
    if (trimmed && !fridgeItems.includes(trimmed)) {
      const updated = [...fridgeItems, trimmed];
      setFridgeItems(updated);
      await saveFridgeItems(updated);
      setSearchQuery('');
    }
  };

  const handleGeneratePlan = () => {
    if (fridgeItems.length === 0) {
      Alert.alert(t('home.noItems'), t('home.noItemsMealMsg'));
      return;
    }
    navigation.navigate('MealPlan', { vegetables: fridgeItems, days: planDays, dietMode, cookTimeRange: getCookTimeRange() });
  };

  const handleCookNow = async () => {
    if (fridgeItems.length === 0) {
      Alert.alert(t('home.noItems'), t('home.noItemsCookMsg'));
      return;
    }

    setCookNowLoading(true);
    setAlmostMatchResults([]);
    try {
      const cuisinePrefs = await getCuisinePreferences();
      const range = getCookTimeRange();

      // Phase 1: Try local Indian recipes only (no API call)
      const localMeal = generateQuickMeal(fridgeItems, dietMode, cuisinePrefs, range);
      if (localMeal) {
        navigation.navigate('RecipeDetail', { meal: localMeal, vegetables: fridgeItems });
        return;
      }

      // Phase 2: No local Indian recipe — ask user consent for international
      const mealType = getCurrentMealType();
      const almost = findAlmostMatching(fridgeItems, mealType, dietMode, 3, range);

      Alert.alert(
        t('home.noIndianRecipeTitle'),
        t('home.noIndianRecipeMsg'),
        [
          {
            text: t('common.no'),
            style: 'cancel',
            onPress: () => {
              if (almost.length > 0) {
                setAlmostMatchResults(almost);
              } else {
                Alert.alert(t('home.noRecipeFound'), t('home.noRecipeFoundMsg'));
              }
            },
          },
          {
            text: t('common.yes'),
            onPress: async () => {
              setCookNowLoading(true);
              try {
                const hybridMeal = await generateHybridQuickMeal(fridgeItems, dietMode, cuisinePrefs, range);
                if (hybridMeal) {
                  navigation.navigate('RecipeDetail', { meal: hybridMeal, vegetables: fridgeItems });
                } else if (almost.length > 0) {
                  setAlmostMatchResults(almost);
                } else {
                  Alert.alert(t('home.noRecipeFound'), t('home.noRecipeFoundMsg'));
                }
              } catch {
                Alert.alert(t('home.noRecipeFound'), t('home.noRecipeFoundMsg'));
              } finally {
                setCookNowLoading(false);
              }
            },
          },
        ]
      );
    } catch {
      Alert.alert(t('home.noRecipeFound'), t('home.noRecipeFoundMsg'));
    } finally {
      setCookNowLoading(false);
    }
  };

  const mealTypeLabel = getCurrentMealType();

  const filteredVeggies = VEGGIE_LIST
    .filter((v) => isNonVeg ? true : v.category !== 'protein')
    .filter((v) =>
      v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (v.hindiName && v.hindiName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (v.teluguName && v.teluguName.toLowerCase().includes(searchQuery.toLowerCase()))
    );

  const groupedVeggies = filteredVeggies.reduce((acc, veggie) => {
    if (!acc[veggie.category]) acc[veggie.category] = [];
    acc[veggie.category].push(veggie);
    return acc;
  }, {} as Record<string, typeof VEGGIE_LIST>);

  return (
    <KeyboardAvoidingView style={[styles.container, { backgroundColor: colors.background }]} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView ref={scrollViewRef} style={styles.scrollView} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={[styles.header, { backgroundColor: colors.primary }]}>
          <View style={styles.headerTopRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.greeting}>{getGreeting()},</Text>
              <Text style={styles.appName}>{userName} 👋</Text>
            </View>
            <TouchableOpacity
              style={styles.settingsBtn}
              onPress={() => navigation.navigate('Settings')}
              activeOpacity={0.7}
            >
              <Text style={styles.settingsIcon}>⚙️</Text>
            </TouchableOpacity>
            <View style={styles.headerLogoBg}>
              <AppLogo size={56} />
            </View>
          </View>
          <Text style={styles.tagline}>{t('home.tagline')}</Text>

          {/* Streak Badge */}
          <StreakBadge
            currentStreak={currentStreak}
            cookedToday={cookedToday}
            onPress={() => navigation.navigate('Stats')}
          />

          {/* Diet Mode Slide Toggle */}
          <TouchableOpacity
            style={styles.toggleContainer}
            onPress={toggleDietMode}
            activeOpacity={0.8}
          >
            <View style={[
              styles.toggleTrack,
              { backgroundColor: isNonVeg ? '#FFCDD2' : '#C8E6C9' },
            ]}>
              <View style={[
                styles.toggleThumb,
                {
                  backgroundColor: isNonVeg ? '#D32F2F' : '#388E3C',
                  transform: [{ translateX: isNonVeg ? 32 : 0 }],
                },
              ]}>
                <Text style={styles.toggleThumbEmoji}>{isNonVeg ? '🍗' : '🥬'}</Text>
              </View>
              <Text style={[
                styles.toggleLabelLeft,
                { color: isNonVeg ? '#999' : '#2E7D32', fontWeight: isNonVeg ? '400' : '700' },
              ]}>{t('home.veg')}</Text>
              <Text style={[
                styles.toggleLabelRight,
                { color: isNonVeg ? '#B71C1C' : '#999', fontWeight: isNonVeg ? '700' : '400' },
              ]}>{t('home.nonVeg')}</Text>
            </View>
          </TouchableOpacity>

          {/* Cook Time Filter */}
          <View style={styles.cookTimeRow}>
            {(['all', 'quick', 'medium', 'long'] as const).map((key) => {
              const labels = { all: t('home.filterAll'), quick: t('home.filterQuick'), medium: t('home.filterMedium'), long: t('home.filterLong') };
              const active = cookTimeFilter === key;
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.cookTimeChip, active && styles.cookTimeChipActive]}
                  onPress={() => setCookTimeFilter(key)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.cookTimeChipText, active && styles.cookTimeChipTextActive]}>{labels[key]}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Suggestion Carousel */}
        <SuggestionCarousel dietMode={dietMode} />

        {/* Daily Challenge */}
        <TouchableOpacity
          style={[
            styles.challengeCard,
            {
              backgroundColor: challengeCompleted ? (colors.success + '15') : (colors.accent + '15'),
              borderColor: challengeCompleted ? colors.success : colors.accent,
            },
          ]}
          onPress={() => navigation.navigate('Stats')}
          activeOpacity={0.9}
        >
          <Text style={styles.challengeEmoji}>{todayChallenge.emoji}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.challengeLabel, { color: colors.textSecondary }]}>
              {t('challenge.daily')}
            </Text>
            <Text style={[styles.challengeTitle, { color: colors.text }]}>
              {t(todayChallenge.titleKey)}
            </Text>
            <Text style={[styles.challengeDesc, { color: colors.textSecondary }]} numberOfLines={1}>
              {t(todayChallenge.descKey)}
            </Text>
          </View>
          {challengeCompleted ? (
            <Text style={styles.challengeCheck}>✅</Text>
          ) : (
            <Text style={[styles.challengeGo, { color: colors.accent }]}>Go!</Text>
          )}
        </TouchableOpacity>

        {/* My Fridge Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('home.myFridge')}</Text>
            <View style={styles.fridgeHeaderRight}>
              <Text style={[styles.itemCount, { color: colors.textSecondary }]}>{fridgeItems.length} {t('home.items')}</Text>
              {fridgeItems.length > 0 && (
                <TouchableOpacity style={styles.clearFridgeBtn} onPress={handleClearFridge}>
                  <Text style={[styles.clearFridgeText, { color: colors.error }]}>{t('home.clearAll')}</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>

          {fridgeItems.length === 0 ? (
            <View style={[styles.emptyFridge, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={styles.emptyIcon}>{isNonVeg ? '🍗' : '🥬'}</Text>
              <Text style={[styles.emptyText, { color: colors.text }]}>{t('home.emptyFridge')}</Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>{t('home.emptyFridgeSubtext')}</Text>
            </View>
          ) : (
            <>
              <View style={styles.chipContainer}>
                {(fridgeExpanded ? fridgeItems : fridgeItems.slice(0, 6)).map((item) => {
                  const veggie = VEGGIE_LIST.find((v) => v.name === item);
                  return (
                    <VeggieChip
                      key={item}
                      name={item}
                      hindiName={veggie?.hindiName}
                      teluguName={veggie?.teluguName}
                      emoji={veggie?.emoji}
                      selected
                      showRemove
                      onRemove={() => removeFromFridge(item)}
                    />
                  );
                })}
              </View>
              {fridgeItems.length > 6 && (
                <TouchableOpacity
                  style={styles.viewMoreBtn}
                  onPress={() => setFridgeExpanded(!fridgeExpanded)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.viewMoreText, { color: colors.primary }]}>
                    {fridgeExpanded
                      ? t('home.viewLess')
                      : `${t('home.viewMore')} (+${fridgeItems.length - 6})`}
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}
        </View>

        {/* Smart Veggie Suggestions */}
        {veggieSuggestions.length > 0 && (
          <View style={[styles.suggestCard, { backgroundColor: colors.surface, borderColor: colors.accent }]}>
            <Text style={[styles.suggestTitle, { color: colors.text }]}>{t('home.veggieSuggestTitle')}</Text>
            {veggieSuggestions.map((s) => {
              const veggie = VEGGIE_LIST.find((v) => v.name === s.veggieName);
              return (
                <View key={s.veggieName} style={styles.suggestRow}>
                  <Text style={styles.suggestEmoji}>{veggie?.emoji || '🥬'}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.suggestName, { color: colors.text }]}>{s.veggieName}</Text>
                    <Text style={[styles.suggestSub, { color: colors.textSecondary }]}>
                      {t('home.unlocksRecipes', { count: s.newRecipeCount })}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={[styles.suggestAddBtn, { backgroundColor: colors.accent }]}
                    onPress={() => toggleVeggie(s.veggieName)}
                    activeOpacity={0.7}
                  >
                    <Text style={styles.suggestAddText}>+ Add</Text>
                  </TouchableOpacity>
                </View>
              );
            })}
          </View>
        )}

        {/* Add Vegetables / Ingredients Section */}
        <View style={styles.section} onLayout={(e) => { searchSectionY.current = e.nativeEvent.layout.y; }}>
          <TouchableOpacity
            style={styles.sectionHeader}
            onPress={() => setShowVeggieList(!showVeggieList)}
            activeOpacity={0.7}
          >
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{isNonVeg ? t('home.addIngredients') : t('home.addVeggies')}</Text>
            <Text style={[styles.expandIcon, { color: colors.textSecondary }]}>{showVeggieList ? '▲' : '▼'}</Text>
          </TouchableOpacity>

          {/* Search Bar */}
          <View style={[styles.searchContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Text style={styles.searchIcon}>🔍</Text>
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              placeholder={isNonVeg ? t('home.searchPlaceholderNonveg') : t('home.searchPlaceholderVeg')}
              placeholderTextColor={colors.textSecondary}
              value={searchQuery}
              onChangeText={(text) => {
                setSearchQuery(text);
                if (!showVeggieList) setShowVeggieList(true);
              }}
              onFocus={() => {
                if (!showVeggieList) setShowVeggieList(true);
                setTimeout(() => {
                  scrollViewRef.current?.scrollTo({ y: searchSectionY.current - 10, animated: true });
                }, 300);
              }}
              onSubmitEditing={addCustomVeggie}
              returnKeyType="done"
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={addCustomVeggie} style={[styles.addCustomBtn, { backgroundColor: colors.primary }]}>
                <Text style={styles.addCustomText}>{t('home.add')}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Vegetable List (Grouped by Category) */}
          {showVeggieList && (
            <View style={styles.veggieList}>
              {Object.entries(groupedVeggies).map(([category, veggies]) => (
                <View key={category} style={styles.categoryGroup}>
                  <Text style={[styles.categoryLabel, { color: colors.textSecondary }]}>
                    {t('category.' + category)}
                  </Text>
                  <View style={styles.chipContainer}>
                    {veggies.map((veggie) => (
                      <VeggieChip
                        key={veggie.id}
                        name={veggie.name}
                        hindiName={veggie.hindiName}
                        teluguName={veggie.teluguName}
                        emoji={veggie.emoji}
                        selected={fridgeItems.includes(veggie.name)}
                        onPress={() => toggleVeggie(veggie.name)}
                      />
                    ))}
                  </View>
                </View>
              ))}
            </View>
          )}
        </View>

        {/* Cook Now - Quick Meal */}
        <TouchableOpacity
          style={[
            styles.cookNowButton,
            { borderColor: colors.primary, backgroundColor: colors.surface },
            (fridgeItems.length === 0 || cookNowLoading) && styles.cookNowButtonDisabled,
          ]}
          onPress={handleCookNow}
          disabled={cookNowLoading}
          activeOpacity={0.8}
        >
          <View style={[styles.cookNowIconWrap, { backgroundColor: colors.primary }]}>
            {cookNowLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.cookNowIcon}>🍳</Text>
            )}
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.cookNowTitle, { color: colors.primary }]}>
              {cookNowLoading ? t('home.finding') : t('home.cookNow')}
            </Text>
            <Text style={[styles.cookNowSubtext, { color: colors.textSecondary }]}>
              {t('home.cookNowSubtext', { mealType: mealTypeLabel })}
            </Text>
          </View>
          {!cookNowLoading && <Text style={[styles.cookNowArrow, { color: colors.primary }]}>→</Text>}
        </TouchableOpacity>

        {/* Almost Matching Results */}
        {almostMatchResults.length > 0 && (
          <View style={[styles.almostSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.almostHeader}>
              <View>
                <Text style={[styles.almostTitle, { color: colors.text }]}>{t('home.almostMatch')}</Text>
                <Text style={[styles.almostSub, { color: colors.textSecondary }]}>{t('home.almostMatchSub')}</Text>
              </View>
              <TouchableOpacity onPress={() => setAlmostMatchResults([])} activeOpacity={0.7}>
                <Text style={{ fontSize: 18, color: colors.textSecondary }}>✕</Text>
              </TouchableOpacity>
            </View>
            {almostMatchResults.map((m) => (
              <TouchableOpacity
                key={m.id}
                style={[styles.almostCard, { backgroundColor: colors.background, borderColor: colors.border }]}
                onPress={() => navigation.navigate('RecipeDetail', { meal: m, vegetables: fridgeItems })}
                activeOpacity={0.8}
              >
                <View style={{ flex: 1 }}>
                  <Text style={[styles.almostDish, { color: colors.text }]}>{m.dishName}</Text>
                  <Text style={[styles.almostDesc, { color: colors.textSecondary }]} numberOfLines={1}>{m.description}</Text>
                  <Text style={[styles.almostMissing, { color: colors.error }]}>
                    {t('home.missing')}: {m.missingVeggies.join(', ')}
                  </Text>
                </View>
                <Text style={{ color: colors.textSecondary, fontSize: 18 }}>→</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* Generate Meal Plan */}
        <View style={styles.generateSection}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('home.planDays')}</Text>
          <View style={styles.dayPicker}>
            {[1, 2, 3, 5, 7].map((d) => (
              <TouchableOpacity
                key={d}
                style={[
                  styles.dayOption,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  planDays === d && { backgroundColor: colors.primary, borderColor: colors.primaryDark },
                ]}
                onPress={() => setPlanDays(d)}
              >
                <Text style={[styles.dayOptionText, { color: colors.text }, planDays === d && styles.dayOptionTextActive]}>
                  {d} {d === 1 ? t('home.day') : t('home.days')}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            style={[
              styles.generateButton,
              { backgroundColor: colors.accent },
              fridgeItems.length === 0 && { backgroundColor: colors.border, elevation: 0, shadowOpacity: 0 },
            ]}
            onPress={handleGeneratePlan}
            activeOpacity={0.8}
          >
            <Text style={styles.generateIcon}>✨</Text>
            <Text style={styles.generateText}>{t('home.generatePlan')}</Text>
          </TouchableOpacity>
        </View>

        <View style={{ height: 40 }} />
      </ScrollView>

      {showOnboarding && (
        <OnboardingOverlay onComplete={handleOnboardingComplete} colors={colors} />
      )}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  header: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxxl + 20,
    paddingBottom: SPACING.xl,
    borderBottomLeftRadius: BORDER_RADIUS.xl,
    borderBottomRightRadius: BORDER_RADIUS.xl,
  },
  headerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  greeting: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    fontWeight: '500',
  },
  appName: {
    fontSize: FONTS.sizes.xxl,
    fontWeight: '800',
    color: '#FFFFFF',
    marginTop: SPACING.xs,
  },
  tagline: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.8)',
    marginTop: SPACING.xs,
  },
  settingsBtn: {
    marginRight: SPACING.md,
    padding: SPACING.xs,
  },
  settingsIcon: {
    fontSize: 24,
    opacity: 0.9,
  },
  headerLogoBg: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: SPACING.sm,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  toggleContainer: {
    marginTop: SPACING.md,
    alignSelf: 'flex-start',
  },
  toggleTrack: {
    width: 140,
    height: 40,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 4,
    position: 'relative',
  },
  toggleThumb: {
    width: 36,
    height: 32,
    borderRadius: 16,
    position: 'absolute',
    left: 4,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    zIndex: 2,
  },
  toggleThumbEmoji: {
    fontSize: 18,
  },
  toggleLabelLeft: {
    fontSize: FONTS.sizes.xs,
    marginLeft: 42,
    fontWeight: '600',
  },
  toggleLabelRight: {
    fontSize: FONTS.sizes.xs,
    position: 'absolute',
    right: 12,
    fontWeight: '600',
  },
  fridgeHeaderRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  clearFridgeBtn: {
    backgroundColor: 'rgba(211,47,47,0.1)',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  clearFridgeText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  section: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SPACING.md,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  itemCount: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
  },
  expandIcon: {
    fontSize: FONTS.sizes.sm,
  },
  emptyFridge: {
    alignItems: 'center',
    paddingVertical: SPACING.xxl,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
  },
  emptyIcon: {
    fontSize: 40,
    marginBottom: SPACING.sm,
  },
  emptyText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  emptySubtext: {
    fontSize: FONTS.sizes.sm,
    marginTop: SPACING.xs,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  viewMoreBtn: {
    alignSelf: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    marginTop: SPACING.sm,
  },
  viewMoreText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    marginBottom: SPACING.md,
  },
  searchIcon: {
    fontSize: 16,
    marginRight: SPACING.sm,
  },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    fontSize: FONTS.sizes.md,
  },
  addCustomBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  addCustomText: {
    color: '#FFFFFF',
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  veggieList: {
    marginTop: SPACING.sm,
  },
  categoryGroup: {
    marginBottom: SPACING.lg,
  },
  categoryLabel: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    marginBottom: SPACING.sm,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  cookNowButton: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.xl,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    gap: SPACING.md,
    elevation: 2,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cookNowButtonDisabled: {
    opacity: 0.5,
    elevation: 0,
    shadowOpacity: 0,
  },
  cookNowIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cookNowIcon: {
    fontSize: 22,
  },
  cookNowTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
  },
  cookNowSubtext: {
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  cookNowArrow: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '600',
  },
  generateSection: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xxl,
  },
  dayPicker: {
    flexDirection: 'row',
    marginTop: SPACING.md,
    marginBottom: SPACING.xl,
    gap: SPACING.sm,
  },
  dayOption: {
    flex: 1,
    paddingVertical: SPACING.md,
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1.5,
  },
  dayOptionText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  dayOptionTextActive: {
    color: '#FFFFFF',
  },
  generateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.lg + 2,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
    elevation: 3,
    shadowColor: '#FF8F00',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  generateIcon: {
    fontSize: 20,
  },
  generateText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  challengeCard: {
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  challengeEmoji: {
    fontSize: 28,
  },
  challengeLabel: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  challengeTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    marginTop: 2,
  },
  challengeDesc: {
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  challengeCheck: {
    fontSize: 24,
  },
  challengeGo: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '800',
  },
  // Cook Time Filter
  cookTimeRow: {
    flexDirection: 'row',
    marginTop: SPACING.md,
    gap: SPACING.sm,
  },
  cookTimeChip: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: BORDER_RADIUS.sm,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  cookTimeChipActive: {
    backgroundColor: '#FFFFFF',
  },
  cookTimeChipText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.8)',
  },
  cookTimeChipTextActive: {
    color: '#2E7D32',
  },
  // Smart Veggie Suggestions
  suggestCard: {
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
  },
  suggestTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    marginBottom: SPACING.md,
  },
  suggestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    marginBottom: SPACING.sm,
  },
  suggestEmoji: {
    fontSize: 24,
  },
  suggestName: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  suggestSub: {
    fontSize: FONTS.sizes.xs,
    marginTop: 1,
  },
  suggestAddBtn: {
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.xs + 2,
    borderRadius: BORDER_RADIUS.sm,
  },
  suggestAddText: {
    color: '#FFFFFF',
    fontSize: FONTS.sizes.xs,
    fontWeight: '700',
  },
  // Almost Matching
  almostSection: {
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.lg,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
  },
  almostHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SPACING.md,
  },
  almostTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
  },
  almostSub: {
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  almostCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    borderWidth: 1,
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  almostDish: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  almostDesc: {
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  almostMissing: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
    marginTop: 4,
  },
});
