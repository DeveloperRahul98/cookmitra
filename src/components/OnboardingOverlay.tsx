import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal, Dimensions } from 'react-native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { t } from '../utils/language';

interface OnboardingOverlayProps {
  onComplete: () => void;
  colors: Record<string, string>;
}

const STEPS = [
  { emoji: '🥬', titleKey: 'onboarding.step1Title', descKey: 'onboarding.step1Desc' },
  { emoji: '🍽️', titleKey: 'onboarding.step6Title', descKey: 'onboarding.step6Desc' },
  { emoji: '📋', titleKey: 'onboarding.step2Title', descKey: 'onboarding.step2Desc' },
  { emoji: '👩‍🍳', titleKey: 'onboarding.step3Title', descKey: 'onboarding.step3Desc' },
  { emoji: '🛒', titleKey: 'onboarding.step4Title', descKey: 'onboarding.step4Desc' },
  { emoji: '🔥', titleKey: 'onboarding.step7Title', descKey: 'onboarding.step7Desc' },
  { emoji: '📊', titleKey: 'onboarding.step8Title', descKey: 'onboarding.step8Desc' },
  { emoji: '⭐', titleKey: 'onboarding.step5Title', descKey: 'onboarding.step5Desc' },
];

const { width } = Dimensions.get('window');

export default function OnboardingOverlay({ onComplete, colors }: OnboardingOverlayProps) {
  const [step, setStep] = useState(0);

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    } else {
      onComplete();
    }
  };

  const current = STEPS[step];

  return (
    <Modal transparent animationType="fade" statusBarTranslucent>
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <TouchableOpacity style={styles.skipBtn} onPress={onComplete} activeOpacity={0.7}>
            <Text style={[styles.skipText, { color: colors.textSecondary }]}>{t('onboarding.skip')}</Text>
          </TouchableOpacity>

          <Text style={styles.emoji}>{current.emoji}</Text>
          <Text style={[styles.title, { color: colors.text }]}>{t(current.titleKey)}</Text>
          <Text style={[styles.desc, { color: colors.textSecondary }]}>{t(current.descKey)}</Text>

          <View style={styles.dots}>
            {STEPS.map((_, i) => (
              <View
                key={i}
                style={[
                  styles.dot,
                  { backgroundColor: i === step ? colors.primary : colors.border },
                ]}
              />
            ))}
          </View>

          <TouchableOpacity
            style={[styles.nextBtn, { backgroundColor: colors.primary }]}
            onPress={handleNext}
            activeOpacity={0.8}
          >
            <Text style={styles.nextBtnText}>
              {step === STEPS.length - 1 ? t('onboarding.done') : t('onboarding.next')}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: SPACING.xxl,
  },
  card: {
    width: width - 48,
    borderRadius: BORDER_RADIUS.xl,
    padding: SPACING.xxl,
    alignItems: 'center',
  },
  skipBtn: {
    position: 'absolute',
    top: SPACING.lg,
    right: SPACING.lg,
    padding: SPACING.xs,
  },
  skipText: {
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  emoji: {
    fontSize: 64,
    marginTop: SPACING.xl,
    marginBottom: SPACING.lg,
  },
  title: {
    fontSize: FONTS.sizes.xl,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  desc: {
    fontSize: FONTS.sizes.md,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: SPACING.xxl,
  },
  dots: {
    flexDirection: 'row',
    gap: SPACING.sm,
    marginBottom: SPACING.xl,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  nextBtn: {
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xxxl,
    borderRadius: BORDER_RADIUS.md,
    width: '100%',
    alignItems: 'center',
  },
  nextBtnText: {
    color: '#FFFFFF',
    fontSize: FONTS.sizes.lg,
    fontWeight: '700',
  },
});
