import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AppNavigator from './src/navigation/AppNavigator';
import { ThemeProvider, useTheme } from './src/contexts/ThemeContext';
import { GamificationProvider, useGamification } from './src/contexts/GamificationContext';
import Toast from './src/components/Toast';
import CelebrationOverlay from './src/components/CelebrationOverlay';

function AppContent() {
  const { isDarkMode } = useTheme();
  const { currentToast, dismissToast, celebrationType, clearCelebration } = useGamification();
  return (
    <>
      <StatusBar style={isDarkMode ? 'light' : 'dark'} />
      <AppNavigator />
      <Toast toast={currentToast} onDismiss={dismissToast} />
      <CelebrationOverlay type={celebrationType} onComplete={clearCelebration} />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <GamificationProvider>
          <AppContent />
        </GamificationProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
