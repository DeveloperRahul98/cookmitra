import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getColors } from '../utils/theme';
import { getDarkMode, saveDarkMode, getDietMode, saveDietMode, DietMode } from '../services/storage';

type ColorsType = ReturnType<typeof getColors>;

type ThemeContextType = {
  colors: ColorsType;
  isDarkMode: boolean;
  toggleDarkMode: () => void;
  dietMode: DietMode;
  setDietModeValue: (mode: DietMode) => void;
};

const ThemeContext = createContext<ThemeContextType>({
  colors: getColors('veg', false),
  isDarkMode: false,
  toggleDarkMode: () => {},
  dietMode: 'veg',
  setDietModeValue: () => {},
});

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [dietMode, setDietMode] = useState<DietMode>('veg');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      const [dark, diet] = await Promise.all([getDarkMode(), getDietMode()]);
      setIsDarkMode(dark);
      setDietMode(diet);
      setLoaded(true);
    })();
  }, []);

  const toggleDarkMode = useCallback(() => {
    setIsDarkMode(prev => {
      const next = !prev;
      saveDarkMode(next);
      return next;
    });
  }, []);

  const setDietModeValue = useCallback((mode: DietMode) => {
    setDietMode(mode);
    saveDietMode(mode);
  }, []);

  const colors = getColors(dietMode, isDarkMode);

  if (!loaded) return null;

  return (
    <ThemeContext.Provider value={{ colors, isDarkMode, toggleDarkMode, dietMode, setDietModeValue }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
