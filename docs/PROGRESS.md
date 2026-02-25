# CookMitra - Development Progress

This document tracks what has been built in each screen, what works, and what each component does.

---

## Project Structure

```
CookMitra/
  App.tsx                          -- App entry point (providers + root overlays)
  src/
    navigation/AppNavigator.tsx    -- All navigation (bottom tabs + stack)
    screens/                       -- 11 screens (details below)
    components/                    -- 10 reusable components
    contexts/                      -- ThemeContext + GamificationContext
    services/                      -- Storage, meal engine, gamification, APIs
    utils/                         -- Types, theme, veggie data, recipe database
  backend/                         -- Express server (legacy, not required)
```

---

## Screens

### 1. WelcomeScreen (`src/screens/WelcomeScreen.tsx`) - UPDATED
**Purpose:** First-time user onboarding — 4-step flow: name → language → pantry → cuisine.

**What's built:**
- **Step 1 (Name):** Full-screen green-themed page with app logo, tagline, name input field, and feature preview grid (8 features including streaks, badges, stats, daily challenges)
- **Step 2 (Language):** Language selector with 3 options (English, Hindi, Telugu) with emoji flags and preview text
- **Step 3 (Pantry):** Toggleable chip grid of pantry staples with checkmark visual feedback
- **Step 4 (Cuisine):** Cuisine preference selector with emoji-tagged chips
- Step indicator dots showing progress through 4 steps
- KeyboardAvoidingView for iOS keyboard handling

**What works:**
- Name capture and persistent storage
- Language selection with immediate app-wide effect
- Pantry staples and cuisine preferences saved to AsyncStorage
- Conditional display: only shown on first launch (or when no name is stored)
- Feature preview includes gamification features (streaks, badges, stats, daily challenges)

---

### 2. HomeScreen (`src/screens/HomeScreen.tsx`) - UPDATED
**Purpose:** Main screen - manage fridge vegetables, generate meal plans, and view gamification status.

**What's built:**
- **Green header** with time-based greeting ("Good Morning/Afternoon/Evening, {name}") + tagline
  - Rounded bottom corners for modern look
  - User name loaded from AsyncStorage
  - **Streak Badge** — compact `🔥 X day streak` pill with pulse animation reminder. Tapping navigates to Stats screen
- **Daily Challenge Card** — bordered card between SuggestionCarousel and My Fridge showing today's challenge with emoji, title, description, and completion status (✅ or "Go!")
- **My Fridge section** - displays all added vegetables as green selected chips with remove (x) buttons
- Empty state with icon + instruction text when fridge is empty
- **"Add from Photo" button** - navigates to CameraScreen for photo reference + manual veggie selection
- **Add Vegetables section** - collapsible panel with searchable vegetable list
  - Search bar filters veggies by English or Hindi name (e.g., "palak" finds Spinach)
  - Free-text entry with "Add" button for custom/unlisted vegetables
  - Vegetables grouped by category: Leafy Greens, Root Vegetables, Gourds, Cruciferous, Beans & Peas, Other
  - Tap a veggie chip to toggle it in/out of the fridge
- **Plan Duration picker** - choose 1, 2, 3, 5, or 7 days
- **Generate Meal Plan button** - orange CTA that navigates to MealPlanScreen with selected veggies + days
  - Disabled (greyed out) when fridge is empty
  - Shows alert if tapped with no veggies
- All fridge data **persists** via AsyncStorage (survives app restart)

**What works:**
- Personalized greeting with stored user name
- Streak badge with navigation to Stats screen
- Daily challenge card with auto-completion check
- Add/remove vegetables (tap to toggle, x to remove)
- Search filtering (English + Hindi names)
- Custom veggie text entry
- Persistent fridge storage (AsyncStorage)
- Navigation to Camera and MealPlan screens
- Plan duration selection
- **Suggestion Carousel** — time-based recipe cards with food images (Indian-prioritized)
- **Cook Now** — API-first quick meal with loading state and recipe images
- **Keyboard-aware search** — auto-scrolls to keep search results visible above keyboard

