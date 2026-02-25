import React, { useState, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, ScrollView, StyleSheet, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../utils/types';
import { getUserName, saveUserName, getPantryItems, savePantryItems, getCuisinePreferences, saveCuisinePreferences } from '../services/storage';
import { PANTRY_STAPLES, CUISINE_OPTIONS } from '../utils/veggieList';
import { clearMealDBCache } from '../services/mealdbCache';
import { t, getLanguage, setLanguage, saveLanguage } from '../utils/language';
import { Language } from '../utils/translations';

type SettingsScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Settings'>;
};

const LANGUAGE_OPTIONS: { id: Language; label: string; preview: string; emoji: string }[] = [
  { id: 'en', label: 'English', preview: "Hello! Let's cook", emoji: '🇬🇧' },
  { id: 'hi', label: 'Hindi (Hinglish)', preview: 'Namaste! Chalo pakayein', emoji: '🇮🇳' },
  { id: 'te', label: 'Telugu (Tenglish)', preview: 'Hello! Vanta cheddaam', emoji: '🏛️' },
];

export default function SettingsScreen({ navigation }: SettingsScreenProps) {
  const { colors, isDarkMode, toggleDarkMode } = useTheme();
  const [name, setName] = useState('');
  const [originalName, setOriginalName] = useState('');
  const [currentLang, setCurrentLang] = useState<Language>(getLanguage());
  const [nameSaved, setNameSaved] = useState(false);
  const [pantryItems, setPantryItems] = useState<string[]>(PANTRY_STAPLES);
  const [cuisinePrefs, setCuisinePrefs] = useState<string[]>([]);

  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    const storedName = await getUserName();
    if (storedName) {
      setName(storedName);
      setOriginalName(storedName);
    }
    setCurrentLang(getLanguage());
    const storedPantry = await getPantryItems();
    if (storedPantry) setPantryItems(storedPantry);
    const storedCuisine = await getCuisinePreferences();
    setCuisinePrefs(storedCuisine);
  };

  const togglePantryItem = async (item: string) => {
    const updated = pantryItems.includes(item)
      ? pantryItems.filter((i) => i !== item)
      : [...pantryItems, item];
    setPantryItems(updated);
    await savePantryItems(updated);
  };

  const toggleCuisine = async (tag: string) => {
    const updated = cuisinePrefs.includes(tag)
      ? cuisinePrefs.filter((c) => c !== tag)
      : [...cuisinePrefs, tag];
    setCuisinePrefs(updated);
    await saveCuisinePreferences(updated);
  };

  const handleSaveName = async () => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      Alert.alert(t('common.error'), t('settings.namePlaceholder'));
      return;
    }
    await saveUserName(trimmed);
    setOriginalName(trimmed);
    setNameSaved(true);
    setTimeout(() => setNameSaved(false), 2000);
  };

  const handleSelectLanguage = async (lang: Language) => {
    setLanguage(lang);
    await saveLanguage(lang);
    setCurrentLang(lang);
    navigation.setOptions({ title: t('settings.title') });
  };

  const nameChanged = name.trim() !== originalName && name.trim().length >= 2;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      {/* Cooking Stats Link */}
      <TouchableOpacity
        style={[styles.statsLink, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => navigation.navigate('Stats')}
        activeOpacity={0.7}
      >
        <Text style={styles.statsLinkEmoji}>📊</Text>
        <View style={{ flex: 1 }}>
          <Text style={[styles.statsLinkTitle, { color: colors.text }]}>{t('settings.cookingStats')}</Text>
          <Text style={[styles.statsLinkSubtext, { color: colors.textSecondary }]}>{t('settings.cookingStatsSubtext')}</Text>
        </View>
        <Text style={[styles.statsLinkArrow, { color: colors.textSecondary }]}>›</Text>
      </TouchableOpacity>

      {/* Name Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings.editName')}</Text>
        <View style={styles.nameRow}>
          <TextInput
            style={[styles.nameInput, { backgroundColor: colors.surface, color: colors.text, borderColor: colors.border }]}
            value={name}
            onChangeText={setName}
            placeholder={t('settings.namePlaceholder')}
            placeholderTextColor={colors.textSecondary}
            autoCapitalize="words"
            maxLength={30}
            onSubmitEditing={handleSaveName}
            returnKeyType="done"
          />
          <TouchableOpacity
            style={[styles.saveBtn, { backgroundColor: colors.primary }, !nameChanged && { backgroundColor: colors.border }]}
            onPress={handleSaveName}
            disabled={!nameChanged}
            activeOpacity={0.7}
          >
            <Text style={[styles.saveBtnText, !nameChanged && { color: colors.textSecondary }]}>
              {nameSaved ? t('settings.saved') : t('settings.save')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Language Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings.language')}</Text>
        <Text style={[styles.sectionSubtext, { color: colors.textSecondary }]}>{t('settings.languageSubtext')}</Text>

        <View style={styles.langOptions}>
          {LANGUAGE_OPTIONS.map((option) => {
            const isActive = currentLang === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                style={[
                  styles.langCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  isActive && { borderColor: colors.primary, backgroundColor: colors.primary + '08' },
                ]}
                onPress={() => handleSelectLanguage(option.id)}
                activeOpacity={0.7}
              >
                <Text style={styles.langEmoji}>{option.emoji}</Text>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.langLabel, { color: colors.text }, isActive && { color: colors.primary }]}>
                    {option.label}
                  </Text>
                  <Text style={[styles.langPreview, { color: colors.textSecondary }]}>{option.preview}</Text>
                </View>
                {isActive && (
                  <View style={[styles.activeBadge, { backgroundColor: colors.primary + '18' }]}>
                    <Text style={[styles.activeBadgeText, { color: colors.primary }]}>{t('settings.currentLanguage')}</Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Dark Mode Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings.darkMode')}</Text>
        <Text style={[styles.sectionSubtext, { color: colors.textSecondary }]}>{t('settings.darkModeSubtext')}</Text>

        <TouchableOpacity
          style={[styles.darkModeCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          onPress={toggleDarkMode}
          activeOpacity={0.7}
        >
          <Text style={styles.darkModeEmoji}>{isDarkMode ? '🌙' : '☀️'}</Text>
          <View style={{ flex: 1 }}>
            <Text style={[styles.langLabel, { color: colors.text }]}>
              {isDarkMode ? 'Dark Mode' : 'Light Mode'}
            </Text>
            <Text style={[styles.langPreview, { color: colors.textSecondary }]}>
              {isDarkMode ? 'Tap to switch to light' : 'Tap to switch to dark'}
            </Text>
          </View>
          <View style={[styles.toggleIndicator, { backgroundColor: isDarkMode ? colors.primary : colors.border }]}>
            <View style={[
              styles.toggleDot,
              { transform: [{ translateX: isDarkMode ? 18 : 0 }] },
            ]} />
          </View>
        </TouchableOpacity>
      </View>

      {/* Pantry Staples Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings.pantry')}</Text>
        <Text style={[styles.sectionSubtext, { color: colors.textSecondary }]}>{t('settings.pantrySubtext')}</Text>

        <View style={styles.chipGrid}>
          {PANTRY_STAPLES.map((item) => {
            const isSelected = pantryItems.includes(item);
            return (
              <TouchableOpacity
                key={item}
                style={[
                  styles.chip,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  isSelected && { backgroundColor: colors.primary + '15', borderColor: colors.primary },
                ]}
                onPress={() => togglePantryItem(item)}
                activeOpacity={0.7}
              >
                <Text style={[styles.chipCheck, { color: isSelected ? colors.primary : colors.border }]}>
                  {isSelected ? '✓' : '○'}
                </Text>
                <Text style={[styles.chipText, { color: isSelected ? colors.primary : colors.textSecondary }]}>
                  {item}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Cuisine Preferences Section */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{t('settings.cuisinePreference')}</Text>
        <Text style={[styles.sectionSubtext, { color: colors.textSecondary }]}>{t('settings.cuisineSubtext')}</Text>

        <View style={styles.chipGrid}>
          {CUISINE_OPTIONS.map((option) => {
            const isSelected = cuisinePrefs.includes(option.tag);
            return (
              <TouchableOpacity
                key={option.tag}
                style={[
                  styles.chip,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                  isSelected && { backgroundColor: colors.accent + '15', borderColor: colors.accent },
                ]}
                onPress={() => toggleCuisine(option.tag)}
                activeOpacity={0.7}
              >
                <Text style={styles.chipEmoji}>{option.emoji}</Text>
                <Text style={[styles.chipText, { color: isSelected ? colors.accent : colors.textSecondary }]}>
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Clear Recipe Cache */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Recipe Cache</Text>
        <Text style={[styles.sectionSubtext, { color: colors.textSecondary }]}>
          Clear cached recipes from TheMealDB to free up storage
        </Text>
        <TouchableOpacity
          style={[styles.clearCacheBtn, { borderColor: colors.error }]}
          onPress={() => {
            Alert.alert(
              'Clear Recipe Cache',
              'This will remove all cached TheMealDB recipes. They will be re-fetched when needed.',
              [
                { text: 'Cancel', style: 'cancel' },
                {
                  text: 'Clear',
                  style: 'destructive',
                  onPress: async () => {
                    await clearMealDBCache();
                    Alert.alert('Done', 'Recipe cache cleared successfully');
                  },
                },
              ]
            );
          }}
          activeOpacity={0.7}
        >
          <Text style={[styles.clearCacheBtnText, { color: colors.error }]}>Clear Recipe Cache</Text>
        </TouchableOpacity>
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  section: {
    paddingHorizontal: SPACING.xl,
    paddingTop: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
    marginBottom: SPACING.sm,
  },
  sectionSubtext: {
    fontSize: FONTS.sizes.sm,
    marginBottom: SPACING.lg,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  nameInput: {
    flex: 1,
    borderRadius: BORDER_RADIUS.md,
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md + 2,
    fontSize: FONTS.sizes.md,
    borderWidth: 1.5,
  },
  saveBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md + 2,
    borderRadius: BORDER_RADIUS.md,
  },
  saveBtnText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  langOptions: {
    gap: SPACING.md,
  },
  langCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1.5,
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
  activeBadge: {
    paddingHorizontal: SPACING.sm,
    paddingVertical: 4,
    borderRadius: BORDER_RADIUS.sm,
    marginLeft: SPACING.sm,
  },
  activeBadgeText: {
    fontSize: FONTS.sizes.xs,
    fontWeight: '600',
  },
  darkModeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: BORDER_RADIUS.lg,
    padding: SPACING.lg,
    borderWidth: 1.5,
  },
  darkModeEmoji: {
    fontSize: 28,
    marginRight: SPACING.md,
  },
  toggleIndicator: {
    width: 44,
    height: 26,
    borderRadius: 13,
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  toggleDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },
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
  },
  chipCheck: {
    fontSize: 14,
    fontWeight: '700',
    marginRight: SPACING.xs,
  },
  chipEmoji: {
    fontSize: 16,
    marginRight: SPACING.xs,
  },
  chipText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '500',
  },
  clearCacheBtn: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderWidth: 1.5,
    alignItems: 'center',
  },
  clearCacheBtnText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  statsLink: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.xl,
    marginTop: SPACING.xl,
    padding: SPACING.lg,
    borderRadius: BORDER_RADIUS.lg,
    borderWidth: 1.5,
    gap: SPACING.md,
  },
  statsLinkEmoji: {
    fontSize: 28,
  },
  statsLinkTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
  },
  statsLinkSubtext: {
    fontSize: FONTS.sizes.xs,
    marginTop: 2,
  },
  statsLinkArrow: {
    fontSize: 24,
    fontWeight: '600',
  },
});
