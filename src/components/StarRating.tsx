import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';

interface StarRatingProps {
  rating: number;
  onRate?: (rating: number) => void;
  size?: number;
  color?: string;
}

export default function StarRating({ rating, onRate, size = 24, color = '#FFB300' }: StarRatingProps) {
  const stars = [1, 2, 3, 4, 5];

  return (
    <View style={styles.container}>
      {stars.map((star) => {
        const filled = star <= rating;
        const starElement = (
          <Text style={[styles.star, { fontSize: size, color: filled ? color : '#D0D0D0' }]}>
            {filled ? '★' : '☆'}
          </Text>
        );

        if (onRate) {
          return (
            <TouchableOpacity key={star} onPress={() => onRate(star)} activeOpacity={0.6}>
              {starElement}
            </TouchableOpacity>
          );
        }

        return <View key={star}>{starElement}</View>;
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 2,
  },
  star: {
    textAlign: 'center',
  },
});