---

### 3. CameraScreen (`src/screens/CameraScreen.tsx`) - REDESIGNED
**Purpose:** Take a photo as visual reference, then manually select vegetables from a categorized checklist.

**What's built (no API required):**
- **Step 1: Photo Reference**
  - Image preview area with placeholder state
  - "Take Photo" button - opens device camera
  - "Choose from Gallery" button - opens photo library
  - Camera/gallery permission handling with alerts
- **Step 2: Manual Vegetable Selection**
  - Full categorized vegetable checklist (Leafy Greens, Root Veggies, Gourds, etc.)
  - Each vegetable shown with emoji, name, and checkbox
  - Selected count badge showing "X selected"
- **"Add X Vegetables to Fridge" button** - merges selected veggies into fridge and navigates back
- Two-step flow: photo acts as reference while user selects veggies manually

**What works:**
- Camera capture and gallery picking (via expo-image-picker)
- Image preview display
- Manual vegetable selection from categorized list
- Merges selected veggies into fridge storage (deduplicates)
- Works fully offline (no API needed)

---

### 4. MealPlanScreen (`src/screens/MealPlanScreen.tsx`)
**Purpose:** Displays locally-generated meal plan with Breakfast/Lunch/Dinner for selected days.

**What's built:**
- **Green header** with plan summary ("X days, Y vegetables") + meal emoji badge
  - Rounded bottom corners matching app design
- **DaySelector** - horizontal scrollable day tabs (only shown for multi-day plans)
- **Day title row** with meal count indicator
- **MealCard** for each meal showing:
  - Color-coded type indicator bar (orange=breakfast, green=lunch, indigo=dinner)
  - Meal type icon + label
  - Dish name, description, cook time, difficulty badge
  - "View Recipe" link
- Loading state with chef emoji, spinner, and veggie preview
- Error state with retry button
- **Swap meal** - long-press any meal card to swap just that dish
  - Shows "Finding alternative..." placeholder while swapping
- **Regenerate Entire Plan** button to get a completely new plan
- **Tip banner** with lightbulb icon explaining the long-press swap feature
- Auto-saves generated plans to history (AsyncStorage)

**What works:**
- Uses local recipe database + matching engine (no API needed)
- Smart recipe scoring: required veggies (10 pts), optional veggies (5 pts), versatility (3 pts)
- Day tab switching for multi-day plans
- Navigate to RecipeDetailScreen on meal card tap
- Long-press to swap individual meals
- Full plan regeneration
- Auto-save to history
- Error handling + retry

---

### 5. RecipeDetailScreen (`src/screens/RecipeDetailScreen.tsx`) - UPDATED
**Purpose:** Full recipe view for a selected dish with ingredients, steps, nutrition, and cooking completion tracking.

**What's built:**
- **Green header** with rounded bottom corners:
  - Dish name in white
  - Difficulty badge with color-coded dot (green=Easy, orange=Medium, red=Hard)
  - Description text
  - Favorite toggle button (heart icon in circular badge)
  - Meta info row (prep time, cook time, servings) with translucent background
- **NutritionBadge component** - visual display of calories, protein, carbs, fat, fiber
- **Ingredients section** split into two groups:
  - "From Your Fridge" (green dot) - vegetables the user had
  - "Pantry Staples" (orange dot) - spices, oil, dal, etc.
  - Each ingredient shows name + quantity
- **Missing Items section** — shows ingredients not in user's pantry with checkboxes. Stacked "Add to Pantry" and "Add to Shopping List" buttons (full-width, vertical layout)
- **Instructions section** — numbered step-by-step with green circle step numbers. Full-width "Start Cooking" button below section title
- **"I Cooked This!" button** — prominent button between steps and footer. Shows `👨‍🍳 I Cooked This!` (primary) or `✅ Cooked Today` (success, disabled). Logs to cooking log, triggers streak/badge checks, shows toast + celebration
- **Cooking Mode** — full-screen step-by-step overlay. Auto-triggers `markAsCooked` when user completes all steps
- **"Happy cooking!" footer** with chef emoji
- Loading state with cooking emoji while recipe loads
- Error state with retry

