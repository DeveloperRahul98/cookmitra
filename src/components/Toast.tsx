import React, { useEffect, useRef, useCallback } from 'react';
import { View, Text, Animated, StyleSheet, Dimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../contexts/ThemeContext';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export type ToastType = 'success' | 'badge' | 'streak' | 'info' | 'error';

export interface ToastData {
  id: string;
  message: string;
  emoji?: string;
  type: ToastType;
  duration?: number;
}

interface ToastProps {
  toast: ToastData | null;
  onDismiss: () => void;
}

const TYPE_COLORS: Record<ToastType, string> = {
  success: '#4CAF50',
  badge: '#F5A623',
  streak: '#FF6B35',
  info: '#5C6BC0',
  error: '#D32F2F',
};

export default function Toast({ toast, onDismiss }: ToastProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const translateY = useRef(new Animated.Value(-120)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const dismiss = useCallback(() => {
    Animated.parallel([
      Animated.timing(translateY, { toValue: -120, duration: 250, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 0, duration: 250, useNativeDriver: true }),
    ]).start(() => {
      onDismiss();
    });
  }, [translateY, opacity, onDismiss]);

  useEffect(() => {
    if (!toast) return;

    // Reset position
    translateY.setValue(-120);
    opacity.setValue(0);

    // Slide in
    Animated.parallel([
      Animated.timing(translateY, { toValue: 0, duration: 300, useNativeDriver: true }),
      Animated.timing(opacity, { toValue: 1, duration: 300, useNativeDriver: true }),
    ]).start();

    // Auto dismiss
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(dismiss, toast.duration || 2500);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [toast, translateY, opacity, dismiss]);

  if (!toast) return null;

  const borderColor = TYPE_COLORS[toast.type] || TYPE_COLORS.info;

  return (
    <Animated.View
      style={[
        styles.container,
        {
          top: insets.top + SPACING.sm,
          backgroundColor: colors.surface,
          borderLeftColor: borderColor,
          shadowColor: '#000',
          transform: [{ translateY }],
          opacity,
        },
      ]}
      pointerEvents="none"
    >
      {toast.emoji && <Text style={styles.emoji}>{toast.emoji}</Text>}
      <Text style={[styles.message, { color: colors.text }]} numberOfLines={2}>
        {toast.message}
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: SPACING.lg,
    right: SPACING.lg,
    zIndex: 9999,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.lg,
    borderRadius: BORDER_RADIUS.md,
    borderLeftWidth: 4,
    elevation: 8,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    gap: SPACING.md,
  },
  emoji: {
    fontSize: 22,
  },
  message: {
    flex: 1,
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
    lineHeight: 20,
  },
});
