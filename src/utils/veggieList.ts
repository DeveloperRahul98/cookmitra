import { Vegetable } from './types';

export const VEGGIE_LIST: Vegetable[] = [
  // Leafy Greens
  { id: 'spinach', name: 'Spinach', hindiName: 'Palak', teluguName: 'Paalakura', category: 'leafy', emoji: '🥬' },
  { id: 'fenugreek', name: 'Fenugreek Leaves', hindiName: 'Methi', teluguName: 'Menthi Kura', category: 'leafy', emoji: '🌿' },
  { id: 'mustard-greens', name: 'Mustard Greens', hindiName: 'Sarson', teluguName: 'Aavalu', category: 'leafy', emoji: '🥬' },
  { id: 'amaranth', name: 'Amaranth Leaves', hindiName: 'Chaulai', teluguName: 'Thotakura', category: 'leafy', emoji: '🌿' },
  { id: 'coriander', name: 'Coriander Leaves', hindiName: 'Dhaniya', teluguName: 'Kothimeera', category: 'leafy', emoji: '🌿' },
  { id: 'mint', name: 'Mint Leaves', hindiName: 'Pudina', teluguName: 'Pudina', category: 'leafy', emoji: '🌿' },
  { id: 'curry-leaves', name: 'Curry Leaves', hindiName: 'Kadi Patta', teluguName: 'Karivepaku', category: 'leafy', emoji: '🍃' },
  { id: 'drumstick-leaves', name: 'Drumstick Leaves', hindiName: 'Moringa', teluguName: 'Munagaku', category: 'leafy', emoji: '🌿' },

  // Root Vegetables
  { id: 'potato', name: 'Potato', hindiName: 'Aloo', teluguName: 'Bangaladumpa', category: 'root', emoji: '🥔' },
  { id: 'carrot', name: 'Carrot', hindiName: 'Gajar', teluguName: 'Carrot', category: 'root', emoji: '🥕' },
  { id: 'beetroot', name: 'Beetroot', hindiName: 'Chukandar', teluguName: 'Beetroot', category: 'root', emoji: '🟣' },
  { id: 'radish', name: 'Radish', hindiName: 'Mooli', teluguName: 'Mullangi', category: 'root', emoji: '🟤' },
  { id: 'sweet-potato', name: 'Sweet Potato', hindiName: 'Shakarkandi', teluguName: 'Chilakada Dumpa', category: 'root', emoji: '🍠' },
  { id: 'turnip', name: 'Turnip', hindiName: 'Shalgam', teluguName: 'Turnip', category: 'root', emoji: '🟤' },
  { id: 'yam', name: 'Yam', hindiName: 'Suran', teluguName: 'Kanda Dumpa', category: 'root', emoji: '🟤' },
  { id: 'colocasia', name: 'Colocasia', hindiName: 'Arbi', teluguName: 'Chamagadda', category: 'root', emoji: '🟤' },

  // Gourds
  { id: 'bottle-gourd', name: 'Bottle Gourd', hindiName: 'Lauki', teluguName: 'Sorakaya', category: 'gourd', emoji: '🥒' },
  { id: 'bitter-gourd', name: 'Bitter Gourd', hindiName: 'Karela', teluguName: 'Kakarakaya', category: 'gourd', emoji: '🥒' },
  { id: 'ridge-gourd', name: 'Ridge Gourd', hindiName: 'Turai', teluguName: 'Beerakaya', category: 'gourd', emoji: '🥒' },
  { id: 'snake-gourd', name: 'Snake Gourd', hindiName: 'Chichinda', teluguName: 'Potlakaya', category: 'gourd', emoji: '🥒' },
  { id: 'pointed-gourd', name: 'Pointed Gourd', hindiName: 'Parwal', teluguName: 'Parwal', category: 'gourd', emoji: '🥒' },
  { id: 'ivy-gourd', name: 'Ivy Gourd', hindiName: 'Tindora', teluguName: 'Dondakaya', category: 'gourd', emoji: '🥒' },
  { id: 'pumpkin', name: 'Pumpkin', hindiName: 'Kaddu', teluguName: 'Gummadikaya', category: 'gourd', emoji: '🎃' },
  { id: 'cucumber', name: 'Cucumber', hindiName: 'Kheera', teluguName: 'Dosakaya', category: 'gourd', emoji: '🥒' },
  { id: 'zucchini', name: 'Zucchini', hindiName: 'Zucchini', teluguName: 'Zucchini', category: 'gourd', emoji: '🥒' },

  // Cruciferous
  { id: 'cauliflower', name: 'Cauliflower', hindiName: 'Gobi', teluguName: 'Cauliflower', category: 'cruciferous', emoji: '🥦' },
  { id: 'cabbage', name: 'Cabbage', hindiName: 'Patta Gobi', teluguName: 'Cabbage', category: 'cruciferous', emoji: '🥬' },
  { id: 'broccoli', name: 'Broccoli', hindiName: 'Broccoli', teluguName: 'Broccoli', category: 'cruciferous', emoji: '🥦' },

  // Legume Vegetables
  { id: 'green-peas', name: 'Green Peas', hindiName: 'Matar', teluguName: 'Bathaani', category: 'legume', emoji: '🟢' },
  { id: 'french-beans', name: 'French Beans', hindiName: 'Beans', teluguName: 'Chikkudukaya', category: 'legume', emoji: '🫘' },
  { id: 'cluster-beans', name: 'Cluster Beans', hindiName: 'Guar Phali', teluguName: 'Goruchikkudu', category: 'legume', emoji: '🫘' },
  { id: 'broad-beans', name: 'Broad Beans', hindiName: 'Sem', teluguName: 'Chikkudukaya', category: 'legume', emoji: '🫘' },

  // Others
  { id: 'tomato', name: 'Tomato', hindiName: 'Tamatar', teluguName: 'Tomato', category: 'other', emoji: '🍅' },
  { id: 'okra', name: 'Okra', hindiName: 'Bhindi', teluguName: 'Bendakaya', category: 'other', emoji: '🟢' },
  { id: 'eggplant', name: 'Eggplant', hindiName: 'Baingan', teluguName: 'Vankaya', category: 'other', emoji: '🍆' },
  { id: 'capsicum', name: 'Capsicum', hindiName: 'Shimla Mirch', teluguName: 'Capsicum', category: 'other', emoji: '🫑' },
  { id: 'corn', name: 'Corn', hindiName: 'Makka', teluguName: 'Mokka Jonnalu', category: 'other', emoji: '🌽' },
  { id: 'mushroom', name: 'Mushroom', hindiName: 'Mushroom', teluguName: 'Puttugaddalu', category: 'other', emoji: '🍄' },
  { id: 'drumstick', name: 'Drumstick', hindiName: 'Sahjan', teluguName: 'Mulakkada', category: 'other', emoji: '🟤' },
  { id: 'raw-banana', name: 'Raw Banana', hindiName: 'Kachha Kela', teluguName: 'Arati Kaya', category: 'other', emoji: '🍌' },
  { id: 'jackfruit', name: 'Raw Jackfruit', hindiName: 'Kathal', teluguName: 'Panasa Kaya', category: 'other', emoji: '🟡' },
  { id: 'lotus-stem', name: 'Lotus Stem', hindiName: 'Kamal Kakdi', teluguName: 'Thamara Dumpa', category: 'other', emoji: '🌸' },
  { id: 'onion', name: 'Onion', hindiName: 'Pyaaz', teluguName: 'Ullipaya', category: 'other', emoji: '🧅' },
  { id: 'garlic', name: 'Garlic', hindiName: 'Lahsun', teluguName: 'Vellulli', category: 'other', emoji: '🧄' },
  { id: 'ginger', name: 'Ginger', hindiName: 'Adrak', teluguName: 'Allam', category: 'root', emoji: '🫚' },
  { id: 'green-chilli', name: 'Green Chilli', hindiName: 'Hari Mirch', teluguName: 'Pachi Mirapa', category: 'other', emoji: '🌶️' },
  { id: 'lemon', name: 'Lemon', hindiName: 'Nimbu', teluguName: 'Nimma Kaya', category: 'other', emoji: '🍋' },

  // Non-Veg / Protein
  { id: 'chicken', name: 'Chicken', hindiName: 'Murgi', teluguName: 'Kodi', category: 'protein', emoji: '🍗' },
  { id: 'eggs', name: 'Eggs', hindiName: 'Ande', teluguName: 'Gudlu', category: 'protein', emoji: '🥚' },
  { id: 'mutton', name: 'Mutton', hindiName: 'Mutton', teluguName: 'Mamsam', category: 'protein', emoji: '🥩' },
  { id: 'fish', name: 'Fish', hindiName: 'Machli', teluguName: 'Chepalu', category: 'protein', emoji: '🐟' },
  { id: 'prawns', name: 'Prawns', hindiName: 'Jhinga', teluguName: 'Royyalu', category: 'protein', emoji: '🦐' },
  { id: 'lamb', name: 'Lamb', hindiName: 'Lamb', teluguName: 'Gorre Mamsam', category: 'protein', emoji: '🥩' },
  { id: 'keema', name: 'Minced Meat', hindiName: 'Keema', teluguName: 'Keema', category: 'protein', emoji: '🥩' },
];