**What works:**
- Hybrid data: TheMealDB API (with food images) + local recipe database
- Displays all recipe details (ingredients, steps, nutrition, timing)
- **Food images** from TheMealDB shown at top of recipe for API-sourced recipes
- Ingredients color-coded by source (fridge vs pantry)
- Save/remove from favorites (persisted, including source metadata for MealDB recipes)
- Favorite status check on load
- Difficulty level color coding
- **Mark as Cooked** — logs dish to cooking log, updates streak, checks badges
- **Cooking Mode auto-trigger** — completing all steps auto-marks dish as cooked

---

### 6. ShoppingListScreen (`src/screens/ShoppingListScreen.tsx`)
**Purpose:** Shows ingredients needed that are NOT in the user's fridge.

**What's built:**
- Header with remaining item count
- **Share button** - shares list via native share sheet (WhatsApp, etc.)
- **Copy button** - copies formatted list to clipboard
- Items grouped by category: Spices, Dairy, Grains & Lentils, Other
- **Checkbox toggle** - tap to mark items as purchased (strikethrough + dimmed)
- Empty state ("All Set!") when no shopping needed

**What works:**
- Category-grouped display
- Purchase toggling with visual feedback
- Share via native share sheet
- Copy to clipboard (expo-clipboard)
- Empty state handling

**Note:** This screen receives items as route params. Currently not connected as a route in navigation - will be wired when shopping list generation is added to meal plan flow.

---

### 7. MyShoppingListScreen (`src/screens/MyShoppingListScreen.tsx`) - NEW
**Purpose:** Standalone personal shopping list accessible as a bottom tab. Users can manage their own grocery shopping items independently from meal plans.

**What's built:**
- **Terracotta header** with title + item count summary ("X of Y done")
- **Add item input** with text field + "+" button
  - Placeholder hints (milk, rice, tomatoes) in all 3 languages
  - Submit on Enter key or tap + button
- **Item list** with unchecked items first, checked items below:
  - **Checkbox toggle** - tap to check/uncheck items (checked items get strikethrough)
  - **Inline edit** - tap item name to edit it in place
  - **Delete button** (✕) with confirmation dialog
- **Clear checked items** button at bottom to bulk-remove purchased items
- **Empty state** with shopping cart emoji + instructions
- Full multi-language support (English, Hindi, Telugu)
- All items **persist** via AsyncStorage (survives app restart)

**What works:**
- Add new shopping items with text input
- Toggle items as checked/unchecked with visual strikethrough
- Tap item name to edit inline
- Delete individual items with confirmation
- Bulk clear all checked items
- Persistent storage (AsyncStorage)
- Keyboard handling (KeyboardAvoidingView on iOS)
- Auto-refreshes on screen focus

---

### 8. FavoritesScreen (`src/screens/FavoritesScreen.tsx`) - UPDATED
**Purpose:** Shows all saved favorite recipes with navigation to full recipe detail.

**What's built:**
- **Green header** with favorite count + heart emoji badge
  - Rounded bottom corners matching app design
- **Tappable recipe cards** with orange left accent border showing:
  - Dish name with heart icon (tap to remove from favorites)
  - Description (2-line truncated)
  - Meta row: cook time, servings, difficulty
  - Nutrition summary: calories, protein, carbs
  - **"View full recipe" link** with arrow - tapping card navigates to RecipeDetailScreen
- **Remove confirmation** - alert dialog before removing a favorite
- Empty state with instructions on how to save favorites
- Auto-refreshes on screen focus

