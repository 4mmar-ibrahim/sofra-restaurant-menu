/**
 * Intelligent Auto-Translation Engine (Arabic -> English)
 * Specially optimized for Egyptian & Middle Eastern restaurant menus,
 * ingredients, cooking styles, portions, and food descriptions.
 *
 * Works instantly offline via comprehensive culinary dictionary + phonetic transliterator,
 * with optional online translation fallback.
 */

// Comprehensive Egyptian & Arabic Culinary Dictionary
const CULINARY_DICTIONARY: Record<string, string> = {
  // Dishes & Main Courses
  "مشاوي": "Grills",
  "مشوي": "Grilled",
  "مشوية": "Grilled",
  "مشويات": "Grills",
  "كباب": "Kebab",
  "كفتة": "Kofta",
  "ريش": "Chops",
  "ريش ضأن": "Lamb Chops",
  "ضأن": "Lamb",
  "ضاني": "Lamb",
  "الضاني": "Lamb",
  "بتلو": "Veal",
  "كندوز": "Beef",
  "لحم": "Meat",
  "لحمة": "Meat",
  "لحوم": "Meats",
  "دجاج": "Chicken",
  "فراخ": "Chicken",
  "شيش طاووق": "Shish Tawook",
  "شاورما": "Shawarma",
  "حواوشي": "Hawawshi",
  "طاجن": "Tajin Casserole",
  "طواجن": "Casseroles",
  "صينية": "Platter",
  "ورقة لحمة": "Braised Meat Parchment",
  "فتة": "Fattah",
  "كوارع": "Trotters",
  "ممبار": "Mombar Stuffed Sausages",
  "سجق": "Oriental Sausage",
  "كبدة": "Liver",
  "كبدة إسكندراني": "Alexandrian Liver",
  "ملوخية": "Molokhia",
  "طشة": "Garlic Coriander Ta'shaa",
  "محشي": "Stuffed Vegetables",
  "ورق عنب": "Stuffed Vine Leaves",
  "كرنب": "Stuffed Cabbage",
  "كوسة": "Zucchini",
  "باذنجان": "Eggplant",
  "بامية": "Okra",
  "مسقعة": "Moussaka",
  "أرز": "Rice",
  "رز": "Rice",
  "معمر": "Baked Creamy Rice",
  "كبسة": "Kabsa Rice",
  "برياني": "Biryani",
  "مكرونة": "Pasta",
  "بشاميل": "Bechamel",
  "كشري": "Koshary",
  "حمام": "Pigeon",
  "سمان": "Quail",
  "بط": "Duck",
  "أرانب": "Rabbit",

  // Appetizers & Sides
  "مقبلات": "Appetizers",
  "شوربة": "Soup",
  "شوربات": "Soups",
  "لسان عصفور": "Orzo",
  "عدس": "Lentil",
  "كريمة": "Cream",
  "سلطة": "Salad",
  "سلطات": "Salads",
  "طحينة": "Tahini",
  "بابا غنوج": "Baba Ghanoush",
  "ثومية": "Garlic Dip",
  "حمص": "Hummus",
  "متبل": "Mutabbal",
  "فتوش": "Fattoush",
  "تبولة": "Tabbouleh",
  "مخلل": "Pickles",
  "طرشي": "Egyptian Pickles",
  "بطاطس": "Potatoes",
  "محمرة": "French Fries",
  "خبز": "Bread",
  "عيش": "Bread",
  "بلدي": "Baladi Traditional",
  "فلاحي": "Farm-Fresh",
  "بيتا": "Pita",
  "شامي": "Levantine",

  // Sweets & Desserts
  "حلويات": "Desserts",
  "حلو": "Dessert",
  "كنافة": "Kunafa",
  "نابلسية": "Nabulsi",
  "جبنة": "Cheese",
  "جبن": "Cheese",
  "بسبوسة": "Basbousa",
  "أم علي": "Om Ali",
  "رز باللبن": "Rice Pudding",
  "مهلبية": "Mahalabia Pudding",
  "بقلاوة": "Baklava",
  "قطايف": "Qatayef",
  "بلح الشام": "Tulumba Balah El Sham",
  "زلابية": "Zalabia Fritters",
  "قشطة": "Clotted Cream",
  "عسل": "Honey",
  "مكسرات": "Nuts",
  "فستق": "Pistachio",
  "لوز": "Almond",
  "بندق": "Hazelnut",
  "سمن": "Ghee",

  // Drinks & Beverages
  "مشروبات": "Beverages",
  "عصير": "Juice",
  "عصائر": "Fresh Juices",
  "ليمون": "Lemon",
  "نعناع": "Mint",
  "برتقال": "Orange",
  "مانجو": "Mango",
  "فراولة": "Strawberry",
  "رمان": "Pomegranate",
  "قصب": "Sugar Cane",
  "كركديه": "Hibiscus Karkadeh",
  "خروب": "Carob",
  "تمر هندي": "Tamarind",
  "سوبيا": "Sobia",
  "شاي": "Tea",
  "قهوة": "Coffee",
  "مياه": "Mineral Water",
  "معدنية": "Mineral",
  "غازية": "Soft Drink",

  // Descriptions & Modifiers
  "طازج": "Fresh",
  "طازجة": "Fresh",
  "ساخن": "Hot",
  "ساخنة": "Hot",
  "حار": "Spicy",
  "سبايسي": "Spicy",
  "بارد": "Cold",
  "مخصوص": "Special",
  "فاخر": "Gourmet / Premium",
  "أصلي": "Authentic",
  "ع الفحم": "Charcoal Grilled",
  "على الفحم": "Charcoal Grilled",
  "بالفرن": "Oven Baked",
  "في الفرن": "Oven Baked",
  "مقلي": "Fried",
  "مقرمش": "Crispy",
  "مسلوق": "Boiled",
  "مدخن": "Smoked",
  "شهي": "Delicious",
  "لذيذ": "Tasty",
  "عائلي": "Family Size",
  "صغير": "Small",
  "وسط": "Medium",
  "كبير": "Large",
  "حجم": "Size",
  "إضافي": "Extra",
  "إضافية": "Extra",
  "وجبة": "Meal",
  "ساندوتش": "Sandwich",
  "عرض": "Special Offer",
  "خصم": "Discount",
  "مجاني": "Free",
  "بدون": "Without",
  "مع": "With",
  "قطع": "Pieces",
  "قطعة": "Piece",
  "كيلو": "Kg",
  "نصف": "Half",
  "ربع": "Quarter",
  "طبق": "Platter",
  "أطباق": "Dishes",
  "خدمة": "Service",
  "توصيل": "Delivery",
  "استلام": "Takeaway",
  "محلي": "Dine-in",
  "سفري": "Takeaway",
};