export const PANTRY_STAPLES = [
  'Cooking Oil', 'Ghee',
  'Turmeric (Haldi)', 'Red Chili Powder', 'Cumin Seeds (Jeera)',
  'Coriander Powder (Dhaniya)', 'Garam Masala', 'Mustard Seeds (Rai)',
  'Salt', 'Black Pepper',
  'Rice', 'Wheat Flour (Atta)', 'Besan (Gram Flour)',
  'Toor Dal', 'Moong Dal', 'Chana Dal', 'Urad Dal',
  'Milk', 'Curd (Yogurt)', 'Paneer',
  'Onion', 'Garlic', 'Ginger', 'Green Chilies',
  'Lemon', 'Tamarind',
];

export const CUISINE_OPTIONS = [
  { tag: 'north-indian', label: 'North Indian', emoji: '🫓' },
  { tag: 'south-indian', label: 'South Indian', emoji: '🥥' },
  { tag: 'maharashtrian', label: 'Maharashtrian', emoji: '🌶️' },
  { tag: 'gujarati', label: 'Gujarati', emoji: '🍛' },
  { tag: 'hyderabadi', label: 'Hyderabadi', emoji: '🍗' },
  { tag: 'kashmiri', label: 'Kashmiri', emoji: '🏔️' },
  { tag: 'indo-chinese', label: 'Indo-Chinese', emoji: '🥡' },
  { tag: 'coastal', label: 'Coastal', emoji: '🐟' },
];

export const CATEGORY_LABELS: Record<string, string> = {
  leafy: 'Leafy Greens',
  root: 'Root Vegetables',
  gourd: 'Gourds',
  cruciferous: 'Cruciferous',
  legume: 'Beans & Peas',
  other: 'Other Vegetables',
  protein: 'Non-Veg / Protein',
};