**What works:**
- Loads favorites from AsyncStorage on each focus
- **Navigate to RecipeDetailScreen** when tapping any recipe card
- Remove with confirmation dialog (heart icon)
- Displays nutrition summary per recipe
- Empty state when no favorites saved

---

### 9. HistoryScreen (`src/screens/HistoryScreen.tsx`) - UPDATED
**Purpose:** Shows all previously generated meal plans.

**What's built:**
- **Green header** with plan count + scroll emoji badge
  - Rounded bottom corners matching app design
- **Plan cards** with green left accent border showing:
  - Formatted date + time (e.g., "20 Feb 2026, 02:30 PM")
  - Plan metadata (X days, Y veggies)
  - Vegetables used (single-line, truncated)
  - Dish name pills (up to 4 shown + "more" counter)
  - Delete button (trash icon) with confirmation
- Empty state with instructions to generate first plan
- Auto-refreshes on screen focus

**What works:**
- Loads history from AsyncStorage on each focus
- Delete with confirmation dialog
- Shows preview of dishes in each plan
- Keeps last 20 plans (auto-trims older ones)
- Empty state handling

---

### 10. StatsScreen (`src/screens/StatsScreen.tsx`) - NEW
**Purpose:** Full cooking stats dashboard with streak info, badges, calendar, and history.

**What's built:**
- **Streak Hero** — large primary-colored section showing current streak number with flame emoji, best streak, and today's status
- **Quick Stats Grid** — 2x2 card grid: Total Cooked, Unique Dishes, Days Active, Top Cuisine
- **Cooking Calendar** — GitHub-style 12-week heatmap via `CookingCalendar` component
- **Badges Section** — grid of all 14 badges, unlocked show emoji+name, locked show 🔒. Tap any badge for description toast
- **Recently Cooked** — last 5 entries from cooking log with dish name, cuisine, date/time
- **Empty state** — shown when no meals have been cooked yet (📊 emoji + prompt)
- Accessible via streak badge on HomeScreen or "Cooking Stats" link in Settings

**What works:**
- All stats computed from `GamificationContext` (cookingLog, streaks, badges)
- Badge tap shows description via toast system
- Responsive layout with themed colors

---

### 11. SettingsScreen (`src/screens/SettingsScreen.tsx`) - UPDATED
**What changed:**
- Added "Cooking Stats" navigation link at top of settings (📊 emoji, title, subtitle, arrow)
- Tapping navigates to Stats screen

---

## Reusable Components

### VeggieChip (`src/components/VeggieChip.tsx`)
- Pill/tag component for displaying vegetables
- States: default (light green) and selected (dark green filled)
- Optional emoji prefix, optional remove (x) button
- Used in: HomeScreen, CameraScreen

### MealCard (`src/components/MealCard.tsx`)
- Card displaying one meal slot (breakfast/lunch/dinner)
- Color-coded left border by meal type
- Shows dish name, description, cook time, difficulty, "View Recipe" link
- Supports onPress (navigate) and onLongPress (swap)
- Used in: MealPlanScreen

### NutritionBadge (`src/components/NutritionBadge.tsx`)
- Displays nutritional breakdown: Calories, Protein, Carbs, Fat, Fiber
- Each nutrient has a colored dot indicator
- Includes disclaimer about estimated values
- Used in: RecipeDetailScreen

### DaySelector (`src/components/DaySelector.tsx`)
- Horizontal scrollable day tabs for multi-day meal plans
- Active tab: green filled, inactive: white with border
- Shows "Day" label + number
- Used in: MealPlanScreen

### OnboardingOverlay (`src/components/OnboardingOverlay.tsx`) - UPDATED
- 8-step tutorial modal shown to first-time users after welcome flow
- Steps: Add Veggies → Browse Suggestions → Generate Meals → Cook & Enjoy → Shopping → Streaks & Badges → Stats & Challenges → Favorites & More
- Skip button, dot indicator, Next/Done buttons, emoji per step
- Modal with semi-transparent overlay, fully i18n-enabled (en/hi/te)
- Used in: HomeScreen (shown once on first launch)