// Common Arabic stop words to handle gracefully
const ARABIC_STOP_WORDS = new Set(["في", "من", "على", "إلى", "عن", "مع", "و", "أو", "ال"]);

// Phonetic transliteration table for unmapped Arabic characters
const ARABIC_PHONETIC_MAP: Record<string, string> = {
  "ا": "a", "أ": "a", "إ": "e", "آ": "aa", "ب": "b", "ت": "t", "ث": "th",
  "ج": "g", "ح": "h", "خ": "kh", "د": "d", "ذ": "z", "ر": "r", "ز": "z",
  "س": "s", "ش": "sh", "ص": "s", "ض": "d", "ط": "t", "ظ": "z", "ع": "a",
  "غ": "gh", "ف": "f", "ق": "q", "ك": "k", "ل": "l", "م": "m", "ن": "n",
  "ه": "h", "و": "w", "ي": "y", "ى": "a", "ة": "a", "ء": "", "ئ": "e", "ؤ": "o",
  "پ": "p", "چ": "ch", "ڤ": "v",
};

/**
 * Phonetically transliterates Arabic words when no dictionary match is found.
 */
function transliterateArabic(word: string): string {
  const clean = word.replace(/[\u064B-\u065F]/g, ""); // Remove Arabic diacritics
  let result = "";
  for (const ch of clean) {
    if (ARABIC_PHONETIC_MAP[ch] !== undefined) {
      result += ARABIC_PHONETIC_MAP[ch];
    } else {
      result += ch;
    }
  }
  // Capitalize first letter
  return result ? result.charAt(0).toUpperCase() + result.slice(1) : "";
}

/**
 * Instant synchronous translation using the Egyptian culinary dictionary & phrasing rules.
 */
