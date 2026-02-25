# CookMitra - Daily Meal Planner App
## Product Requirements Document (PRD)

---

## 1. Context & Problem Statement

Cooking at home with whatever vegetables are available in the fridge is a daily challenge. People often end up making the same repetitive dishes or wasting vegetables because they can't think of what to cook. **CookMitra** solves this by letting users input their available vegetables (via text or camera) and generating AI-powered Indian vegetarian meal plans with full recipes for 1-7 days.

---

## 2. Product Overview

| Attribute         | Detail                                      |
|-------------------|---------------------------------------------|
| **Platform**      | Mobile App (React Native / Expo)            |
| **AI Backend**    | Claude API for recipe & meal plan generation|
| **Diet Mode**     | Vegetarian only                             |
| **Cuisine Focus** | Indian (North Indian, South Indian, etc.)   |
| **Target Users**  | Home cooks who want to utilize fridge veggies efficiently |

---

## 3. Core User Flow

```
Open App
  -> Add vegetables (type/search OR camera scan)
  -> Select number of days (1-7)
  -> Tap "Generate Meal Plan"
  -> AI generates Breakfast / Lunch / Dinner for each day
  -> Tap any meal to view full recipe
  -> Save favorites, view shopping list for missing staples
```

---

## 4. Feature Requirements

### 4.1 Vegetable Input (P0 - Must Have)

- **Manual Input**: Searchable list of common Indian vegetables (e.g., potato, tomato, okra, spinach, cauliflower, etc.). Users tap to add/remove. Support for free-text entry for unlisted items.
- **Camera Scan**: Take a photo of fridge contents or vegetables on the counter. Use Claude's vision capability to identify vegetables from the image. Show detected vegetables for user confirmation before proceeding.
- **My Fridge**: Persistent list of currently available vegetables. Users can edit anytime.

### 4.2 AI Meal Plan Generation (P0 - Must Have)

- User selects plan duration: 1 to 7 days
- Generates 3 meals per day: **Breakfast, Lunch, Dinner**
- Each meal includes: dish name, short description, estimated cook time
- AI constraints sent to Claude:
  - Use ONLY the vegetables the user has listed (plus common Indian pantry staples: oil, spices, rice, flour, dal, etc.)
  - Indian vegetarian cuisine focus
  - Avoid repeating the same dish across the plan
  - Balance nutrition across the day
- "Regenerate" button to get alternative suggestions
- Ability to regenerate a single meal slot (swap just one dish)

### 4.3 Recipe View (P0 - Must Have)

- Full recipe for each dish including:
  - Ingredients list with quantities
  - Step-by-step cooking instructions
  - Prep time + cook time
  - Serving size
  - Difficulty level (Easy / Medium / Hard)
- Highlight which ingredients come from the user's fridge vs. pantry staples

### 4.4 Nutritional Information (P1 - Should Have)

- Per-recipe approximate nutritional breakdown:
  - Calories, Protein, Carbohydrates, Fat, Fiber
- Daily total summary across all 3 meals
- AI-estimated values (with disclaimer that they are approximate)

### 4.5 Shopping List (P1 - Should Have)

- Auto-generated list of ingredients NOT in the user's fridge
- Categorized: Spices, Dairy, Grains/Lentils, Other
- Checkbox to mark items as purchased
- Option to share the list (WhatsApp, copy to clipboard)

### 4.6 Favorites & History (P1 - Should Have)

- Save individual recipes to favorites
- Save entire meal plans
- View history of past generated meal plans with date
- Re-use a past meal plan with one tap

### 4.7 Gamification & Engagement (P1 - Should Have)

- **Cooking Streaks**: Track consecutive days of cooking. Streak counter displayed on home screen. Visual pulse reminder when user hasn't cooked today. Streak resets after missing a day.
- **"I Cooked This!" Button**: Prominent button on recipe detail screen to log completed dishes. Auto-triggered when user completes all cooking mode steps. Tracks dish name, cuisine, timestamp, and ingredients.
- **Achievement Badges**: 14 badges across 4 categories (cooking milestones, streak milestones, exploration, collection). Unlocked automatically when conditions are met. Toast notification + celebration animation on unlock.
- **Daily Challenges**: Rotating pool of 8 challenges (e.g., "Cook any dish today", "Try something new", "Cook 2 meals today"). Deterministic daily selection so all users see the same challenge. Displayed as a card on home screen.
- **Stats Dashboard**: Full cooking stats screen with streak hero section, quick stats grid (total cooked, unique dishes, days active, top cuisine), GitHub-style 12-week cooking heatmap calendar, badges grid, and recent cooking history.
- **Toast Notifications**: Slide-down toast system replacing Alert.alert() for non-critical feedback. 5 types: success, badge, streak, info, error. Auto-dismiss with queue support.
- **Celebration Animations**: Full-screen emoji particle burst animations for milestones (first cook, badge unlock, streak milestones at 3/5/7/10/25/50/100 days). 18 animated particles with staggered timing.
- **Cooking Log**: Persistent log of all cooked dishes (capped at 200 entries FIFO) with dish name, cuisine, ingredients, and timestamp.

---