### SuggestionCarousel (`src/components/SuggestionCarousel.tsx`) - NEW
- Horizontal scrolling carousel of recipe cards with food images from TheMealDB
- Time-based suggestions: breakfast (morning), lunch (afternoon), dinner (evening)
- Indian recipes prioritized (~7 Indian + ~3 international for variety)
- Each card shows: food thumbnail, dish name overlay with dark gradient, meal-type colored top border
- On tap: fetches full recipe from TheMealDB, converts to app format, navigates to RecipeDetail
- Loading skeleton cards while fetching, silently hidden on API failure
- Cached for 4 hours via AsyncStorage
- Props: `dietMode` ('veg' | 'nonveg')
- Used in: HomeScreen (between header and My Fridge section)

### Toast (`src/components/Toast.tsx`) - NEW
- Slide-down notification at top of screen (absolute positioned, z-index 9999)
- Animated with `Animated.timing` (translateY + opacity), `useNativeDriver: true`
- 5 types with colored left border: success (green), badge (amber), streak (orange), info (indigo), error (red)
- Auto-dismiss after 2500ms
- Respects safe area insets
- Rendered once at root in App.tsx, triggered via `GamificationContext.showToast()`
- Used in: App.tsx (root level)

### CelebrationOverlay (`src/components/CelebrationOverlay.tsx`) - NEW
- Full-screen transparent overlay for emoji particle burst animations
- 18 particles using `Animated.stagger(40, ...)` with parallel translateY, translateX, opacity, scale
- 3 emoji sets: cook (`🎉🍳👨‍🍳✨🔥⭐`), badge (`🏆🎖️🌟✨💫🎊`), streak (`🔥💪⚡✨🌟🔥`)
- Streak type includes center-screen scaled emoji with `Animated.spring`
- `pointerEvents="none"` so it doesn't block touch
- Used in: App.tsx (root level)

### StreakBadge (`src/components/StreakBadge.tsx`) - NEW
- Compact pill widget showing `🔥 X day streak`
- Pulse animation (Animated.loop on opacity 0.5→1) when user hasn't cooked today
- Conditional hint text: "Cook today to keep your streak!"
- Tapping navigates to Stats screen
- Used in: HomeScreen (header section)

### CookingCalendar (`src/components/CookingCalendar.tsx`) - NEW
- GitHub-style 12-week (84 days) cooking heatmap
- 7 rows (Mon-Sun) x 12 columns, 14x14px cells with 3px gap
- Color intensity: 0=border, 1=primary@55%, 2=primary@AA%, 3+=primary@100%
- Month labels above columns, legend row at bottom
- Used in: StatsScreen

---

## Contexts

### ThemeContext (`src/contexts/ThemeContext.tsx`)
- Dark mode toggle + diet mode (veg/nonveg) state
- Provides: `colors`, `isDarkMode`, `toggleDarkMode`, `dietMode`, `setDietMode`

### GamificationContext (`src/contexts/GamificationContext.tsx`) - NEW
- Central gamification state for entire app
- Provides: `currentStreak`, `bestStreak`, `cookedToday`, `totalMealsCooked`, `cookingLog`, `unlockedBadges`
- Key action: `markAsCooked(dishName, cuisine?, ingredients?)` — logs entry, updates streak, checks badges, fires toasts + celebrations
- Toast queue: `showToast(data)`, `dismissToast`, `currentToast` with 400ms stagger
- Celebration: `triggerCelebration(type)`, `clearCelebration`, `celebrationType`
- Streak milestones at [3, 5, 7, 10, 25, 50, 100] trigger celebration animation
- Badge checks run after every `markAsCooked` call

---

## Services

