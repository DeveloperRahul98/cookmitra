export type Language = 'en' | 'hi' | 'te';

type TranslationEntry = Record<Language, string>;

const translations: Record<string, TranslationEntry> = {
  // ===== WelcomeScreen =====
  'welcome.tagline': {
    en: "Turn your fridge veggies into\ndelicious Indian meals",
    hi: "Apne fridge ki sabziyon se\nbanao tasty Indian khana",
    te: "Mee fridge lo unna veggies tho\nruchi gaa Indian meals cheyandi",
  },
  'welcome.inputLabel': {
    en: "What should we call you?",
    hi: "Aapko kya bulayein?",
    te: "Meeku em ani pilavali?",
  },
  'welcome.inputPlaceholder': {
    en: "Enter your name",
    hi: "Apna naam likho",
    te: "Mee peru raayandi",
  },
  'welcome.getStarted': {
    en: "Get Started",
    hi: "Shuru Karein",
    te: "Start Cheddaam",
  },
  'welcome.feature1': {
    en: "Add veggies from your fridge",
    hi: "Fridge se sabziyaan add karo",
    te: "Fridge lo unna veggies add cheyandi",
  },
  'welcome.feature2': {
    en: "Get instant meal plans",
    hi: "Turant meal plan lo",
    te: "Instant meal plans pondandi",
  },
  'welcome.feature3': {
    en: "Step-by-step Indian recipes",
    hi: "Step-by-step Indian recipes",
    te: "Step-by-step Indian recipes",
  },
  'welcome.chooseLanguage': {
    en: "Choose your language",
    hi: "Apni bhasha chunein",
    te: "Mee bhaasha select cheyandi",
  },
  'welcome.selectPantry': {
    en: "Select your pantry items",
    hi: "Apne pantry items select karo",
    te: "Mee pantry items select cheyandi",
  },
  'welcome.pantryHint': {
    en: "Uncheck items you don't have at home",
    hi: "Jo items aapke paas nahi hain unhe uncheck karo",
    te: "Mee intlo leni items uncheck cheyandi",
  },
  'welcome.selectCuisine': {
    en: "Choose your preferred cuisines",
    hi: "Apni pasandida cuisine chunein",
    te: "Mee ishtamaina cuisine select cheyandi",
  },
  'welcome.cuisineHint': {
    en: "Pick cuisines you enjoy (optional)",
    hi: "Apni pasand ki cuisine chunein (optional)",
    te: "Meeku ishtamaina cuisine select cheyandi (optional)",
  },
  'welcome.next': {
    en: "Next",
    hi: "Aagey",
    te: "Next",
  },

  // ===== HomeScreen =====
  'home.goodMorning': {
    en: "Good Morning",
    hi: "Good Morning",
    te: "Good Morning",
  },
  'home.goodAfternoon': {
    en: "Good Afternoon",
    hi: "Good Afternoon",
    te: "Good Afternoon",
  },
  'home.goodEvening': {
    en: "Good Evening",
    hi: "Good Evening",
    te: "Good Evening",
  },
  'home.tagline': {
    en: "What should we cook today?",
    hi: "Aaj kya banana hai?",
    te: "Eppudu emi vanta cheddaam?",
  },
  'home.veg': { en: "Veg", hi: "Veg", te: "Veg" },
  'home.nonVeg': { en: "Non-Veg", hi: "Non-Veg", te: "Non-Veg" },
  'home.myFridge': { en: "My Fridge", hi: "My Fridge", te: "My Fridge" },
  'home.items': { en: "items", hi: "items", te: "items" },
  'home.clearAll': { en: "Clear All", hi: "Clear All", te: "Clear All" },
  'home.emptyFridge': {
    en: "Your fridge is empty!",
    hi: "Aapka fridge khaali hai!",
    te: "Mee fridge khaali ga undi!",
  },
  'home.emptyFridgeSubtext': {
    en: "Add items from below",
    hi: "Neeche se items add karo",
    te: "Kindha nunchi items add cheyandi",
  },
  'home.addVeggies': {
    en: "Add Vegetables",
    hi: "Sabzi Add Karo",
    te: "Kooragaayalu Add Cheyandi",
  },
  'home.addIngredients': {
    en: "Add Ingredients",
    hi: "Ingredients Add Karo",
    te: "Ingredients Add Cheyandi",
  },
  'home.searchPlaceholderVeg': {
    en: "Search veggie... (potato, cauliflower)",
    hi: "Search sabzi... (aloo, gobi, tamatar)",
    te: "Kooragaayalu search... (bangaladumpa)",
  },
  'home.searchPlaceholderNonveg': {
    en: "Search chicken, eggs, veggies...",
    hi: "Search chicken, eggs, sabzi...",
    te: "Chicken, eggs, kooragaayalu search...",
  },
  'home.cookNow': {
    en: "Cook Now",
    hi: "Abhi Cook Karo",
    te: "Ippude Cook Cheddaam",
  },
  'home.finding': {
    en: "Finding recipe...",
    hi: "Recipe dhundh rahe hain...",
    te: "Recipe vethukunthunnaamu...",
  },
  'home.suggestedFor': {
    en: "Suggested for",
    hi: "Suggested for",
    te: "Suggested for",
  },
  'home.cookNowSubtext': {
    en: "Get a {mealType} recipe with your items",
    hi: "{mealType} recipe lo apne items se",
    te: "Mee items tho {mealType} recipe",
  },
  'home.planDays': {
    en: "How many days?",
    hi: "Kitne Din Ka Plan?",
    te: "Enni Rojula Plan?",
  },
  'home.generatePlan': {
    en: "Generate Meal Plan",
    hi: "Meal Plan Banao",
    te: "Meal Plan Create Cheyandi",
  },
  'home.clearFridgeTitle': {
    en: "Clear Fridge",
    hi: "Fridge Clear Karo",
    te: "Fridge Clear Cheyandi",
  },
  'home.clearFridgeMsg': {
    en: "Remove all {count} items from your fridge?",
    hi: "Fridge se saare {count} items hatao?",
    te: "Fridge lo nunchi anni {count} items teeseyala?",
  },
  'home.noItems': {
    en: "No Items",
    hi: "Koi Items Nahi",
    te: "Items Ledhu",
  },
  'home.noItemsMealMsg': {
    en: "Please add at least one item to your fridge before generating a meal plan.",
    hi: "Meal plan banane ke liye fridge mein kam se kam ek item add karo.",
    te: "Meal plan create cheyyataniki fridge lo okka item ainaa add cheyandi.",
  },
  'home.noItemsCookMsg': {
    en: "Please add at least one item to your fridge first.",
    hi: "Pehle fridge mein kam se kam ek item add karo.",
    te: "Mundhu fridge lo okka item ainaa add cheyandi.",
  },
  'home.noRecipeFound': {
    en: "No Recipe Found",
    hi: "Recipe Nahi Mili",
    te: "Recipe Dorakaledhu",
  },
  'home.noRecipeFoundMsg': {
    en: "Could not find a matching recipe. Try adding more items.",
    hi: "Aapke ingredients ke liye recipe nahi mili. Aur items add karke try karo.",
    te: "Mee ingredients ki recipe dorakaledhu. Inkaa items add chesi try cheyandi.",
  },
  'home.day': { en: "Day", hi: "Din", te: "Day" },
  'home.days': { en: "Days", hi: "Din", te: "Days" },
  'home.add': { en: "+ Add", hi: "+ Add", te: "+ Add" },

  // ===== RecipeDetailScreen =====
  'recipe.loading': {
    en: "Loading recipe...",
    hi: "Recipe load ho rahi hai...",
    te: "Recipe load avthondi...",
  },
  'recipe.notFound': {
    en: "Recipe not found",
    hi: "Recipe nahi mili",
    te: "Recipe dorakaledhu",
  },
  'recipe.retry': {
    en: "Try Again",
    hi: "Dobara Try Karo",
    te: "Malli Try Cheyandi",
  },
  'recipe.prep': { en: "Prep", hi: "Taiyaari", te: "Preparation" },
  'recipe.cook': { en: "Cook", hi: "Pakana", te: "Vandu" },
  'recipe.servings': { en: "Serves", hi: "Logon Ke Liye", te: "Mandiki" },
  'recipe.ingredients': {
    en: "Ingredients",
    hi: "Saamagri (Ingredients)",
    te: "Saamagri (Ingredients)",
  },
  'recipe.fromFridge': {
    en: "From Your Fridge",
    hi: "Aapke Fridge Se",
    te: "Mee Fridge Nunchi",
  },
  'recipe.fromPantry': {
    en: "Kitchen Spices & Staples",
    hi: "Kitchen Ke Masale",
    te: "Kitchen Masaale",
  },
  'recipe.steps': {
    en: "Cooking Steps",
    hi: "Banane Ki Vidhi",
    te: "Vanta Chesukovadaniki Steps",
  },
  'recipe.stepsCount': { en: "steps", hi: "steps", te: "steps" },
  'recipe.footer': {
    en: "Cook it, enjoy it!",
    hi: "Khana banao, mazze karo!",
    te: "Vanta chesi, enjoy cheyandi!",
  },
  'recipe.missingItems': {
    en: "Missing Items",
    hi: "Ye Items Nahi Hain",
    te: "Ee Items Ledhu",
  },
  'recipe.addToShoppingList': {
    en: "Add to Shopping List",
    hi: "Shopping List Mein Add Karo",
    te: "Shopping List Lo Add Cheyandi",
  },
  'recipe.addedToShoppingList': {
    en: "Added to Shopping List",
    hi: "Shopping List Mein Add Ho Gaya",
    te: "Shopping List Lo Add Ayyindhi",
  },
  'recipe.missingFromPantry': {
    en: "Not in your pantry",
    hi: "Aapke pantry mein nahi hai",
    te: "Mee pantry lo ledhu",
  },
  'recipe.addedToPantry': {
    en: "Added to Pantry",
    hi: "Pantry Mein Add Kiya",
    te: "Pantry Lo Add Chesamu",
  },

  // ===== NutritionBadge =====
  'nutrition.title': {
    en: "Nutrition - per serving",
    hi: "Poshan (Nutrition) - per serving",
    te: "Poshan (Nutrition) - per serving",
  },
  'nutrition.disclaimer': {
    en: "* These values are approximate",
    hi: "* Ye values approximate hain",
    te: "* Ee values approximate",
  },

  // ===== MealPlanScreen =====
  'mealPlan.title': { en: "Your Meal Plan", hi: "Aapka Meal Plan", te: "Mee Meal Plan" },
  'mealPlan.creating': {
    en: "Creating your meal plan...",
    hi: "Aapka meal plan ban raha hai...",
    te: "Mee meal plan create avthondi...",
  },
  'mealPlan.craftingSubtext': {
    en: "Crafting {days} day(s) of delicious Indian meals",
    hi: "{days} din ka tasty Indian khana plan ban raha hai",
    te: "{days} rojula ruchi gaa Indian meals plan avthondi",
  },
  'mealPlan.usingVeggies': {
    en: "Using your veggies:",
    hi: "Aapki sabziyaan:",
    te: "Mee kooragaayalu:",
  },
  'mealPlan.day': { en: "Day", hi: "Din", te: "Day" },
  'mealPlan.meals': { en: "meals", hi: "meals", te: "meals" },
  'mealPlan.regenerate': {
    en: "Regenerate Entire Plan",
    hi: "Poora Plan Dubara Banao",
    te: "Plan Motham Malli Create Cheyandi",
  },
  'mealPlan.repeatedWarning': {
    en: "Some meals were repeated due to limited recipes for your selection. Try fewer days or add more veggies!",
    hi: "Kuch meals repeat hue hain kyunki recipes kam hain. Kam din try karo ya aur veggies daalo!",
    te: "Konni meals repeat ayyayi recipes takkuva unna vallana. Takkuva rojulu try cheyandi ledhaa inkaa veggies add cheyandi!",
  },
  'mealPlan.shoppingList': {
    en: "Shopping List",
    hi: "Shopping List",
    te: "Shopping List",
  },
  'mealPlan.swapTip': {
    en: "Long-press any meal card to swap just that dish",
    hi: "Kisi bhi meal card ko long-press karo dish swap karne ke liye",
    te: "Konni dish maarchataniki meal card ni long-press cheyandi",
  },
  'mealPlan.swapTitle': { en: "Swap Meal", hi: "Meal Swap Karo", te: "Meal Maarchandi" },
  'mealPlan.swapMsg': {
    en: 'Replace "{dish}" with a different dish?',
    hi: '"{dish}" ki jagah alag dish lagayein?',
    te: '"{dish}" badlu inkoka dish pettaala?',
  },
  'mealPlan.swapFailed': {
    en: "Could not swap meal. Please try again.",
    hi: "Meal swap nahi ho paaya. Dobara try karo.",
    te: "Meal swap kaaledu. Malli try cheyandi.",
  },
  'mealPlan.noMatchTitle': {
    en: "No matching recipes",
    hi: "Koi matching recipe nahi mili",
    te: "Matching recipes dorakaledhu",
  },
  'mealPlan.noMatchMsg': {
    en: "No recipes found for your vegetables. Try adding more items to your fridge!",
    hi: "Aapke vegetables ke liye recipes nahi mili. Fridge mein aur items add karo!",
    te: "Mee vegetables ki recipes dorakaledhu. Fridge lo inni items add cheyandi!",
  },
  'mealPlan.almostMatch': {
    en: "Try these — you're close!",
    hi: "Ye try karo — almost ready!",
    te: "Ivi try cheyandi — daadaapu ready!",
  },
  'home.almostMatch': {
    en: "Almost matching recipes",
    hi: "Lagbhag matching recipes",
    te: "Daadaapu matching recipes",
  },
  'home.almostMatchSub': {
    en: "Add missing items to unlock these",
    hi: "Missing items add karo unlock ke liye",
    te: "Missing items add chesi unlock cheyandi",
  },
  'home.missing': {
    en: "Missing",
    hi: "Chahiye",
    te: "Kaavaali",
  },
  'home.veggieSuggestTitle': {
    en: "Add these to unlock more recipes!",
    hi: "Ye add karo aur recipes unlock karo!",
    te: "Ivi add chesi recipes unlock cheyandi!",
  },
  'home.unlocksRecipes': {
    en: "Unlocks {count} new recipe(s)",
    hi: "{count} nayi recipes unlock hongi",
    te: "{count} kotha recipes unlock avuthayi",
  },
  'home.cookTimeFilter': {
    en: "Cook Time",
    hi: "Pakane Ka Samay",
    te: "Vanta Samayam",
  },
  'home.filterAll': { en: "All", hi: "Sab", te: "Anni" },
  'home.filterQuick': { en: "Quick (<20m)", hi: "Jaldi (<20m)", te: "Thwaraga (<20m)" },
  'home.filterMedium': { en: "Medium (20-40m)", hi: "Medium (20-40m)", te: "Medium (20-40m)" },
  'home.filterLong': { en: "Long (40m+)", hi: "Lamba (40m+)", te: "Ekkuva (40m+)" },
  'mealPlan.findingAlt': {
    en: "Finding alternative...",
    hi: "Alternative dhundh rahe hain...",
    te: "Alternative vethukonthunnaam...",
  },
  'mealPlan.vegetables': { en: "vegetables", hi: "sabziyaan", te: "kooragaayalu" },

  // ===== FavoritesScreen =====
  'favorites.title': { en: "Favorites", hi: "Favorites", te: "Favorites" },
  'favorites.savedRecipes': {
    en: "{count} saved recipe(s)",
    hi: "{count} saved recipes",
    te: "{count} saved recipes",
  },
  'favorites.emptyTitle': { en: "No Favorites Yet", hi: "Koi Favorite Nahi", te: "Favorites Ledhu" },
  'favorites.emptyText': {
    en: "When you view a recipe, tap the heart icon to save it here for quick access.",
    hi: "Recipe dekhte waqt heart icon tap karo yahan save karne ke liye.",
    te: "Recipe chusinappudu heart icon press chesi ikkada save cheyandi.",
  },
  'favorites.removeTitle': { en: "Remove Favorite", hi: "Favorite Hatao", te: "Favorite Teeyandi" },
  'favorites.removeMsg': {
    en: 'Remove "{dish}" from favorites?',
    hi: '"{dish}" ko favorites se hatayein?',
    te: '"{dish}" ni favorites lo nunchi teeyalaa?',
  },
  'favorites.clearAllTitle': {
    en: "Clear All Favorites",
    hi: "Saare Favorites Hatao",
    te: "Anni Favorites Teeyandi",
  },
  'favorites.clearAllMsg': {
    en: "Remove all {count} saved recipes from favorites?",
    hi: "Saari {count} saved recipes favorites se hatayein?",
    te: "Anni {count} saved recipes favorites lo nunchi teeyalaa?",
  },
  'favorites.servings': { en: "servings", hi: "logon ke liye", te: "mandiki" },
  'favorites.protein': { en: "g protein", hi: "g protein", te: "g protein" },
  'favorites.carbs': { en: "g carbs", hi: "g carbs", te: "g carbs" },
  'favorites.viewRecipe': { en: "View recipe", hi: "Recipe dekho", te: "Recipe choodandi" },
  'favorites.remove': { en: "Remove", hi: "Hatao", te: "Teeyandi" },

  // ===== HistoryScreen =====
  'history.title': { en: "History", hi: "History", te: "History" },
  'history.pastPlans': {
    en: "{count} past plan(s)",
    hi: "{count} purane plans",
    te: "{count} paatha plans",
  },
  'history.emptyTitle': { en: "No History Yet", hi: "Koi History Nahi", te: "History Ledhu" },
  'history.emptyText': {
    en: "Your generated meal plans will appear here.\nGenerate your first plan from the Home screen!",
    hi: "Aapke bane hue meal plans yahan dikhenge.\nHome screen se pehla plan banao!",
    te: "Mee create chesina meal plans ikkada kanipisthayi.\nHome screen nunchi modati plan create cheyandi!",
  },
  'history.deleteTitle': { en: "Delete Plan", hi: "Plan Delete Karo", te: "Plan Delete Cheyandi" },
  'history.deleteMsg': {
    en: "Remove this meal plan from history?",
    hi: "Ye meal plan history se hatayein?",
    te: "Ee meal plan history lo nunchi teeyalaa?",
  },
  'history.clearAllTitle': { en: "Clear All History", hi: "Saari History Hatao", te: "History Motham Clear" },
  'history.clearAllMsg': {
    en: "Delete all {count} meal plans from history?",
    hi: "Saare {count} meal plans history se hatayein?",
    te: "Anni {count} meal plans history lo nunchi teeyalaa?",
  },
  'history.vegetables': { en: "Vegetables: ", hi: "Sabziyaan: ", te: "Kooragaayalu: " },
  'history.more': { en: "+{count} more", hi: "+{count} aur", te: "+{count} inkaa" },
  'history.veggies': { en: "veggies", hi: "sabziyaan", te: "kooragaayalu" },

  // ===== ShoppingListScreen =====
  'shopping.title': { en: "Shopping List", hi: "Shopping List", te: "Shopping List" },
  'shopping.remaining': {
    en: "{count} item(s) remaining",
    hi: "{count} items baaki hain",
    te: "{count} items migilaayi",
  },
  'shopping.shareTitle': { en: "Shopping List (CookMitra)", hi: "Shopping List (CookMitra)", te: "Shopping List (CookMitra)" },
  'shopping.share': { en: "Share", hi: "Share", te: "Share" },
  'shopping.copy': { en: "Copy", hi: "Copy", te: "Copy" },
  'shopping.allSet': { en: "All Set!", hi: "Sab Ready!", te: "Anthaa Ready!" },
  'shopping.noItems': {
    en: "You have everything you need. No additional shopping required.",
    hi: "Aapke paas sab hai. Aur kuch kharidne ki zarurat nahi.",
    te: "Meeku anni unnaayi. Inkemee shopping avasaram ledhu.",
  },
  'shopping.copied': { en: "Copied!", hi: "Copy Ho Gaya!", te: "Copy Ayyindhi!" },
  'shopping.copiedMsg': {
    en: "Shopping list copied to clipboard.",
    hi: "Shopping list clipboard mein copy ho gayi.",
    te: "Shopping list clipboard lo copy ayyindhi.",
  },
  'shopping.shareError': {
    en: "Could not share the shopping list.",
    hi: "Shopping list share nahi ho paayi.",
    te: "Shopping list share kaaledu.",
  },

  // ===== CameraScreen =====
  'camera.step1': { en: "Take a photo of your vegetables", hi: "Apni sabziyon ki photo lo", te: "Mee kooragaayala photo teeyandi" },
  'camera.step1Sub': { en: "Use it as a visual reference while you pick", hi: "Pick karte waqt reference ke liye use karo", te: "Pick chestappudu reference kosam use cheyandi" },
  'camera.snap': { en: "Snap your veggies", hi: "Sabziyon ki photo lo", te: "Kooragaayala photo teeyandi" },
  'camera.cameraBtn': { en: "Camera", hi: "Camera", te: "Camera" },
  'camera.galleryBtn': { en: "Gallery", hi: "Gallery", te: "Gallery" },
  'camera.step2': { en: "Select the vegetables you see", hi: "Jo sabziyaan dikhi woh select karo", te: "Kanipinchina kooragaayalu select cheyandi" },
  'camera.step2Sub': { en: "Tap to select, then add to your fridge", hi: "Tap karke select karo, fir fridge mein add karo", te: "Tap chesi select cheyandi, fridge lo add cheyandi" },
  'camera.selected': { en: "{count} selected", hi: "{count} selected", te: "{count} selected" },
  'camera.addToFridge': {
    en: "Add {count} Vegetable(s) to Fridge",
    hi: "{count} Sabziyaan Fridge Mein Add Karo",
    te: "{count} Kooragaayalu Fridge Lo Add Cheyandi",
  },
  'camera.noSelection': { en: "No Selection", hi: "Kuch Select Nahi", te: "Emee Select Kaaledu" },
  'camera.noSelectionMsg': {
    en: "Please select at least one vegetable.",
    hi: "Kam se kam ek sabzi select karo.",
    te: "Okka kooragaayaayina select cheyandi.",
  },
  'camera.addedTitle': { en: "Added to Fridge!", hi: "Fridge Mein Add Ho Gaya!", te: "Fridge Lo Add Ayyindhi!" },
  'camera.addedMsg': {
    en: "{count} vegetable(s) added.",
    hi: "{count} sabziyaan add ho gayin.",
    te: "{count} kooragaayalu add ayyaayi.",
  },
  'camera.permissionDenied': { en: "Permission Denied", hi: "Permission Denied", te: "Permission Denied" },
  'camera.cameraPermMsg': {
    en: "Camera permission is required.",
    hi: "Camera permission chahiye.",
    te: "Camera permission kaavaali.",
  },
  'camera.galleryPermMsg': {
    en: "Gallery permission is required.",
    hi: "Gallery permission chahiye.",
    te: "Gallery permission kaavaali.",
  },

  // ===== Components =====
  'mealCard.viewRecipe': { en: "View Recipe \u2192", hi: "Recipe Dekho \u2192", te: "Recipe Choodandi \u2192" },
  'daySelector.day': { en: "Day", hi: "Din", te: "Day" },

  // ===== Category Labels =====
  'category.leafy': { en: "Leafy Greens", hi: "Pattedaar Sabziyaan", te: "Aaku Kooralu" },
  'category.root': { en: "Root Vegetables", hi: "Jadh Wali Sabziyaan", te: "Dumpa Kooralu" },
  'category.gourd': { en: "Gourds", hi: "Gourds", te: "Gourds" },
  'category.cruciferous': { en: "Cruciferous", hi: "Cruciferous", te: "Cruciferous" },
  'category.legume': { en: "Beans & Peas", hi: "Dal Sabziyaan", te: "Beans & Peas" },
  'category.other': { en: "Other Vegetables", hi: "Aur Sabziyaan", te: "Ithara Kooralu" },
  'category.protein': { en: "Non-Veg / Protein", hi: "Non-Veg / Protein", te: "Non-Veg / Protein" },

  // ===== SettingsScreen =====
  'settings.title': { en: "Settings", hi: "Settings", te: "Settings" },
  'settings.editName': { en: "Your Name", hi: "Aapka Naam", te: "Mee Peru" },
  'settings.namePlaceholder': { en: "Enter your name", hi: "Apna naam likho", te: "Mee peru raayandi" },
  'settings.save': { en: "Save", hi: "Save", te: "Save" },
  'settings.saved': { en: "Saved!", hi: "Save Ho Gaya!", te: "Save Ayyindhi!" },
  'settings.language': { en: "Language", hi: "Bhasha", te: "Bhaasha" },
  'settings.languageSubtext': { en: "Choose your preferred language", hi: "Apni pasand ki bhasha chunein", te: "Mee ishtamaina bhaasha select cheyandi" },
  'settings.currentLanguage': { en: "Current", hi: "Current", te: "Current" },
  'settings.darkMode': { en: "Dark Mode", hi: "Dark Mode", te: "Dark Mode" },
  'settings.darkModeSubtext': { en: "Switch between light and dark theme", hi: "Light aur dark theme mein switch karo", te: "Light mariyu dark theme madhya switch cheyandi" },

  // ===== Timer =====
  'timer.cookTimer': { en: "Cook Timer", hi: "Cook Timer", te: "Cook Timer" },
  'timer.start': { en: "Start", hi: "Start", te: "Start" },
  'timer.pause': { en: "Pause", hi: "Pause", te: "Pause" },
  'timer.reset': { en: "Reset", hi: "Reset", te: "Reset" },
  'timer.done': { en: "Timer Done!", hi: "Timer Khatam!", te: "Timer Ayyindhi!" },
  'timer.doneMsg': { en: "Your dish should be ready!", hi: "Aapka khana ready hona chahiye!", te: "Mee vanta ready ayyundali!" },

  // ===== Ratings =====
  'recipe.rateThis': { en: "Rate this recipe", hi: "Recipe ko rate karo", te: "Recipe ni rate cheyandi" },
  'recipe.yourRating': { en: "Your Rating", hi: "Aapki Rating", te: "Mee Rating" },

  // ===== Share =====
  'share.recipe': { en: "Share Recipe", hi: "Recipe Share Karo", te: "Recipe Share Cheyandi" },
  'share.mealPlan': { en: "Share Plan", hi: "Plan Share Karo", te: "Plan Share Cheyandi" },
  'share.error': { en: "Could not share. Please try again.", hi: "Share nahi ho paaya. Dobara try karo.", te: "Share kaaledu. Malli try cheyandi." },
  'share.sharedFrom': { en: "Shared from CookMitra", hi: "CookMitra se share kiya", te: "CookMitra nunchi share chesindhi" },

  // ===== Daily Nutrition =====
  'mealPlan.dailyNutrition': { en: "Daily Nutrition", hi: "Aaj Ka Nutrition", te: "Roju Nutrition" },

  // ===== Onboarding =====
  'onboarding.step1Title': { en: "Add Your Veggies", hi: "Sabziyaan Add Karo", te: "Kooragaayalu Add Cheyandi" },
  'onboarding.step1Desc': { en: "Tap to add vegetables from your fridge. Search or browse by category.", hi: "Fridge ki sabziyaan add karo. Search ya category se browse karo.", te: "Fridge lo unna kooragaayalu add cheyandi. Search leda category choose cheyandi." },
  'onboarding.step2Title': { en: "Generate Meal Plan", hi: "Meal Plan Banao", te: "Meal Plan Create Cheyandi" },
  'onboarding.step2Desc': { en: "Choose how many days and get a personalized Indian meal plan!", hi: "Kitne din ka plan chahiye choose karo, hum banayenge!", te: "Enni rojula plan kaavaalo choose cheyandi, meekosam create chestam!" },
  'onboarding.step3Title': { en: "Cook & Enjoy", hi: "Banao Aur Khao", te: "Vanta Chesi Enjoy Cheyandi" },
  'onboarding.step3Desc': { en: "Follow step-by-step recipes with ingredients you already have!", hi: "Step-by-step recipes follow karo apke paas jo hai usse!", te: "Mee daggarunna ingredients tho step-by-step recipes follow cheyandi!" },
  'onboarding.step4Title': { en: "Shopping List", hi: "Shopping List", te: "Shopping List" },
  'onboarding.step4Desc': {
    en: "Keep track of grocery items you need to buy. Add, check off, edit, or delete items anytime.",
    hi: "Jo grocery items kharidne hain unka track rakho. Kabhi bhi add, check, edit ya delete karo.",
    te: "Konaalsinaa grocery items track cheyandi. Eppudainaa add, check, edit leda delete cheyandi.",
  },
  'onboarding.step5Title': { en: "Favorites, Ratings & More", hi: "Favorites, Ratings & More", te: "Favorites, Ratings & More" },
  'onboarding.step5Desc': {
    en: "Save your favorite recipes, rate them, use the cooking timer, switch to dark mode, and choose from 3 languages!",
    hi: "Favorite recipes save karo, rate karo, cooking timer use karo, dark mode lagao, aur 3 languages mein chalao!",
    te: "Favorite recipes save cheyandi, rate cheyandi, cooking timer use cheyandi, dark mode pettandi, 3 languages lo use cheyandi!",
  },
  'onboarding.step6Title': {
    en: "Browse Recipe Suggestions",
    hi: "Recipe Suggestions Dekho",
    te: "Recipe Suggestions Choodandi",
  },
  'onboarding.step6Desc': {
    en: "Scroll through recipe cards with food images on the home screen! Suggestions change by time of day — breakfast, lunch, or dinner. No need to add fridge items first.",
    hi: "Home screen pe food images wale recipe cards scroll karo! Time ke hisaab se breakfast, lunch ya dinner suggestions milenge. Fridge mein items add karna zaroori nahi.",
    te: "Home screen lo food images unna recipe cards scroll cheyandi! Time prakaaram breakfast, lunch leda dinner suggestions vastayi. Fridge lo items add cheyyakundane choodachu.",
  },
  'onboarding.step7Title': {
    en: "Streaks & Badges",
    hi: "Streaks & Badges",
    te: "Streaks & Badges",
  },
  'onboarding.step7Desc': {
    en: "Mark dishes as cooked to build daily streaks! Earn 14 badges for milestones like first meal, 7-day streaks, and exploring new cuisines.",
    hi: "Dishes ko cooked mark karo aur daily streaks banao! 14 badges earn karo — pehla meal, 7-din ki streak, nayi cuisines explore karne pe!",
    te: "Dishes ni cooked mark chesi daily streaks build cheyandi! 14 badges earn cheyandi — first meal, 7-day streaks, kotha cuisines explore chesthe!",
  },
  'onboarding.step8Title': {
    en: "Stats & Daily Challenges",
    hi: "Stats & Daily Challenges",
    te: "Stats & Daily Challenges",
  },
  'onboarding.step8Desc': {
    en: "Track your cooking journey with a heatmap calendar, stats dashboard, and fun daily challenges. Tap the streak badge on home to see it all!",
    hi: "Heatmap calendar, stats dashboard aur daily challenges se apni cooking journey track karo. Home pe streak badge tap karke sab dekho!",
    te: "Heatmap calendar, stats dashboard mariyu daily challenges tho mee cooking journey track cheyandi. Home lo streak badge tap chesi antha choodandi!",
  },
  'onboarding.skip': { en: "Skip", hi: "Skip", te: "Skip" },
  'onboarding.next': { en: "Next", hi: "Next", te: "Next" },
  'onboarding.done': { en: "Let's Cook!", hi: "Chalo Pakayein!", te: "Vanta Cheddaam!" },

  // ===== View More/Less =====
  'home.viewMore': { en: "View More", hi: "Aur Dekho", te: "Inkaa Choodandi" },
  'home.viewLess': { en: "View Less", hi: "Kam Dekho", te: "Thakkuva Choodandi" },

  // ===== Cooking Mode =====
  'cooking.startCooking': { en: "Start Cooking", hi: "Cooking Shuru", te: "Cooking Start" },
  'cooking.stepOf': { en: "Step {current} of {total}", hi: "Step {current} / {total}", te: "Step {current} / {total}" },
  'cooking.previous': { en: "Previous", hi: "Pichla", te: "Mundhu" },
  'cooking.next': { en: "Next", hi: "Agla", te: "Tarvatha" },
  'cooking.done': { en: "Done!", hi: "Ho Gaya!", te: "Ayyindhi!" },

  // ===== Pantry Management =====
  'settings.pantry': { en: "Pantry Staples", hi: "Pantry Items", te: "Pantry Items" },
  'settings.pantrySubtext': { en: "Uncheck items you don't have at home", hi: "Jo items aapke paas nahi hain unhe uncheck karo", te: "Mee intlo leni items uncheck cheyandi" },

  // ===== Cuisine Preferences =====
  'settings.cuisinePreference': { en: "Preferred Cuisines", hi: "Pasandida Cuisine", te: "Ishtamaina Cuisine" },
  'settings.cuisineSubtext': { en: "Pick your favorites — matching recipes get prioritized", hi: "Apni pasandida cuisine chunein — matching recipes pehle aayengi", te: "Mee ishtamaina cuisine select cheyandi — matching recipes mundhu vastayi" },

  // ===== My Shopping List (Tab) =====
  'myShop.title': { en: "Shopping List", hi: "Shopping List", te: "Shopping List" },
  'myShop.emptySubtitle': { en: "Add items to get started", hi: "Items add karke shuru karo", te: "Items add chesi start cheyandi" },
  'myShop.itemCount': {
    en: "{done} of {total} done",
    hi: "{total} mein se {done} ho gaye",
    te: "{total} lo {done} ayyaayi",
  },
  'myShop.addPlaceholder': {
    en: "Add item... (milk, rice, tomatoes)",
    hi: "Item add karo... (doodh, chawal, tamatar)",
    te: "Item add cheyandi... (paalu, biyyam, tomato)",
  },
  'myShop.emptyTitle': { en: "No Items Yet", hi: "Koi Items Nahi", te: "Items Ledhu" },
  'myShop.emptyText': {
    en: "Add grocery items you need to buy.\nTap to check off, tap name to edit.",
    hi: "Jo grocery items kharidne hain woh add karo.\nTap karke check karo, naam tap karke edit karo.",
    te: "Konaalsinaa grocery items add cheyandi.\nCheck cheyataniki tap cheyandi, edit cheyataniki peru tap cheyandi.",
  },
  'myShop.deleteTitle': { en: "Delete Item", hi: "Item Delete Karo", te: "Item Delete Cheyandi" },
  'myShop.deleteMsg': {
    en: 'Remove "{name}" from your shopping list?',
    hi: '"{name}" ko shopping list se hatayein?',
    te: '"{name}" ni shopping list lo nunchi teeyalaa?',
  },
  'myShop.clearCheckedTitle': {
    en: "Clear Checked Items",
    hi: "Checked Items Hatao",
    te: "Checked Items Teeyandi",
  },
  'myShop.clearCheckedMsg': {
    en: "Remove {count} checked item(s)?",
    hi: "{count} checked items hatayein?",
    te: "{count} checked items teeyalaa?",
  },
  'myShop.clearChecked': {
    en: "Clear {count} checked item(s)",
    hi: "{count} checked items hatao",
    te: "{count} checked items teeyandi",
  },

  // ===== Toast Notifications =====
  'toast.addedToFavorites': { en: "Added to Favorites!", hi: "Favorites Mein Add Ho Gaya!", te: "Favorites Lo Add Ayyindhi!" },
  'toast.removedFromFavorites': { en: "Removed from Favorites", hi: "Favorites Se Hataya", te: "Favorites Lo Nunchi Teesindhi" },
  'toast.addedToShoppingList': { en: "Added to Shopping List!", hi: "Shopping List Mein Add Ho Gaya!", te: "Shopping List Lo Add Ayyindhi!" },
  'toast.streakMilestone': { en: "{count}-Day Cooking Streak!", hi: "{count} Din Ki Cooking Streak!", te: "{count} Rojula Cooking Streak!" },
  'toast.badgeUnlocked': { en: "Badge Unlocked: {name}!", hi: "Badge Mila: {name}!", te: "Badge Unlock Ayyindhi: {name}!" },
  'toast.markedAsCooked': { en: "Marked as Cooked!", hi: "Cooked Mark Ho Gaya!", te: "Cooked Mark Ayyindhi!" },
  'toast.challengeComplete': { en: "Daily Challenge Complete!", hi: "Daily Challenge Complete!", te: "Daily Challenge Complete!" },

  // ===== Recipe - Mark as Cooked =====
  'recipe.markAsCooked': { en: "I Cooked This!", hi: "Maine Ye Banaya!", te: "Nenu Ee Vanta Chesanu!" },
  'recipe.alreadyCooked': { en: "Cooked Today", hi: "Aaj Bana Chuka", te: "Ee Roju Chesanu" },

  // ===== Streak =====
  'streak.dayStreak': { en: "{count} day streak", hi: "{count} din ki streak", te: "{count} rojula streak" },
  'streak.cookToday': { en: "Cook today to keep it!", hi: "Streak rakhne ke liye aaj cook karo!", te: "Streak kosam ee roju cook cheyandi!" },
  'streak.noCookYet': { en: "Cook something today!", hi: "Aaj kuch banao!", te: "Ee roju emainaa cheyandi!" },
  'streak.newStreak': { en: "Start your streak!", hi: "Streak shuru karo!", te: "Streak start cheyandi!" },

  // ===== Stats Screen =====
  'stats.title': { en: "Cooking Stats", hi: "Cooking Stats", te: "Cooking Stats" },
  'stats.currentStreak': { en: "Current Streak", hi: "Current Streak", te: "Current Streak" },
  'stats.bestStreak': { en: "Best Streak", hi: "Best Streak", te: "Best Streak" },
  'stats.totalCooked': { en: "Meals Cooked", hi: "Meals Cooked", te: "Meals Cooked" },
  'stats.uniqueDishes': { en: "Unique Dishes", hi: "Unique Dishes", te: "Unique Dishes" },
  'stats.daysActive': { en: "Days Active", hi: "Days Active", te: "Days Active" },
  'stats.topCuisine': { en: "Top Cuisine", hi: "Top Cuisine", te: "Top Cuisine" },
  'stats.cookingCalendar': { en: "Cooking Calendar", hi: "Cooking Calendar", te: "Cooking Calendar" },
  'stats.badges': { en: "Badges", hi: "Badges", te: "Badges" },
  'stats.recentlyCooked': { en: "Recently Cooked", hi: "Recently Cooked", te: "Recently Cooked" },
  'stats.locked': { en: "Locked", hi: "Locked", te: "Locked" },
  'stats.earned': { en: "{count} of {total} earned", hi: "{total} mein se {count} mile", te: "{total} lo {count} vachaayi" },
  'stats.noCookingYet': { en: "Start cooking to see your stats!", hi: "Stats dekhne ke liye cooking shuru karo!", te: "Stats choodataniki cooking start cheyandi!" },
  'stats.days': { en: "days", hi: "din", te: "rojulu" },
  'stats.rateYourDishes': { en: "Rate Your Dishes", hi: "Apne Dishes Rate Karo", te: "Mee Dishes Rate Cheyandi" },
  'stats.allRated': { en: "All recipes rated!", hi: "Sab recipes rate ho gayi!", te: "Anni recipes rate ayyaayi!" },

  // ===== Badges =====
  'badge.firstMeal': { en: "First Meal", hi: "Pehla Khana", te: "Modati Vanta" },
  'badge.firstMealDesc': { en: "Cook your first recipe", hi: "Apna pehla recipe banao", te: "Mee modati recipe cheyandi" },
  'badge.homeCook': { en: "Home Cook", hi: "Home Cook", te: "Home Cook" },
  'badge.homeCookDesc': { en: "Cook 5 recipes", hi: "5 recipes banao", te: "5 recipes cheyandi" },
  'badge.chefMode': { en: "Chef Mode", hi: "Chef Mode", te: "Chef Mode" },
  'badge.chefModeDesc': { en: "Cook 25 recipes", hi: "25 recipes banao", te: "25 recipes cheyandi" },
  'badge.masterChef': { en: "Master Chef", hi: "Master Chef", te: "Master Chef" },
  'badge.masterChefDesc': { en: "Cook 50 recipes", hi: "50 recipes banao", te: "50 recipes cheyandi" },
  'badge.onFire': { en: "On Fire", hi: "On Fire", te: "On Fire" },
  'badge.onFireDesc': { en: "3-day cooking streak", hi: "3 din ki cooking streak", te: "3 rojula cooking streak" },
  'badge.weekWarrior': { en: "Week Warrior", hi: "Week Warrior", te: "Week Warrior" },
  'badge.weekWarriorDesc': { en: "7-day cooking streak", hi: "7 din ki cooking streak", te: "7 rojula cooking streak" },
  'badge.monthlyMaster': { en: "Monthly Master", hi: "Monthly Master", te: "Monthly Master" },
  'badge.monthlyMasterDesc': { en: "30-day cooking streak", hi: "30 din ki cooking streak", te: "30 rojula cooking streak" },
  'badge.explorer': { en: "Explorer", hi: "Explorer", te: "Explorer" },
  'badge.explorerDesc': { en: "Cook 10 unique dishes", hi: "10 alag dishes banao", te: "10 different dishes cheyandi" },
  'badge.worldTaste': { en: "World Taste", hi: "World Taste", te: "World Taste" },
  'badge.worldTasteDesc': { en: "Cook from 3 cuisines", hi: "3 cuisines se cook karo", te: "3 cuisines nunchi cook cheyandi" },
  'badge.veggieExplorer': { en: "Veggie Explorer", hi: "Veggie Explorer", te: "Veggie Explorer" },
  'badge.veggieExplorerDesc': { en: "Use 20 different ingredients", hi: "20 alag ingredients use karo", te: "20 different ingredients use cheyandi" },
  'badge.collector': { en: "Collector", hi: "Collector", te: "Collector" },
  'badge.collectorDesc': { en: "Save 10 favorites", hi: "10 favorites save karo", te: "10 favorites save cheyandi" },
  'badge.planner': { en: "Planner", hi: "Planner", te: "Planner" },
  'badge.plannerDesc': { en: "Generate 10 meal plans", hi: "10 meal plans banao", te: "10 meal plans create cheyandi" },
  'badge.critic': { en: "Critic", hi: "Critic", te: "Critic" },
  'badge.criticDesc': { en: "Rate 10 recipes", hi: "10 recipes rate karo", te: "10 recipes rate cheyandi" },
  'badge.earlyBird': { en: "Early Bird", hi: "Early Bird", te: "Early Bird" },
  'badge.earlyBirdDesc': { en: "Cook a breakfast dish", hi: "Breakfast banao", te: "Breakfast cheyandi" },

  // ===== Daily Challenge =====
  'challenge.daily': { en: "Daily Challenge", hi: "Aaj Ka Challenge", te: "Ee Roju Challenge" },
  'challenge.cookBreakfast': { en: "Cook a breakfast dish", hi: "Breakfast banao", te: "Breakfast cheyandi" },
  'challenge.cookBreakfastDesc': { en: "Make something delicious this morning!", hi: "Subah kuch tasty banao!", te: "Udayam emainaa ruchigaa cheyandi!" },
  'challenge.tryNewDish': { en: "Try something new", hi: "Kuch naya try karo", te: "Kothadi try cheyandi" },
  'challenge.tryNewDishDesc': { en: "Cook a dish you haven't made before", hi: "Jo pehle nahi banaya woh banao", te: "Intha varaku cheyyani vanta cheyandi" },
  'challenge.cookAnything': { en: "Cook any dish", hi: "Kuch bhi banao", te: "Emainaa cheyandi" },
  'challenge.cookAnythingDesc': { en: "Just cook something today!", hi: "Aaj kuch bhi cook karo!", te: "Ee roju emainaa cook cheyandi!" },
  'challenge.twoMeals': { en: "Cook 2 meals today", hi: "Aaj 2 meals banao", te: "Ee roju 2 meals cheyandi" },
  'challenge.twoMealsDesc': { en: "Double the cooking, double the fun!", hi: "Do meals banao, double mazaa!", te: "Rendu meals cheyandi, double fun!" },
  'challenge.fiveIngredients': { en: "Cook with 5+ ingredients", hi: "5+ ingredients se banao", te: "5+ ingredients tho cheyandi" },
  'challenge.fiveIngredientsDesc': { en: "Make a hearty meal with lots of ingredients!", hi: "Bahut saare ingredients se khana banao!", te: "Chaala ingredients tho vanta cheyandi!" },
  'challenge.rateRecipe': { en: "Rate a recipe", hi: "Recipe rate karo", te: "Recipe rate cheyandi" },
  'challenge.rateRecipeDesc': { en: "Cook and rate a dish today!", hi: "Aaj cook karo aur rate karo!", te: "Ee roju cook chesi rate cheyandi!" },
  'challenge.cookLunch': { en: "Cook a lunch dish", hi: "Lunch banao", te: "Lunch cheyandi" },
  'challenge.cookLunchDesc': { en: "Make a delicious afternoon meal!", hi: "Dopahar ka tasty khana banao!", te: "Madhyaanam ruchi gaa vanta cheyandi!" },
  'challenge.cookDinner': { en: "Cook a dinner dish", hi: "Dinner banao", te: "Dinner cheyandi" },
  'challenge.cookDinnerDesc': { en: "End the day with a home-cooked meal!", hi: "Din ko ghar ke khane se khatam karo!", te: "Rojuunu intlo chesina vanta tho end cheyandi!" },

  // ===== Settings - Stats Link =====
  'settings.cookingStats': { en: "Cooking Stats", hi: "Cooking Stats", te: "Cooking Stats" },
  'settings.cookingStatsSubtext': { en: "View your streaks, badges & cooking history", hi: "Apni streaks, badges aur cooking history dekho", te: "Mee streaks, badges mariyu cooking history choodandi" },

  // ===== Recipe Action Bar =====
  'recipe.itemsNeeded': { en: "items needed", hi: "items chahiye", te: "items kaavaali" },
  'recipe.iCookedThis': { en: "I Cooked This!", hi: "Maine Banaya!", te: "Nenu Chesanu!" },

  // ===== Indian-First Consent =====
  'home.noIndianRecipeTitle': { en: "No Indian Recipes Found", hi: "Indian Recipe Nahi Mili", te: "Indian Recipe Dorakaledhu" },
  'home.noIndianRecipeMsg': {
    en: "No Indian recipes found for your ingredients. Would you like to see international recipes?",
    hi: "Aapke ingredients ke liye Indian recipe nahi mili. International recipes dekhna chahenge?",
    te: "Mee ingredients ki Indian recipe dorakaledhu. International recipes choodaalanukunthunnaaraa?",
  },
  'common.yes': { en: "Yes", hi: "Haan", te: "Avunu" },
  'common.no': { en: "No", hi: "Nahi", te: "Vaddu" },
  'mealPlan.incompleteTitle': { en: "Incomplete Meal Plan", hi: "Adhura Meal Plan", te: "Sampoornamu Kaani Meal Plan" },
  'mealPlan.someSlotsMissing': {
    en: "Some meal slots are empty. Would you like to fill them with international recipes?",
    hi: "Kuch meal slots khaali hain. International recipes se fill karna chahenge?",
    te: "Konni meal slots khaali gaa unnayi. International recipes tho fill cheyaalanukunthunnaaraa?",
  },

  // ===== Common =====
  'common.cancel': { en: "Cancel", hi: "Cancel", te: "Cancel" },
  'common.delete': { en: "Delete", hi: "Delete", te: "Delete" },
  'common.swap': { en: "Swap", hi: "Swap", te: "Swap" },
  'common.ok': { en: "OK", hi: "OK", te: "OK" },
  'common.error': { en: "Error", hi: "Error", te: "Error" },
};

export default translations;
