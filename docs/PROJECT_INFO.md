# CookMitra - Project Info

## About

CookMitra is a React Native (Expo) mobile app that helps users plan meals based on vegetables they have in their fridge. Users add vegetables (via manual input, search, or camera), and the app generates a multi-day meal plan with breakfast, lunch, and dinner using AI. Each meal comes with detailed recipes, step-by-step cooking instructions, ingredient lists, and nutrition info.

## Key Features

| Feature | Description |
|---------|-------------|
| **Fridge Management** | Add vegetables via text search, manual input, or camera scan |
| **AI Meal Planning** | Generate multi-day meal plans (1-7 days) based on available vegetables |
| **Recipe Details** | Full recipes with ingredients, step-by-step instructions, and nutrition breakdown |
| **Servings Adjuster** | Scale ingredient quantities and nutrition up/down with +/- buttons |
| **Cooking Timer** | Built-in countdown timer on recipe screen with start/pause/reset and vibration alert |
| **Recipe Ratings** | Rate recipes 1-5 stars, ratings persist and display on favorites |
| **Favorites** | Save and manage favorite recipes for quick access |
| **Meal History** | Browse previously generated meal plans |
| **Shopping List (Auto)** | Auto-generated shopping list from meal plans with copy/share support |
| **Shopping List (My List)** | Standalone shopping list tab - add, edit, delete, and check off grocery items. Persisted locally |
| **Daily Nutrition** | Summary of total calories, protein, carbs, and fat per day in meal plan |
| **Share** | Share recipes or full meal plans via system share sheet |
| **Dark Mode** | Toggle between light and dark themes, persisted across sessions |
| **Multi-Language** | English, Hindi (Hinglish), and Telugu (Tenglish) support |
| **Diet Modes** | Switch between Veg and Non-Veg meal plans |
| **Recipe Suggestions** | Time-based recipe carousel on home screen with food images from TheMealDB (Indian-prioritized) |
| **Recipe Images** | Food images from TheMealDB API displayed in recipe details and suggestion cards |
| **API-First Recipes** | Cook Now and Meal Plan try TheMealDB API first (with images), fall back to local recipes |
| **Auto-Translation** | Recipe names and ingredient names auto-translated to Hindi/Telugu via MyMemory API, cached locally |
| **Cooking Streaks** | Track consecutive days of cooking with visual streak badge on home screen. Pulse reminder when not cooked today |
| **"I Cooked This!"** | Mark dishes as cooked from recipe detail screen. Auto-triggered when completing cooking mode steps |
| **Achievement Badges** | 14 badges across 4 categories (cooking, streak, exploration, collection) with toast + celebration on unlock |
| **Daily Challenges** | Rotating daily challenges on home screen (8 challenge types) with auto-completion detection |
| **Stats Dashboard** | Full stats screen with streak hero, quick stats grid, 12-week cooking heatmap, badges grid, recent history |
| **Toast Notifications** | Animated slide-down toast system (5 types) replacing Alert.alert() for non-critical feedback |
| **Celebration Animations** | Emoji particle burst animations for milestones (18 particles, 3 themes: cook/badge/streak) |
| **Cooking Log** | Persistent log of cooked dishes (200 cap FIFO) with dish name, cuisine, ingredients, timestamp |
| **Onboarding** | 8-step walkthrough for first-time users (including streaks & badges, stats & challenges) |

## Tech Stack

- **Framework:** React Native 0.81.5 with Expo SDK 54
- **Language:** TypeScript 5.9
- **State Management:** React Context API (ThemeContext + GamificationContext) + AsyncStorage
- **Navigation:** React Navigation 7 (Native Stack + Bottom Tabs)
- **AI Backend:** Custom backend server (called via REST API from the app)

---

## Packages & Usage

### Core

| Package | Version | Used In | Purpose |
|---------|---------|---------|---------|
| `react` | 19.1.0 | All files | Core React library |
| `react-native` | 0.81.5 | All screens & components | UI framework (View, Text, FlatList, TouchableOpacity, Share, Vibration, Alert, etc.) |
| `expo` | ~54.0.33 | `index.ts` | App entry point via `registerRootComponent` |
| `typescript` | ~5.9.2 | Entire project (dev) | Static type checking |
| `@types/react` | ~19.1.0 | Entire project (dev) | TypeScript definitions for React |