### storage.ts (`src/services/storage.ts`)
- **getUserName / saveUserName** - persist user's name (for welcome flow)
- **getFridgeItems / saveFridgeItems** - persist vegetable list
- **getFavoriteRecipes / addFavoriteRecipe / removeFavoriteRecipe / isFavorite** - manage favorites
- **getMealPlanHistory / saveMealPlanToHistory / deleteMealPlanFromHistory** - manage history (max 20)
- **clearAllData** - wipe all stored data
- All data stored via AsyncStorage (local, offline-available)

### mealEngine.ts (`src/services/mealEngine.ts`) - UPDATED
- **generateLocalMealPlan(vegetables, days)** - generates a complete meal plan using local recipe database
- **generateHybridQuickMeal(vegetables, dietMode)** - API-first quick meal: tries TheMealDB first (with images), falls back to local
- **generateHybridMealPlan(vegetables, days, dietMode)** - API-first meal plan: builds plan from TheMealDB recipes first, fills remaining with local
- **getLocalRecipe(dishName, vegetables)** - retrieves full recipe details for a dish
- **swapLocalMeal(mealType, currentDish, vegetables, existingDishes)** - finds an alternative dish
- Uses scoring algorithm: required veggies = 10 pts, optional veggies = 5 pts, versatility = 3 pts base
- Hybrid mode: API-first for recipe images, local fallback for offline support

### recipeDatabase.ts (`src/utils/recipeDatabase.ts`) - NEW
- 30+ Indian vegetarian recipes with full details
- Each recipe includes: ingredients, steps, nutrition, cook times, difficulty
- Recipes tagged with meal types (breakfast/lunch/dinner), required and optional veggies
- Covers a variety of Indian cuisine: North Indian, South Indian, snacks, curries, rice dishes

### themealdbApi.ts (`src/services/themealdbApi.ts`) - NEW
- Free TheMealDB API integration (no API key required)
- **filterByIngredient(ingredient)** - search meals by ingredient name
- **filterByCategory(category)** - search meals by category (Vegetarian, Breakfast, etc.)
- **getIndianMeals()** - fetch all Indian cuisine meals
- **getMealById(id)** - full meal lookup with ingredients and instructions
- **searchByIngredients(fridgeItems)** - multi-ingredient search with scoring and concurrency limiter
- Ingredient name mapping: app veggie names → TheMealDB names (e.g., "Eggplant" → "Aubergine")
- Built-in 5-second timeout via AbortController

### mealdbCache.ts (`src/services/mealdbCache.ts`) - NEW
- Three-tier caching for TheMealDB API responses:
  - **Filter cache** (24h TTL) — ingredient → meal list, max 50 entries
  - **Lookup cache** (7 day TTL) — meal ID → full meal details, max 100 entries
  - **Suggestions cache** (4h TTL) — category-based suggestions for carousel
- Auto-eviction of oldest entries when limits exceeded
- **clearMealDBCache()** — clears all three caches

### mealdbAdapter.ts (`src/utils/mealdbAdapter.ts`) - NEW
- Converts TheMealDB API response format to app's local Recipe format
- Extracts up to 20 ingredient/measure pairs from the flat API response
- Parses cook time from instructions, estimates difficulty
- Generates approximate nutrition values based on category

### translationService.ts (`src/services/translationService.ts`) - NEW
- Free MyMemory Translation API integration (no API key required)
- **translateText(text, targetLang)** - translate a single string to Hindi or Telugu
- **translateBatch(texts, targetLang)** - translate multiple strings with concurrency limit (3 parallel)
- Translations cached in AsyncStorage — each string translated only once
- In-memory cache for instant re-reads within a session
- 5-second timeout, graceful fallback to original text on failure
- Used in: SuggestionCarousel (recipe names), RecipeDetailScreen (dish name, ingredient names)

