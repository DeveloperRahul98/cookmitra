import React, { useEffect, useRef, useCallback } from 'react';
import { View, Text, Animated, StyleSheet, Dimensions } from 'react-native';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

export type CelebrationType = 'cook' | 'badge' | 'streak';

interface CelebrationOverlayProps {
  type: CelebrationType | null;
  onComplete: () => void;
}

const EMOJI_SETS: Record<CelebrationType, string[]> = {
  cook: ['🎉', '🍳', '👨‍🍳', '✨', '🔥', '⭐'],
  badge: ['🏆', '🎖️', '🌟', '✨', '💫', '🎊'],
  streak: ['🔥', '💪', '⚡', '✨', '🌟', '🔥'],
};

const PARTICLE_COUNT = 18;

interface Particle {
  emoji: string;
  translateY: Animated.Value;
  translateX: Animated.Value;
  opacity: Animated.Value;
  scale: Animated.Value;
  startX: number;
}

export default function CelebrationOverlay({ type, onComplete }: CelebrationOverlayProps) {
  const particlesRef = useRef<Particle[]>([]);
  const centerScale = useRef(new Animated.Value(0)).current;
  const centerOpacity = useRef(new Animated.Value(0)).current;

  const createParticles = useCallback((celebType: CelebrationType): Particle[] => {
    const emojis = EMOJI_SETS[celebType];
    return Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      emoji: emojis[i % emojis.length],
      translateY: new Animated.Value(0),
      translateX: new Animated.Value(0),
      opacity: new Animated.Value(1),
      scale: new Animated.Value(0.3),
      startX: (SCREEN_WIDTH / 2) + (Math.random() - 0.5) * SCREEN_WIDTH * 0.3,
    }));
  }, []);

  useEffect(() => {
    if (!type) return;

    const particles = createParticles(type);
    particlesRef.current = particles;

    // Animate each particle
    const animations = particles.map((p, i) => {
      const targetX = (Math.random() - 0.5) * SCREEN_WIDTH * 0.9;
      const targetY = -(SCREEN_HEIGHT * 0.4 + Math.random() * SCREEN_HEIGHT * 0.25);

      return Animated.sequence([
        Animated.delay(i * 40),
        Animated.parallel([
          Animated.timing(p.translateY, {
            toValue: targetY,
            duration: 1400,
            useNativeDriver: true,
          }),
          Animated.timing(p.translateX, {
            toValue: targetX,
            duration: 1400,
            useNativeDriver: true,
          }),
          Animated.timing(p.scale, {
            toValue: 0.8 + Math.random() * 0.5,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.sequence([
            Animated.delay(800),
            Animated.timing(p.opacity, {
              toValue: 0,
              duration: 600,
              useNativeDriver: true,
            }),
          ]),
        ]),
      ]);
    });

    // Center emoji for streak milestones
    const centerAnim = type === 'streak'
      ? Animated.sequence([
          Animated.parallel([
            Animated.spring(centerScale, { toValue: 1.3, useNativeDriver: true }),
            Animated.timing(centerOpacity, { toValue: 1, duration: 200, useNativeDriver: true }),
          ]),
          Animated.spring(centerScale, { toValue: 1, useNativeDriver: true }),
          Animated.delay(800),
          Animated.timing(centerOpacity, { toValue: 0, duration: 300, useNativeDriver: true }),
        ])
      : Animated.delay(0);

    Animated.parallel([
      Animated.stagger(40, animations),
      centerAnim,
    ]).start(() => {
      centerScale.setValue(0);
      centerOpacity.setValue(0);
      onComplete();
    });
  }, [type, createParticles, centerScale, centerOpacity, onComplete]);

  if (!type) return null;

  return (
    <View style={styles.container} pointerEvents="none">
      {particlesRef.current.map((p, i) => (
        <Animated.Text
          key={i}
          style={[
            styles.particle,
            {
              left: p.startX,
              bottom: SCREEN_HEIGHT * 0.15,
              transform: [
                { translateY: p.translateY },
                { translateX: p.translateX },
                { scale: p.scale },
              ],
              opacity: p.opacity,
            },
          ]}
        >
          {p.emoji}
        </Animated.Text>
      ))}

      {type === 'streak' && (
        <Animated.Text
          style={[
            styles.centerEmoji,
            {
              transform: [{ scale: centerScale }],
              opacity: centerOpacity,
            },
          ]}
        >
          🔥
        </Animated.Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9998,
  },
  particle: {
    position: 'absolute',
    fontSize: 28,
  },
  centerEmoji: {
    position: 'absolute',
    alignSelf: 'center',
    top: SCREEN_HEIGHT * 0.35,
    fontSize: 72,
  },
});