### Navigation

| Package | Version | Used In | Purpose |
|---------|---------|---------|---------|
| `@react-navigation/native` | ^7.1.28 | `AppNavigator.tsx`, `HomeScreen`, `FavoritesScreen`, `HistoryScreen`, `SettingsScreen` | Navigation container, `useNavigation`, `useFocusEffect` hooks |
| `@react-navigation/native-stack` | ^7.13.0 | `AppNavigator.tsx`, `CameraScreen`, `FavoritesScreen`, `MealPlanScreen`, `WelcomeScreen`, `RecipeDetailScreen` | Stack-based screen navigation with typed `NativeStackNavigationProp` |
| `@react-navigation/bottom-tabs` | ^7.14.0 | `AppNavigator.tsx` | Bottom tab navigator for Home, Favorites, Shopping, and History tabs |
| `react-native-screens` | ~4.16.0 | (peer dependency) | Native screen containers for navigation performance |
| `react-native-safe-area-context` | ^5.6.2 | `App.tsx`, `AppNavigator.tsx` | `SafeAreaProvider` and `useSafeAreaInsets` for device notch/home bar handling |

### Storage

| Package | Version | Used In | Purpose |
|---------|---------|---------|---------|
| `@react-native-async-storage/async-storage` | ^2.2.0 | `storage.ts`, `language.ts` | Persistent key-value storage for user name, favorites, history, ratings, dark mode preference, onboarding status, diet mode, and language setting |

### Expo Modules

| Package | Version | Used In | Purpose |
|---------|---------|---------|---------|
| `expo-status-bar` | ~3.0.9 | `App.tsx` | Controls status bar appearance (light/dark based on theme) |
| `expo-image-picker` | ^17.0.10 | `CameraScreen.tsx` | Camera access and photo library for scanning vegetables |
| `expo-clipboard` | ^8.0.8 | `ShoppingListScreen.tsx` | Copy shopping list text to clipboard |
| `expo-camera` | ^17.0.10 | (installed, not directly imported) | Peer dependency for expo-image-picker camera functionality |
| `expo-sharing` | ^14.0.8 | (installed, not directly imported) | Available for native sharing; app uses RN's built-in `Share` API instead |

---

## Project Structure