### gamificationStorage.ts (`src/services/gamificationStorage.ts`) - NEW
- AsyncStorage CRUD for cooking log, streaks, badges, daily challenge state
- Data types: `CookingLogEntry`, `StreakData`, `DailyChallengeState`
- Functions: `getCookingLog`, `addCookingLogEntry` (cap 200 FIFO), `getStreakData`, `saveStreakData`, `getUnlockedBadges`, `unlockBadge`, `getDailyChallengeState`, `saveDailyChallengeState`, `getTodayKey`, `getYesterdayKey`
- Cooking log entries include: id, dishName, cookedAt (ISO), dateKey (YYYY-MM-DD), cuisine, ingredients

### badgeDefinitions.ts (`src/services/badgeDefinitions.ts`) - NEW
- 14 badge definitions across 4 categories:
  - **Cooking**: First Meal (1), Home Cook (5), Chef Mode (25), Master Chef (50)
  - **Streak**: On Fire (3 days), Week Warrior (7 days), Monthly Master (30 days)
  - **Exploration**: Explorer (10 dishes), World Taste (3 cuisines), Veggie Explorer (20 ingredients)
  - **Collection**: Collector (10 favorites), Planner (10 plans), Critic (10 ratings), Early Bird (cook before 11am)
- Each badge has: id, emoji, nameKey, descKey, category, `check(context)` function
- Exports `checkForNewBadges(context, currentlyUnlocked)` to find newly earned badges

### challengeEngine.ts (`src/services/challengeEngine.ts`) - NEW
- 8 daily challenges: cook_anything, cook_breakfast, try_new_dish, two_meals, five_ingredients, cook_lunch, cook_dinner, rate_recipe
- Deterministic selection: `getDayOfYear() % CHALLENGE_POOL.length`
- Auto-checks completion from cooking log
- Exports: `getTodayChallenge()`, `isChallengeCompleted(challenge, cookingLog)`

### claudeApi.ts (`src/services/claudeApi.ts`) - LEGACY
- Original API service for Claude-based generation
- No longer used by any screen (replaced by local meal engine + TheMealDB)
- Kept for reference / future API integration

---

## Navigation Structure

```
Stack Navigator (Root)
  ├── Welcome              -> WelcomeScreen (shown on first launch only)
  ├── MainTabs (Bottom Tab Navigator)
  │     ├── Home tab      -> HomeScreen
  │     ├── Favorites tab -> FavoritesScreen
  │     ├── Shopping tab  -> MyShoppingListScreen
  │     └── History tab   -> HistoryScreen
  ├── MealPlan           -> MealPlanScreen (stack screen)
  ├── RecipeDetail       -> RecipeDetailScreen (stack screen)
  ├── Camera             -> CameraScreen (stack screen)
  ├── Settings           -> SettingsScreen (stack screen)
  └── Stats              -> StatsScreen (stack screen)
```

**Initial route logic:** AppNavigator checks AsyncStorage for stored user name. If found, goes directly to MainTabs. If not, shows WelcomeScreen first.

---

## Design System

All screens now follow a consistent visual language:
- **Warm Terracotta (#D4652E) headers** with rounded bottom corners
- **White text** on terracotta backgrounds
- **Golden (#F5A623) accent** for CTAs and highlights
- **Card shadows** with colored left borders
- **Emoji badges** in circular containers on headers
- **Consistent spacing** and border radius tokens

---

## How to Run

### Mobile App:
```bash
cd CookMitra
npx expo start
# Scan QR code with Expo Go app on your phone
# Make sure phone and computer are on the same WiFi
```

**No backend server required** - the app uses a local recipe database + TheMealDB (free API, no key needed) and works offline with cached data.

---

## What's NOT built yet (Future enhancements)

- [ ] Shopping list auto-generation from meal plan ingredients
- [ ] User authentication (optional sign-up)
- [ ] Cloud sync/backup
- [ ] Re-use a past meal plan from history (tap to load)
- [ ] Share meal plans as images
- [ ] Replace remaining `Alert.alert()` calls with toast notifications across all screens
- [ ] Social features (share badges, leaderboards)
