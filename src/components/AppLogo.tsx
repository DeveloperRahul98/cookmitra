import React from 'react';
import { View, Image, Text, StyleSheet } from 'react-native';

type AppLogoProps = {
  size?: number;
  showText?: boolean;
};

export default function AppLogo({ size = 80, showText = false }: AppLogoProps) {
  return (
    <View style={styles.container}>
      <Image
        source={require('../../assets/logo.png')}
        style={{ width: size, height: size }}
        resizeMode="contain"
      />
      {showText && (
        <Text style={[styles.logoText, { fontSize: size * 0.22 }]}>CookMitra</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
  },
  logoText: {
    fontWeight: '800',
    color: '#D4652E',
    marginTop: 8,
  },
});