```
CookMitra/
├── App.tsx                          # Root component (Providers + Toast + CelebrationOverlay)
├── index.ts                         # Entry point (registerRootComponent)
├── package.json
├── tsconfig.json
└── src/
    ├── navigation/
    │   └── AppNavigator.tsx         # Stack + Bottom Tab navigators
    ├── screens/
    │   ├── WelcomeScreen.tsx        # 4-step onboarding (name → language → pantry → cuisine)
    │   ├── HomeScreen.tsx           # Fridge management + meal plan + streak badge + daily challenge
    │   ├── CameraScreen.tsx         # Camera/photo vegetable scanning
    │   ├── MealPlanScreen.tsx       # Day-by-day meal plan with nutrition summary
    │   ├── RecipeDetailScreen.tsx   # Full recipe with timer, ratings, servings, "I Cooked This!"
    │   ├── ShoppingListScreen.tsx   # Auto-generated shopping list (from meal plan)
    │   ├── MyShoppingListScreen.tsx # Standalone shopping list tab (add/edit/delete/check)
    │   ├── FavoritesScreen.tsx      # Saved favorite recipes
    │   ├── HistoryScreen.tsx        # Past meal plan history
    │   ├── SettingsScreen.tsx       # Name, language, dark mode, cooking stats link
    │   └── StatsScreen.tsx          # Cooking stats dashboard (streaks, badges, calendar, history)
    ├── components/
    │   ├── AppLogo.tsx              # Brand logo
    │   ├── CelebrationOverlay.tsx   # Emoji particle burst animation (cook/badge/streak)
    │   ├── CookingCalendar.tsx      # GitHub-style 12-week cooking heatmap
    │   ├── CookingTimer.tsx         # Countdown timer with progress bar
    │   ├── DaySelector.tsx          # Day tabs for meal plan
    │   ├── MealCard.tsx             # Individual meal card (breakfast/lunch/dinner)
    │   ├── NutritionBadge.tsx       # Nutrition info display (calories, protein, etc.)
    │   ├── OnboardingOverlay.tsx    # 8-step first-time walkthrough modal
    │   ├── StarRating.tsx           # 1-5 star rating component
    │   ├── StreakBadge.tsx           # Cooking streak pill with pulse animation
    │   ├── SuggestionCarousel.tsx   # Time-based recipe suggestion carousel with food images
    │   ├── Toast.tsx                # Slide-down toast notification (5 types)
    │   └── VeggieChip.tsx           # Vegetable tag chip
    ├── contexts/
    │   ├── ThemeContext.tsx          # Dark mode + diet mode state (React Context)
    │   └── GamificationContext.tsx   # Streaks, badges, cooking log, toasts, celebrations
    ├── services/
    │   ├── badgeDefinitions.ts      # 14 achievement badge definitions with unlock conditions
    │   ├── challengeEngine.ts       # Daily challenge pool + deterministic selection
    │   ├── claudeApi.ts             # Backend API calls (legacy, not actively used)
    │   ├── gamificationStorage.ts   # AsyncStorage CRUD for cooking log, streaks, badges
    │   ├── mealdbCache.ts           # TheMealDB API response caching (filter, lookup, suggestions)
    │   ├── mealEngine.ts            # Hybrid meal generation engine (API-first + local fallback)
    │   ├── storage.ts               # AsyncStorage CRUD (favorites, history, ratings, etc.)
    │   ├── themealdbApi.ts          # TheMealDB free API integration (search, filter, lookup)
    │   └── translationService.ts    # MyMemory API translation with local caching
    ├── data/
    │   └── recipeDatabase.ts        # 46 local recipes with full nutrition data
    └── utils/
        ├── types.ts                 # TypeScript types (Recipe, MealPlan, Navigation params)
        ├── theme.ts                 # Colors (light/dark, veg/nonveg), fonts, spacing
        ├── translations.ts          # i18n strings (English, Hindi, Telugu) — ~60 gamification keys
        ├── language.ts              # Language state management + persistence
        ├── mealdbAdapter.ts         # TheMealDB → local Recipe format converter
        ├── promptBuilder.ts         # AI prompt templates for meal plan generation
        └── quantityParser.ts        # Ingredient quantity scaling (fractions, ranges)
```

---

## Storage Keys

| Key | Type | Purpose |
|-----|------|---------|
| `rahulskitchen_username` | `string` | User's display name |
| `rahulskitchen_favorites` | `Recipe[]` | Saved favorite recipes |
| `rahulskitchen_history` | `MealPlan[]` | Past generated meal plans |
| `rahulskitchen_ratings` | `Record<string, number>` | Recipe star ratings (1-5) |
| `rahulskitchen_dark_mode` | `"true" \| "false"` | Dark mode preference |
| `rahulskitchen_diet_mode` | `"veg" \| "nonveg"` | Diet mode preference |
| `rahulskitchen_language` | `"en" \| "hi" \| "te"` | Selected language |
| `rahulskitchen_onboarding` | `"true"` | Whether onboarding was completed |
| `rahulskitchen_my_shopping` | `MyShoppingItem[]` | User's personal shopping list items |
| `rahulskitchen_mealdb_filter_cache` | `Record<string, CacheEntry>` | TheMealDB ingredient filter results (24h TTL) |
| `rahulskitchen_mealdb_lookup_cache` | `Record<string, CacheEntry>` | TheMealDB full meal details (7 day TTL) |
| `rahulskitchen_mealdb_suggestions_cache` | `Record<string, CacheEntry>` | TheMealDB suggestion carousel data (4h TTL) |
| `rahulskitchen_translation_cache` | `Record<string, Record<string, string>>` | Auto-translated recipe/ingredient names (permanent cache) |
| `rahulskitchen_cooking_log` | `CookingLogEntry[]` | Cooking history log (200 entries max FIFO) |
| `rahulskitchen_streak_data` | `StreakData` | Current streak, best streak, last cooked date |
| `rahulskitchen_badges` | `string[]` | IDs of unlocked achievement badges |
| `rahulskitchen_daily_challenge` | `DailyChallengeState` | Today's daily challenge state |
