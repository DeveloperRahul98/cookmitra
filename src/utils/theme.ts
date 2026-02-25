export const COLORS = {
  primary: '#D4652E',
  primaryLight: '#E8834F',
  primaryDark: '#B84A1C',
  accent: '#F5A623',
  accentLight: '#FFC94D',
  background: '#FAFAFA',
  surface: '#FFFFFF',
  text: '#212121',
  textSecondary: '#757575',
  textLight: '#FFFFFF',
  border: '#E0E0E0',
  error: '#D32F2F',
  success: '#388E3C',
  breakfast: '#FF7043',
  lunch: '#66BB6A',
  dinner: '#5C6BC0',
  chipBackground: '#FFF3E0',
  chipText: '#D4652E',
  cardShadow: '#000000',
};

export const COLORS_NONVEG = {
  primary: '#D4652E',
  primaryLight: '#E8834F',
  primaryDark: '#B84A1C',
  accent: '#F5A623',
  accentLight: '#FFC94D',
  background: '#FAFAFA',
  surface: '#FFFFFF',
  text: '#212121',
  textSecondary: '#757575',
  textLight: '#FFFFFF',
  border: '#E0E0E0',
  error: '#D32F2F',
  success: '#388E3C',
  breakfast: '#FF7043',
  lunch: '#E53935',
  dinner: '#5C6BC0',
  chipBackground: '#FFEBEE',
  chipText: '#C62828',
  cardShadow: '#000000',
};

export const COLORS_DARK = {
  primary: '#E8834F',
  primaryLight: '#F0A070',
  primaryDark: '#D4652E',
  accent: '#FFC94D',
  accentLight: '#FFD970',
  background: '#121212',
  surface: '#1E1E1E',
  text: '#E0E0E0',
  textSecondary: '#9E9E9E',
  textLight: '#FFFFFF',
  border: '#333333',
  error: '#EF5350',
  success: '#66BB6A',
  breakfast: '#FF8A65',
  lunch: '#81C784',
  dinner: '#7986CB',
  chipBackground: '#3A2518',
  chipText: '#F0A070',
  cardShadow: '#000000',
};

export const COLORS_NONVEG_DARK = {
  primary: '#E8834F',
  primaryLight: '#F0A070',
  primaryDark: '#D4652E',
  accent: '#FFC94D',
  accentLight: '#FFD970',
  background: '#121212',
  surface: '#1E1E1E',
  text: '#E0E0E0',
  textSecondary: '#9E9E9E',
  textLight: '#FFFFFF',
  border: '#333333',
  error: '#EF5350',
  success: '#66BB6A',
  breakfast: '#FF8A65',
  lunch: '#EF5350',
  dinner: '#7986CB',
  chipBackground: '#3A1B1B',
  chipText: '#EF5350',
  cardShadow: '#000000',
};

export function getColors(dietMode: 'veg' | 'nonveg', isDark: boolean = false) {
  if (isDark) {
    return dietMode === 'nonveg' ? COLORS_NONVEG_DARK : COLORS_DARK;
  }
  return dietMode === 'nonveg' ? COLORS_NONVEG : COLORS;
}

export const FONTS = {
  regular: 'System',
  bold: 'System',
  sizes: {
    xs: 12,
    sm: 14,
    md: 16,
    lg: 18,
    xl: 22,
    xxl: 28,
    title: 32,
  },
};

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
};

export const BORDER_RADIUS = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 50,
};
