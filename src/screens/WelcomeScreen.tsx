import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet,
  KeyboardAvoidingView, Platform, Animated, Dimensions,
} from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../utils/types';
import { saveUserName, savePantryItems, saveCuisinePreferences } from '../services/storage';
import { saveLanguage, setLanguage, t } from '../utils/language';
import { Language } from '../utils/translations';
import { PANTRY_STAPLES, CUISINE_OPTIONS } from '../utils/veggieList';
import AppLogo from '../components/AppLogo';

type WelcomeScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Welcome'>;
};

type WelcomeStep = 'name' | 'language' | 'pantry' | 'cuisine';

const STEPS: WelcomeStep[] = ['name', 'language', 'pantry', 'cuisine'];

const LANGUAGE_OPTIONS: { id: Language; label: string; preview: string; emoji: string }[] = [
  { id: 'en', label: 'English', preview: "Hello! Let's cook", emoji: '🇬🇧' },
  { id: 'hi', label: 'Hindi (Hinglish)', preview: 'Namaste! Chalo pakayein', emoji: '🇮🇳' },
  { id: 'te', label: 'Telugu (Tenglish)', preview: 'Hello! Vanta cheddaam', emoji: '🏛️' },
];

const FOOD_EMOJIS = ['🥕', '🍅', '🥬', '🌽', '🍆', '🥔', '🧅', '🍗', '🥚', '🍛', '🍲', '🥘', '🍳', '🌶️', '🥗'];
const GRID_COLS = 3;
const GRID_ROWS = 5;
const FLOATING_COUNT = GRID_COLS * GRID_ROWS;
const { width: SCREEN_W, height: SCREEN_H } = Dimensions.get('window');

function FloatingEmojis() {
  const items = useMemo(() => {
    const cellW = SCREEN_W / GRID_COLS;
    const cellH = SCREEN_H / GRID_ROWS;
    return Array.from({ length: FLOATING_COUNT }, (_, i) => {
      const col = i % GRID_COLS;
      const row = Math.floor(i / GRID_COLS);
      return {
        emoji: FOOD_EMOJIS[i % FOOD_EMOJIS.length],
        x: col * cellW + Math.random() * (cellW - 30),
        y: row * cellH + Math.random() * (cellH - 30),
        size: 24 + Math.random() * 18,
        opacity: 0.25 + Math.random() * 0.15,
        duration: 3000 + Math.random() * 2000,
      };
    });
  }, []);

  const anims = useRef(items.map(() => new Animated.Value(0))).current;

  useEffect(() => {
    items.forEach((item, i) => {
      const anim = Animated.loop(
        Animated.sequence([
          Animated.timing(anims[i], { toValue: 1, duration: item.duration, useNativeDriver: true }),
          Animated.timing(anims[i], { toValue: 0, duration: item.duration, useNativeDriver: true }),
        ])
      );
      anim.start();
    });
  }, [anims, items]);

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {items.map((item, i) => (
        <Animated.Text
          key={i}
          style={{
            position: 'absolute',
            left: item.x,
            top: item.y,
            fontSize: item.size,
            opacity: item.opacity,
            transform: [{
              translateY: anims[i].interpolate({
                inputRange: [0, 1],
                outputRange: [0, -30],
              }),
            }],
          }}
        >
          {item.emoji}
        </Animated.Text>
      ))}
    </View>
  );
}

