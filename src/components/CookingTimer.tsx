import React, { useState, useEffect, useRef } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Vibration, Alert, Platform } from 'react-native';
import { FONTS, SPACING, BORDER_RADIUS } from '../utils/theme';
import { t } from '../utils/language';

interface CookingTimerProps {
  cookTimeMinutes: number;
  colors: Record<string, string>;
}

export default function CookingTimer({ cookTimeMinutes, colors }: CookingTimerProps) {
  const [totalSeconds, setTotalSeconds] = useState(cookTimeMinutes * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  useEffect(() => {
    if (isRunning && totalSeconds > 0) {
      intervalRef.current = setInterval(() => {
        setTotalSeconds(prev => {
          if (prev <= 1) {
            if (intervalRef.current) clearInterval(intervalRef.current);
            setIsRunning(false);
            if (Platform.OS !== 'web') {
              Vibration.vibrate([500, 500, 500]);
            }
            Alert.alert(t('timer.done'), t('timer.doneMsg'));
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const handleStartPause = () => {
    setIsRunning(prev => !prev);
    if (!isExpanded) setIsExpanded(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTotalSeconds(cookTimeMinutes * 60);
  };

  if (!isExpanded) {
    return (
      <TouchableOpacity
        style={[styles.collapsedBtn, { backgroundColor: colors.primary }]}
        onPress={() => { setIsExpanded(true); }}
        activeOpacity={0.8}
      >
        <Text style={styles.collapsedIcon}>⏱️</Text>
        <Text style={styles.collapsedText}>{t('timer.cookTimer')} ({cookTimeMinutes} min)</Text>
      </TouchableOpacity>
    );
  }

  const progress = totalSeconds / (cookTimeMinutes * 60);

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
      <View style={styles.timerRow}>
        <Text style={[styles.timerText, { color: totalSeconds === 0 ? colors.error : colors.text }]}>
          {formatTime(totalSeconds)}
        </Text>
        <View style={styles.controls}>
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: isRunning ? colors.accent : colors.primary }]}
            onPress={handleStartPause}
            activeOpacity={0.7}
          >
            <Text style={styles.controlBtnText}>
              {isRunning ? t('timer.pause') : t('timer.start')}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.controlBtn, { backgroundColor: colors.border }]}
            onPress={handleReset}
            activeOpacity={0.7}
          >
            <Text style={[styles.controlBtnText, { color: colors.text }]}>{t('timer.reset')}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => { setIsExpanded(false); setIsRunning(false); handleReset(); }}
            style={styles.closeBtn}
          >
            <Text style={[styles.closeBtnText, { color: colors.textSecondary }]}>✕</Text>
          </TouchableOpacity>
        </View>
      </View>
      <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
        <View style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: colors.primary }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  collapsedBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: SPACING.md,
    paddingHorizontal: SPACING.xl,
    marginHorizontal: SPACING.lg,
    marginBottom: SPACING.sm,
    borderRadius: BORDER_RADIUS.md,
    gap: SPACING.sm,
  },
  collapsedIcon: {
    fontSize: 18,
  },
  collapsedText: {
    color: '#FFFFFF',
    fontSize: FONTS.sizes.md,
    fontWeight: '600',
  },
  container: {
    borderTopWidth: 1,
    paddingHorizontal: SPACING.xl,
    paddingVertical: SPACING.md,
  },
  timerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  timerText: {
    fontSize: 36,
    fontWeight: '700',
    fontVariant: ['tabular-nums'],
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
  },
  controlBtn: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.sm,
    borderRadius: BORDER_RADIUS.sm,
  },
  controlBtnText: {
    color: '#FFFFFF',
    fontSize: FONTS.sizes.sm,
    fontWeight: '600',
  },
  closeBtn: {
    padding: SPACING.xs,
  },
  closeBtnText: {
    fontSize: 18,
    fontWeight: '600',
  },
  progressBar: {
    height: 4,
    borderRadius: 2,
    marginTop: SPACING.sm,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 2,
  },
});