## 5. Technical Architecture

### 5.1 Frontend (React Native / Expo)

```
src/
  screens/
    HomeScreen.tsx          -- Fridge overview + "Generate" CTA
    CameraScreen.tsx        -- Camera capture + veggie detection
    MealPlanScreen.tsx      -- Generated meal plan (day tabs)
    RecipeDetailScreen.tsx  -- Full recipe view
    ShoppingListScreen.tsx  -- Missing ingredients list
    FavoritesScreen.tsx     -- Saved recipes & plans
    HistoryScreen.tsx       -- Past meal plans
  components/
    VeggieChip.tsx          -- Pill/tag for each vegetable
    MealCard.tsx            -- Card showing one meal slot
    NutritionBadge.tsx      -- Calorie/macro display
    DaySelector.tsx         -- Horizontal day tab selector
  services/
    claudeApi.ts            -- Claude API integration
    imageRecognition.ts     -- Camera + Claude Vision integration
    storage.ts              -- AsyncStorage for local persistence
  utils/
    veggieList.ts           -- Master list of Indian vegetables
    promptBuilder.ts        -- Constructs Claude prompts
  navigation/
    AppNavigator.tsx        -- React Navigation stack
```

### 5.2 Backend / API Layer

- **Option A (Simpler - Recommended for MVP):** Direct Claude API calls from a lightweight backend (Node.js/Express) to keep the API key secure. The mobile app calls this backend.
- **Option B:** Use a BaaS like Supabase/Firebase for auth + storage, with a serverless function (e.g., Vercel/AWS Lambda) wrapping the Claude API.

```
backend/
  server.ts                 -- Express server
  routes/
    mealPlan.ts             -- POST /api/generate-meal-plan
    recognizeVeggies.ts     -- POST /api/recognize-veggies (image)
  services/
    claude.ts               -- Anthropic SDK integration
  prompts/
    mealPlanPrompt.ts       -- System + user prompt templates
    veggieRecognitionPrompt.ts
```

### 5.3 Data Storage (Local)

- **AsyncStorage / MMKV** for:
  - Current fridge contents (vegetable list)
  - Favorite recipes (JSON)
  - Meal plan history (JSON)
  - User preferences

### 5.4 Key API Calls to Claude

1. **Vegetable Recognition** (Vision)
   - Input: Image of vegetables
   - Output: JSON list of identified vegetables with confidence scores

2. **Meal Plan Generation**
   - Input: List of vegetables, number of days, any preferences
   - Output: Structured JSON with day -> meal -> dish details

3. **Full Recipe Generation**
   - Input: Dish name, available ingredients
   - Output: Structured JSON with ingredients, steps, nutrition, timing

---

## 6. UI/UX Guidelines

- **Color palette**: Warm terracotta and golden accents (spice/food themed)
- **Typography**: Clean, readable (e.g., Inter or Poppins)
- **Key interactions**:
  - Swipe between days on the meal plan
  - Pull-to-refresh to regenerate
  - Long-press a meal card to swap just that meal
  - Tap veggie chips to remove from fridge list

---

## 7. MVP Scope (Phase 1)

For the initial build, focus on:

| Feature                        | Priority |
|--------------------------------|----------|
| Manual veggie input + fridge   | P0       |
| Meal plan generation (1-7 day) | P0       |
| Recipe detail view             | P0       |
| Camera veggie scan             | P0       |
| Shopping list                  | P1       |
| Favorites                      | P1       |
| Nutritional info               | P1       |
| History                        | P2       |

**Recommended MVP cut**: Ship P0 features first, then iterate with P1 and P2.

---

## 8. Assumptions & Pantry Staples

The AI will assume the user has these common Indian pantry staples:
- **Spices**: turmeric, red chili powder, cumin, coriander, garam masala, mustard seeds, salt
- **Oils**: cooking oil / ghee
- **Grains**: rice, wheat flour (atta)
- **Lentils**: toor dal, moong dal, chana dal
- **Dairy**: milk, curd
- **Others**: onion, garlic, ginger, green chilies (treated as staples, not fridge veggies)

Users can customize this pantry list in settings.

---

## 9. Key Decisions

- **Onion/garlic/ginger**: Treated as pantry staples (always assumed available)
- **Authentication**: Optional sign-up. App works fully without login, but users can create an account to sync/backup data. MVP uses local storage + optional auth (e.g., Supabase Auth or Firebase Auth).
- **Offline support**: Previously generated meal plans, saved favorites, and fridge contents available offline. New meal plan generation requires internet (Claude API call).

---

## 10. Verification & Testing Plan

1. **Unit tests**: Prompt builder functions, veggie list filtering, JSON parsing of Claude responses
2. **Integration tests**: Claude API call + response parsing end-to-end
3. **Manual QA**:
   - Add 5 vegetables manually -> generate 3-day plan -> verify all recipes use only those veggies + pantry staples
   - Take a photo of 3 vegetables -> verify detection accuracy
   - Save a recipe to favorites -> verify it persists after app restart
   - Generate a plan -> check shopping list only shows non-fridge items
4. **Run on device**: Test on both iOS and Android simulators + at least one physical device