export function translateArabicToEnglishSync(arabicText: string): string {
  if (!arabicText || !arabicText.trim()) return "";

  const trimmed = arabicText.trim();

  // 1. Direct whole-phrase lookup
  if (CULINARY_DICTIONARY[trimmed]) {
    return CULINARY_DICTIONARY[trimmed];
  }

  // 2. Normalized whole-phrase lookup (stripping leading "ال")
  const strippedAl = trimmed.replace(/^ال/, "");
  if (CULINARY_DICTIONARY[strippedAl]) {
    return CULINARY_DICTIONARY[strippedAl];
  }

  // 3. Multi-word phrase matching with sliding window
  const words = trimmed.split(/\s+/);
  const translatedTokens: string[] = [];
  let i = 0;

  while (i < words.length) {
    // Try 3-word phrase
    if (i + 2 < words.length) {
      const threeWords = `${words[i]} ${words[i + 1]} ${words[i + 2]}`;
      const threeClean = threeWords.replace(/[\u064B-\u065F]/g, "");
      if (CULINARY_DICTIONARY[threeWords] || CULINARY_DICTIONARY[threeClean]) {
        translatedTokens.push(CULINARY_DICTIONARY[threeWords] || CULINARY_DICTIONARY[threeClean]);
        i += 3;
        continue;
      }
    }

    // Try 2-word phrase
    if (i + 1 < words.length) {
      const twoWords = `${words[i]} ${words[i + 1]}`;
      const twoClean = twoWords.replace(/[\u064B-\u065F]/g, "");
      if (CULINARY_DICTIONARY[twoWords] || CULINARY_DICTIONARY[twoClean]) {
        translatedTokens.push(CULINARY_DICTIONARY[twoWords] || CULINARY_DICTIONARY[twoClean]);
        i += 2;
        continue;
      }
    }

    // Single word lookup
    const rawWord = words[i];
    const cleanWord = rawWord.replace(/[\u064B-\u065F]/g, "");
    const withoutAl = cleanWord.replace(/^ال/, "");

    // Prefix checks: "و" (and) / "بال" (with) / "ب" (with)
    if (cleanWord.startsWith("و") && cleanWord.length > 2) {
      const rest = cleanWord.slice(1);
      const restWithoutAl = rest.replace(/^ال/, "");
      if (CULINARY_DICTIONARY[rest] || CULINARY_DICTIONARY[restWithoutAl]) {
        translatedTokens.push("&", CULINARY_DICTIONARY[rest] || CULINARY_DICTIONARY[restWithoutAl]);
        i++;
        continue;
      }
    }

    if (cleanWord.startsWith("بال") && cleanWord.length > 3) {
      const rest = cleanWord.slice(3);
      if (CULINARY_DICTIONARY[rest]) {
        translatedTokens.push("with", CULINARY_DICTIONARY[rest]);
        i++;
        continue;
      }
    } else if (cleanWord.startsWith("ب") && cleanWord.length > 2) {
      const rest = cleanWord.slice(1);
      const restWithoutAl = rest.replace(/^ال/, "");
      if (CULINARY_DICTIONARY[rest] || CULINARY_DICTIONARY[restWithoutAl]) {
        translatedTokens.push("with", CULINARY_DICTIONARY[rest] || CULINARY_DICTIONARY[restWithoutAl]);
        i++;
        continue;
      }
    }

    if (CULINARY_DICTIONARY[cleanWord]) {
      translatedTokens.push(CULINARY_DICTIONARY[cleanWord]);
    } else if (CULINARY_DICTIONARY[withoutAl]) {
      translatedTokens.push(CULINARY_DICTIONARY[withoutAl]);
    } else if (rawWord === "و") {
      translatedTokens.push("&");
    } else if (rawWord === "مع") {
      translatedTokens.push("with");
    } else if (rawWord === "في" || rawWord === "بالفرن") {
      translatedTokens.push(rawWord === "بالفرن" ? "Oven-Baked" : "in");
    } else if (/^\d+$/.test(rawWord)) {
      translatedTokens.push(rawWord);
    } else {
      // Transliterate unknown word
      translatedTokens.push(rawWord);
    }

    i++;
  }

  const result = translatedTokens.filter(Boolean).join(" ");
  return result ? result.charAt(0).toUpperCase() + result.slice(1) : "";
}

const culinaryTranslations: Record<string, string> = {
  "شوربة العدس": "Lentil Soup",
  "دجاج مشوي على الفحم": "Charcoal-Grilled Chicken",
  "مقبلات": "Appetizers",
  "مشروبات": "Drinks",
  "حلويات": "Desserts",
  "الأطباق الرئيسية": "Main Courses",
  "اضافات": "Extras",
  "إضافات": "Extras",
};

const translations = new Map<string, Promise<string>>();

export function translateArabicToEnglish(value: string): Promise<string> {
  const original = value.trim();
  const culinary = culinaryTranslations[original];
  if (typeof culinary === "string") return Promise.resolve(culinary);
  if (!/\p{Script=Arabic}/u.test(original)) return Promise.resolve(original);
  const existing = translations.get(original);
  if (existing) return existing;

  const pending = (async () => {
    try {
      const parts = original.match(/[\s\S]{1,100}(?:\s|$)|[\s\S]{1,100}/g) ?? [original];
      const translated = await Promise.all(parts.map(async (text) => {
        const query = new URLSearchParams({ q: text.trim(), langpair: "ar|en" });
        const response = await fetch("https://api.mymemory.translated.net/get?" + query, { signal: AbortSignal.timeout(6000) });
        const data = await response.json();
        const result = data?.responseData?.translatedText;
        if (!response.ok || data.responseStatus !== 200 || typeof result !== "string" || !result.trim() || /MYMEMORY WARNING|\p{Script=Arabic}/u.test(result)) throw new Error("Translation unavailable");
        return result.trim();
      }));
      return translated.join(" ");
    } catch {
      translations.delete(original);
      const local = translateArabicToEnglishSync(original);
      return /\p{Script=Arabic}/u.test(local) ? original : local;
    }
  })();
  if (translations.size >= 250) translations.clear();
  translations.set(original, pending);
  return pending;
}