export default function WelcomeScreen({ navigation }: WelcomeScreenProps) {
  const { colors } = useTheme();
  const [name, setName] = useState('');
  const [step, setStep] = useState<WelcomeStep>('name');
  const [pantryItems, setPantryItems] = useState<string[]>([...PANTRY_STAPLES]);
  const [cuisinePrefs, setCuisinePrefs] = useState<string[]>([]);

  const stepIndex = STEPS.indexOf(step);

  const goBack = () => {
    if (stepIndex > 0) {
      setStep(STEPS[stepIndex - 1]);
    }
  };

  const handleNameNext = async () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) return;
    await saveUserName(trimmed);
    setStep('language');
  };

  const handleSelectLanguage = async (lang: Language) => {
    setLanguage(lang);
    await saveLanguage(lang);
    setStep('pantry');
  };

  const togglePantryItem = (item: string) => {
    setPantryItems((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    );
  };

  const handlePantryNext = async () => {
    await savePantryItems(pantryItems);
    setStep('cuisine');
  };

  const toggleCuisine = (tag: string) => {
    setCuisinePrefs((prev) =>
      prev.includes(tag) ? prev.filter((c) => c !== tag) : [...prev, tag]
    );
  };

  const handleFinish = async () => {
    await saveCuisinePreferences(cuisinePrefs);
    navigation.replace('MainTabs');
  };

  // Step indicator dots
  const StepDots = () => (
    <View style={styles.stepDots}>
      {STEPS.map((s, i) => (
        <View
          key={s}
          style={[
            styles.dot,
            i === stepIndex
              ? { backgroundColor: '#FFFFFF' }
              : { backgroundColor: 'rgba(255,255,255,0.35)' },
          ]}
        />
      ))}
    </View>
  );

  // Step 4: Cuisine Preferences
  if (step === 'cuisine') {
    return (
      <View style={[styles.container, { backgroundColor: colors.primary }]}>
        <FloatingEmojis />
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <StepDots />
          <TouchableOpacity style={styles.backBtn} onPress={goBack} activeOpacity={0.7}>
            <Text style={styles.backBtnText}>&#8592;  Back</Text>
          </TouchableOpacity>
          <View style={styles.illustrationArea}>
            <Text style={styles.stepEmoji}>🍽️</Text>
          </View>

          <Text style={[styles.langGreeting, { color: colors.textLight }]}>{t('welcome.selectCuisine')}</Text>
          <Text style={styles.langSubtitle}>{t('welcome.cuisineHint')}</Text>

          <View style={styles.chipGrid}>
            {CUISINE_OPTIONS.map((option) => {
              const isSelected = cuisinePrefs.includes(option.tag);
              return (
                <TouchableOpacity
                  key={option.tag}
                  style={[
                    styles.chip,
                    isSelected && styles.chipSelected,
                  ]}
                  onPress={() => toggleCuisine(option.tag)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.chipEmoji}>{option.emoji}</Text>
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                    {option.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.accent }]}
            onPress={handleFinish}
            activeOpacity={0.8}
          >
            <Text style={[styles.buttonText, { color: colors.textLight }]}>{t('welcome.getStarted')}</Text>
            <Text style={[styles.buttonArrow, { color: colors.textLight }]}>  &#8594;</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  // Step 3: Pantry Selection
  if (step === 'pantry') {
    return (
      <View style={[styles.container, { backgroundColor: colors.primary }]}>
        <FloatingEmojis />
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <StepDots />
          <TouchableOpacity style={styles.backBtn} onPress={goBack} activeOpacity={0.7}>
            <Text style={styles.backBtnText}>&#8592;  Back</Text>
          </TouchableOpacity>
          <View style={styles.illustrationArea}>
            <Text style={styles.stepEmoji}>🥫</Text>
          </View>

          <Text style={[styles.langGreeting, { color: colors.textLight }]}>{t('welcome.selectPantry')}</Text>
          <Text style={styles.langSubtitle}>{t('welcome.pantryHint')}</Text>

          <View style={styles.chipGrid}>
            {PANTRY_STAPLES.map((item) => {
              const isSelected = pantryItems.includes(item);
              return (
                <TouchableOpacity
                  key={item}
                  style={[
                    styles.chip,
                    isSelected && styles.chipSelected,
                  ]}
                  onPress={() => togglePantryItem(item)}
                  activeOpacity={0.7}
                >
                  <Text style={[styles.chipCheck, isSelected ? styles.chipCheckSelected : undefined]}>
                    {isSelected ? '✓' : '○'}
                  </Text>
                  <Text style={[styles.chipText, isSelected && styles.chipTextSelected]}>
                    {item}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.accent }]}
            onPress={handlePantryNext}
            activeOpacity={0.8}
          >
            <Text style={[styles.buttonText, { color: colors.textLight }]}>{t('welcome.next')}</Text>
            <Text style={[styles.buttonArrow, { color: colors.textLight }]}>  &#8594;</Text>
          </TouchableOpacity>
        </ScrollView>
      </View>
    );
  }

  // Step 2: Language Selection
  if (step === 'language') {
    return (
      <View style={[styles.container, { backgroundColor: colors.primary }]}>
        <FloatingEmojis />
        <View style={styles.content}>
          <StepDots />
          <TouchableOpacity style={styles.backBtn} onPress={goBack} activeOpacity={0.7}>
            <Text style={styles.backBtnText}>&#8592;  Back</Text>
          </TouchableOpacity>
          <View style={styles.illustrationArea}>
            <View style={styles.logoBg}>
              <AppLogo size={140} />
            </View>
          </View>

          <Text style={[styles.langGreeting, { color: colors.textLight }]}>Welcome, {name.trim()}!</Text>
          <Text style={styles.langSubtitle}>Choose your language</Text>

          <View style={styles.langOptions}>
            {LANGUAGE_OPTIONS.map((option) => (
              <TouchableOpacity
                key={option.id}
                style={styles.langCard}
                onPress={() => handleSelectLanguage(option.id)}
                activeOpacity={0.7}
              >
                <Text style={styles.langEmoji}>{option.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.langLabel, { color: colors.text }]}>{option.label}</Text>
                  <Text style={[styles.langPreview, { color: colors.textSecondary }]}>{option.preview}</Text>
                </View>
                <Text style={[styles.langArrow, { color: colors.primary }]}>&#8594;</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      </View>
    );
  }

  // Step 1: Name Entry
  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: colors.primary }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <FloatingEmojis />
      <View style={styles.content}>
        <StepDots />
        {/* Logo */}
        <View style={styles.illustrationArea}>
          <View style={styles.logoBg}>
            <AppLogo size={160} />
          </View>
        </View>
        <Text style={styles.tagline}>
          Turn your fridge veggies into{'\n'}delicious Indian meals
        </Text>

        {/* Name Input */}
        <View style={styles.inputSection}>
          <Text style={styles.inputLabel}>What should we call you?</Text>
          <TextInput
            style={[styles.nameInput, { color: colors.text }]}
            placeholder="Enter your name"
            placeholderTextColor={colors.textSecondary}
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
            autoFocus
            maxLength={30}
            onSubmitEditing={handleNameNext}
            returnKeyType="go"
          />
        </View>

        {/* Get Started Button */}
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.accent }, name.trim().length < 2 && styles.buttonDisabled]}
          onPress={handleNameNext}
          activeOpacity={0.8}
          disabled={name.trim().length < 2}
        >
          <Text style={[styles.buttonText, { color: colors.textLight }]}>{t('welcome.next')}</Text>
          <Text style={[styles.buttonArrow, { color: colors.textLight }]}>  &#8594;</Text>
        </TouchableOpacity>

        {/* Features preview */}
        <View style={styles.features}>
          <View style={styles.featureRow}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🥬</Text>
              <Text style={styles.featureText}>Add veggies from fridge</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📋</Text>
              <Text style={styles.featureText}>Instant meal plans</Text>
            </View>
          </View>
          <View style={styles.featureRow}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>👩‍🍳</Text>
              <Text style={styles.featureText}>Step-by-step recipes</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🛒</Text>
              <Text style={styles.featureText}>Shopping list tracker</Text>
            </View>
          </View>
          <View style={styles.featureRow}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🔥</Text>
              <Text style={styles.featureText}>Cooking streaks & badges</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>📊</Text>
              <Text style={styles.featureText}>Stats & daily challenges</Text>
            </View>
          </View>
          <View style={styles.featureRow}>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🍽️</Text>
              <Text style={styles.featureText}>Recipe suggestions with images</Text>
            </View>
            <View style={styles.featureItem}>
              <Text style={styles.featureIcon}>🌍</Text>
              <Text style={styles.featureText}>Supports 3 languages</Text>
            </View>
          </View>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    paddingHorizontal: SPACING.xxl,
    justifyContent: 'center',
  },
  scrollContent: {
    paddingHorizontal: SPACING.xxl,
    paddingTop: SPACING.xxxl + SPACING.xl,
    paddingBottom: SPACING.xxxl,
  },
  stepDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  backBtn: {
    alignSelf: 'flex-start',
    marginBottom: SPACING.md,
  },
  backBtnText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.85)',
  },
  stepEmoji: {
    fontSize: 64,
  },
  illustrationArea: {
    alignItems: 'center',
    marginBottom: SPACING.xxl,
  },
  logoBg: {
    backgroundColor: '#FFFFFF',
    borderRadius: 40,
    padding: SPACING.lg,
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  tagline: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 24,
    marginTop: SPACING.sm,
    marginBottom: SPACING.xxxl,
  },
  inputSection: {
    marginBottom: SPACING.xl,
  },
  inputLabel: {
    fontSize: FONTS.sizes.sm,
    color: 'rgba(255,255,255,0.9)',
    fontWeight: '600',
    marginBottom: SPACING.sm,
    marginLeft: SPACING.xs,
  },
  nameInput: {
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    fontSize: FONTS.sizes.lg,
    fontWeight: '500',
  },
  button: {
    borderRadius: BORDER_RADIUS.md,
    paddingVertical: SPACING.lg + 2,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    marginTop: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  buttonDisabled: {
    backgroundColor: 'rgba(255,255,255,0.3)',
  },
  buttonText: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  buttonArrow: {
    fontSize: FONTS.sizes.lg,
  },
  features: {
    marginTop: SPACING.md,
  },
  featureRow: {
    flexDirection: 'row',
    marginBottom: SPACING.sm,
    gap: SPACING.md,
  },
  featureItem: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  featureIcon: {
    fontSize: 16,
    marginRight: SPACING.sm,
  },
  featureText: {
    fontSize: FONTS.sizes.xs,
    color: 'rgba(255,255,255,0.85)',
    fontWeight: '500',
    flex: 1,
  },
  // Language selection step styles
  langGreeting: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: SPACING.md,
  },
  langSubtitle: {
    fontSize: FONTS.sizes.md,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    marginTop: SPACING.sm,
    marginBottom: SPACING.xxl,
  },
  langOptions: {
    gap: SPACING.md,
  },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    marginBottom: SPACING.md,
  },
  langEmoji: {
    fontSize: 28,
    marginRight: SPACING.md,
  },
  langLabel: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
  langPreview: {
    fontSize: FONTS.sizes.sm,
    marginTop: 2,
    fontStyle: 'italic',
  },
  langArrow: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    marginLeft: SPACING.sm,
  },
  // Chip grid (pantry + cuisine)
  chipGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm + 2,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.35)',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  chipSelected: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderColor: 'rgba(255,255,255,0.95)',
  },
  chipCheck: {
    fontSize: 14,
    fontWeight: '700',
    marginRight: SPACING.xs,
    color: 'rgba(255,255,255,0.6)',
  },
  chipCheckSelected: {
    color: '#2E7D32',
  },
  chipEmoji: {
    fontSize: 16,
    marginRight: SPACING.xs,
  },
  chipText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
    color: 'rgba(255,255,255,0.85)',
  },
  chipTextSelected: {
    color: '#333333',
  },
});
