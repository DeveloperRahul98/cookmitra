import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, Image, ScrollView, StyleSheet, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { useTheme } from '../contexts/ThemeContext';
import { RootStackParamList } from '../utils/types';
import { VEGGIE_LIST, CATEGORY_LABELS } from '../utils/veggieList';
import { getFridgeItems, saveFridgeItems } from '../services/storage';
import VeggieChip from '../components/VeggieChip';

type CameraScreenProps = {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Camera'>;
};

export default function CameraScreen({ navigation }: CameraScreenProps) {
  const { colors } = useTheme();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [selectedVeggies, setSelectedVeggies] = useState<string[]>([]);

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Camera permission is required.');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const pickFromGallery = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Gallery permission is required.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.7,
    });

    if (!result.canceled && result.assets[0]) {
      setImageUri(result.assets[0].uri);
    }
  };

  const toggleVeggie = (name: string) => {
    if (selectedVeggies.includes(name)) {
      setSelectedVeggies(selectedVeggies.filter((v) => v !== name));
    } else {
      setSelectedVeggies([...selectedVeggies, name]);
    }
  };

  const addToFridge = async () => {
    if (selectedVeggies.length === 0) {
      Alert.alert('No Selection', 'Please select at least one vegetable.');
      return;
    }

    const currentFridge = await getFridgeItems();
    const merged = [...new Set([...currentFridge, ...selectedVeggies])];
    await saveFridgeItems(merged);
    Alert.alert(
      'Added to Fridge!',
      `${selectedVeggies.length} vegetable(s) added.`,
      [{ text: 'OK', onPress: () => navigation.goBack() }]
    );
  };

  const groupedVeggies = VEGGIE_LIST.reduce((acc, veggie) => {
    if (!acc[veggie.category]) acc[veggie.category] = [];
    acc[veggie.category].push(veggie);
    return acc;
  }, {} as Record<string, typeof VEGGIE_LIST>);

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      <View style={styles.content}>
        {/* Step 1: Take Photo */}
        <View style={styles.stepSection}>
          <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.stepNumber, { color: colors.textLight }]}>1</Text>
          </View>
          <Text style={[styles.stepTitle, { color: colors.text }]}>Take a photo of your vegetables</Text>
        </View>
        <Text style={[styles.stepSubtext, { color: colors.textSecondary }]}>Use it as a visual reference while you pick</Text>

        {/* Image Preview */}
        <View style={[styles.imageContainer, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {imageUri ? (
            <Image source={{ uri: imageUri }} style={styles.image} resizeMode="cover" />
          ) : (
            <View style={styles.placeholder}>
              <Text style={styles.placeholderIcon}>📸</Text>
              <Text style={[styles.placeholderText, { color: colors.textSecondary }]}>Snap your veggies</Text>
            </View>
          )}
        </View>

        {/* Photo Buttons */}
        <View style={styles.buttonRow}>
          <TouchableOpacity style={[styles.photoButton, { backgroundColor: colors.primary }]} onPress={takePhoto} activeOpacity={0.8}>
            <Text style={styles.photoButtonIcon}>📷</Text>
            <Text style={[styles.photoButtonText, { color: colors.textLight }]}>Camera</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.photoButton, { backgroundColor: colors.primary, marginRight: 0, marginLeft: SPACING.sm }]} onPress={pickFromGallery} activeOpacity={0.8}>
            <Text style={styles.photoButtonIcon}>🖼️</Text>
            <Text style={[styles.photoButtonText, { color: colors.textLight }]}>Gallery</Text>
          </TouchableOpacity>
        </View>

        {/* Step 2: Pick Vegetables */}
        <View style={styles.stepSection}>
          <View style={[styles.stepBadge, { backgroundColor: colors.primary }]}>
            <Text style={[styles.stepNumber, { color: colors.textLight }]}>2</Text>
          </View>
          <Text style={[styles.stepTitle, { color: colors.text }]}>Select the vegetables you see</Text>
        </View>
        <Text style={[styles.stepSubtext, { color: colors.textSecondary }]}>Tap to select, then add to your fridge</Text>

        {/* Selected count */}
        {selectedVeggies.length > 0 && (
          <View style={[styles.selectedBar, { backgroundColor: colors.chipBackground }]}>
            <Text style={[styles.selectedText, { color: colors.primary }]}>
              {selectedVeggies.length} selected
            </Text>
          </View>
        )}

        {/* Vegetable Grid */}
        {Object.entries(groupedVeggies).map(([category, veggies]) => (
          <View key={category} style={styles.categoryGroup}>
            <Text style={[styles.categoryLabel, { color: colors.textSecondary }]}>
              {CATEGORY_LABELS[category] || category}
            </Text>
            <View style={styles.chipContainer}>
              {veggies.map((veggie) => (
                <VeggieChip
                  key={veggie.id}
                  name={veggie.name}
                  emoji={veggie.emoji}
                  selected={selectedVeggies.includes(veggie.name)}
                  onPress={() => toggleVeggie(veggie.name)}
                />
              ))}
            </View>
          </View>
        ))}

        {/* Add to Fridge Button */}
        {selectedVeggies.length > 0 && (
          <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.accent }]} onPress={addToFridge} activeOpacity={0.8}>
            <Text style={[styles.addButtonText, { color: colors.textLight }]}>
              Add {selectedVeggies.length} Vegetable{selectedVeggies.length > 1 ? 's' : ''} to Fridge
            </Text>
          </TouchableOpacity>
        )}

        <View style={{ height: 40 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: SPACING.xl,
  },
  stepSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SPACING.xs,
    marginTop: SPACING.md,
  },
  stepBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: SPACING.md,
  },
  stepNumber: {
    fontWeight: '700',
    fontSize: FONTS.sizes.sm,
  },
  stepTitle: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
    flex: 1,
  },
  stepSubtext: {
    fontSize: FONTS.sizes.sm,
    marginLeft: 40,
    marginBottom: SPACING.md,
  },
  imageContainer: {
    width: '100%',
    height: 200,
    borderRadius: BORDER_RADIUS.lg,
    overflow: 'hidden',
    borderWidth: 1,
    marginBottom: SPACING.md,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderIcon: {
    fontSize: 36,
    marginBottom: SPACING.sm,
  },
  placeholderText: {
    fontSize: FONTS.sizes.sm,
  },
  buttonRow: {
    flexDirection: 'row',
    marginBottom: SPACING.lg,
  },
  photoButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    borderRadius: BORDER_RADIUS.sm,
    marginRight: SPACING.sm,
  },
  photoButtonIcon: {
    fontSize: 18,
    marginRight: SPACING.sm,
  },
  photoButtonText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  selectedBar: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
    marginBottom: SPACING.md,
  },
  selectedText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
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
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  addButton: {
    paddingVertical: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    alignItems: 'center',
    marginTop: SPACING.md,
  },
  addButtonText: {
    fontSize: FONTS.sizes.md,
    fontWeight: '700',
  },
});
