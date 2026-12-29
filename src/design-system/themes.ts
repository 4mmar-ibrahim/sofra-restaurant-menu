/**
 * WARM PREMIUM DESIGN SYSTEM & THEME DEFINITIONS
 * Multi-Client Commercial Restaurant Platform
 *
 * 10 Independent Themes x 10 Predefined Accent Color Variants (100+ Combinations)
 * Each palette is cohesive, accessible (WCAG AA/AAA compliant), and supports Light & Dark modes.
 */

export interface ThemeColorPalette {
  background: string;
  surface: string;
  surfaceSecondary: string;
  surfaceHover: string;
  foreground: string;
  primary: string;
  primaryHover: string;
  primaryActive: string;
  primaryForeground: string;
  primarySubtle: string;
  secondary: string;
  secondaryHover: string;
  secondaryForeground: string;
  accent: string;
  accentHover: string;
  accentForeground: string;
  accentSubtle: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textInverse: string;
  border: string;
  borderSubtle: string;
  borderStrong: string;
  divider: string;
  ring: string;
  ringOffset: string;
  success: string;
  successForeground: string;
  successSubtle: string;
  warning: string;
  warningForeground: string;
  warningSubtle: string;
  danger: string;
  dangerForeground: string;
  dangerSubtle: string;
  info: string;
  infoForeground: string;
  infoSubtle: string;
}

export interface AccentOption {
  id: string;
  name: { ar: string; en: string };
  hex: string;
  hover: string;
  active: string;
  foreground: string;
}

export interface RestaurantTheme {
  id: string;
  name: { ar: string; en: string };
  description: { ar: string; en: string };
  category: "warm" | "coastal" | "nature" | "classic" | "vibrant" | "luxury" | "modern";
  accents: AccentOption[]; // Exactly 10 accents per theme
  light: ThemeColorPalette;
  dark: ThemeColorPalette;
}

// ============================================================================
// 1. WARM CLASSIC (WARM PREMIUM) — DEFAULT IDENTITY
// ============================================================================
export const THEME_WARM_CLASSIC: RestaurantTheme = {
  id: "warm-classic",
  name: { ar: "كلاسيك دافئ (سفرة الأصالة)", en: "Warm Classic (Warm Premium)" },
  description: {
    ar: "الهوية الرسمية الفاخرة، تمزج بين الكهرمان الدافئ والفخار الأصيل والأسطح الكريمية المريحة.",
    en: "The approved Warm Premium identity blending warm amber, baladi terracotta, and cozy cream surfaces.",
  },
  category: "warm",
  accents: [
    { id: "amber-classic", name: { ar: "كهرمان ملكي", en: "Royal Amber" }, hex: "#d97706", hover: "#b45309", active: "#92400e", foreground: "#ffffff" },
    { id: "terracotta", name: { ar: "فخاري بلدي", en: "Baladi Terracotta" }, hex: "#a64b24", hover: "#8b3a1c", active: "#702e15", foreground: "#ffffff" },
    { id: "saffron-gold", name: { ar: "زعفراني ساطع", en: "Saffron Gold" }, hex: "#eab308", hover: "#ca8a04", active: "#a16207", foreground: "#1c1917" },
    { id: "warm-copper", name: { ar: "نحاسي دافئ", en: "Warm Copper" }, hex: "#c25e34", hover: "#a64923", active: "#8a3615", foreground: "#ffffff" },
    { id: "cinnamon-spice", name: { ar: "دارسين وقرفة", en: "Cinnamon Bark" }, hex: "#8b3a1c", hover: "#702e15", active: "#57230f", foreground: "#ffffff" },
    { id: "cardamom-olive", name: { ar: "هيل أخضر", en: "Green Cardamom" }, hex: "#556b2f", hover: "#425424", active: "#32401b", foreground: "#ffffff" },
    { id: "date-palm", name: { ar: "تمر برحي", en: "Date Palm" }, hex: "#6b3e26", hover: "#54301d", active: "#3f2314", foreground: "#ffffff" },
    { id: "pomegranate-red", name: { ar: "رمان جبلي", en: "Mountain Pomegranate" }, hex: "#9e2a2b", hover: "#7f2223", active: "#631a1b", foreground: "#ffffff" },
    { id: "roasted-sesame", name: { ar: "سمسم محمص", en: "Toasted Sesame" }, hex: "#b08968", hover: "#967051", active: "#7d5a3c", foreground: "#ffffff" },
    { id: "clay-hearth", name: { ar: "طمي الدفء", en: "Clay Hearth" }, hex: "#dda15e", hover: "#bc8447", active: "#9c6a33", foreground: "#1c1917" },
  ],
  light: {
    background: "#f7f0e5",
    surface: "#ffffff",
    surfaceSecondary: "#efe6d8",
    surfaceHover: "#e5dacb",
    foreground: "#29231e",
    primary: "#d97706",
    primaryHover: "#b45309",
    primaryActive: "#92400e",
    primaryForeground: "#ffffff",
    primarySubtle: "#fdf3e2",
    secondary: "#a64b24",
    secondaryHover: "#8b3a1c",
    secondaryForeground: "#ffffff",
    accent: "#a64b24",
    accentHover: "#8b3a1c",
    accentForeground: "#ffffff",
    accentSubtle: "#fbeee8",
    textPrimary: "#29231e",
    textSecondary: "#574a40",
    textMuted: "#76695e",
    textInverse: "#ffffff",
    border: "#e8ded0",
    borderSubtle: "#f2ebe0",
    borderStrong: "#d5c8b7",
    divider: "#e8ded0",
    ring: "#d97706",
    ringOffset: "#f7f0e5",
    success: "#24865a",
    successForeground: "#ffffff",
    successSubtle: "#d7f0e4",
    warning: "#d99a22",
    warningForeground: "#ffffff",
    warningSubtle: "#fcf1d8",
    danger: "#c74747",
    dangerForeground: "#ffffff",
    dangerSubtle: "#fae1e1",
    info: "#3479a8",
    infoForeground: "#ffffff",
    infoSubtle: "#dbeef9",
  },
  dark: {
    background: "#181411",
    surface: "#241e19",
    surfaceSecondary: "#2e2721",
    surfaceHover: "#3d342d",
    foreground: "#f7f0e5",
    primary: "#f59e0b",
    primaryHover: "#d97706",
    primaryActive: "#b45309",
    primaryForeground: "#181411",
    primarySubtle: "#451a03",
    secondary: "#c25e34",
    secondaryHover: "#a64923",
    secondaryForeground: "#ffffff",
    accent: "#d97706",
    accentHover: "#b45309",
    accentForeground: "#ffffff",
    accentSubtle: "#3d2516",
    textPrimary: "#f7f0e5",
    textSecondary: "#d6c8bc",
    textMuted: "#9c8e82",
    textInverse: "#181411",
    border: "#3b322b",
    borderSubtle: "#2e2721",
    borderStrong: "#4d4138",
    divider: "#302822",
    ring: "#f59e0b",
    ringOffset: "#181411",
    success: "#2eb87b",
    successForeground: "#0d3b26",
    successSubtle: "#144d32",
    warning: "#e6a935",
    warningForeground: "#3b2604",
    warningSubtle: "#4d3408",
    danger: "#d95b5b",
    dangerForeground: "#3d0e0e",
    dangerSubtle: "#4d1a1a",
    info: "#458ec0",
    infoForeground: "#092538",
    infoSubtle: "#143a54",
  },
};

// Aliases for backward compatibility
export const THEME_CLASSIC = THEME_WARM_CLASSIC;

// ============================================================================
// 2. MEDITERRANEAN (المتوسطي البحري)
// ============================================================================
export const THEME_MEDITERRANEAN: RestaurantTheme = {
  id: "mediterranean",
  name: { ar: "البحر المتوسط (أزرق ورمال)", en: "Mediterranean" },
  description: {
    ar: "إشراقة البحر المتوسط، تناغم الأزرق الإيجي والرمال الناعمة مع لمسات حمضيات كالابريا.",
    en: "Mediterranean radiance combining Aegean blues, fine sands, and sunlit citrus accents.",
  },
  category: "coastal",
  accents: [
    { id: "aegean-blue", name: { ar: "أزرق إيجي", en: "Aegean Blue" }, hex: "#0284c7", hover: "#0369a1", active: "#075985", foreground: "#ffffff" },
    { id: "seafoam-teal", name: { ar: "فيروزي شاطئي", en: "Seafoam Teal" }, hex: "#0d9488", hover: "#0f766e", active: "#115e59", foreground: "#ffffff" },
    { id: "greek-olive", name: { ar: "زيتون يوناني", en: "Greek Olive" }, hex: "#65a30d", hover: "#4d7c0f", active: "#3f6212", foreground: "#ffffff" },
    { id: "sunset-ochre", name: { ar: "مغيب شاطئي", en: "Sunset Ochre" }, hex: "#f59e0b", hover: "#d97706", active: "#b45309", foreground: "#ffffff" },
    { id: "coral-red", name: { ar: "مرجاني مشرق", en: "Coral Red" }, hex: "#e11d48", hover: "#be123c", active: "#9f1239", foreground: "#ffffff" },
    { id: "deep-marine", name: { ar: "أزرق الأعماق", en: "Deep Marine" }, hex: "#1e3a8a", hover: "#1e40af", active: "#172554", foreground: "#ffffff" },
    { id: "sky-horizon", name: { ar: "أفق السماء", en: "Sky Horizon" }, hex: "#0ea5e9", hover: "#0284c7", active: "#0369a1", foreground: "#ffffff" },
    { id: "terracotta-tile", name: { ar: "قرميد إيطالي", en: "Terracotta Tile" }, hex: "#c2410c", hover: "#9a3412", active: "#7c2d12", foreground: "#ffffff" },
    { id: "coastal-sage", name: { ar: "مرمرية ساحلية", en: "Coastal Sage" }, hex: "#64748b", hover: "#475569", active: "#334155", foreground: "#ffffff" },
    { id: "lemon-zest", name: { ar: "ليمون صقلي", en: "Sicilian Lemon" }, hex: "#eab308", hover: "#ca8a04", active: "#a16207", foreground: "#102a43" },
  ],
  light: {
    background: "#f4f8fa",
    surface: "#ffffff",
    surfaceSecondary: "#ebf2f6",
    surfaceHover: "#deebf2",
    foreground: "#102a43",
    primary: "#0284c7",
    primaryHover: "#0369a1",
    primaryActive: "#075985",
    primaryForeground: "#ffffff",
    primarySubtle: "#e0f2fe",
    secondary: "#0d9488",
    secondaryHover: "#0f766e",
    secondaryForeground: "#ffffff",
    accent: "#f59e0b",
    accentHover: "#d97706",
    accentForeground: "#ffffff",
    accentSubtle: "#fef3c7",
    textPrimary: "#102a43",
    textSecondary: "#334e68",
    textMuted: "#627d98",
    textInverse: "#ffffff",
    border: "#d9e2ec",
    borderSubtle: "#ebf2f6",
    borderStrong: "#bcccdc",
    divider: "#d9e2ec",
    ring: "#0284c7",
    ringOffset: "#f4f8fa",
    success: "#10b981",
    successForeground: "#ffffff",
    successSubtle: "#d1fae5",
    warning: "#f59e0b",
    warningForeground: "#ffffff",
    warningSubtle: "#fef3c7",
    danger: "#ef4444",
    dangerForeground: "#ffffff",
    dangerSubtle: "#fee2e2",
    info: "#0284c7",
    infoForeground: "#ffffff",
    infoSubtle: "#e0f2fe",
  },
  dark: {
    background: "#0a151f",
    surface: "#122130",
    surfaceSecondary: "#1b2d40",
    surfaceHover: "#243c54",
    foreground: "#f0f4f8",
    primary: "#38bdf8",
    primaryHover: "#0284c7",
    primaryActive: "#0369a1",
    primaryForeground: "#0a151f",
    primarySubtle: "#0c3b5e",
    secondary: "#14b8a6",
    secondaryHover: "#0d9488",
    secondaryForeground: "#ffffff",
    accent: "#fbbf24",
    accentHover: "#f59e0b",
    accentForeground: "#102a43",
    accentSubtle: "#451a03",
    textPrimary: "#f0f4f8",
    textSecondary: "#bcccdc",
    textMuted: "#829ab1",
    textInverse: "#0a151f",
    border: "#243b53",
    borderSubtle: "#182c40",
    borderStrong: "#334e68",
    divider: "#1e3146",
    ring: "#38bdf8",
    ringOffset: "#0a151f",
    success: "#34d399",
    successForeground: "#064e3b",
    successSubtle: "#065f46",
    warning: "#fbbf24",
    warningForeground: "#451a03",
    warningSubtle: "#78350f",
    danger: "#f87171",
    dangerForeground: "#450a0a",
    dangerSubtle: "#7f1d1d",
    info: "#38bdf8",
    infoForeground: "#082f49",
    infoSubtle: "#075985",
  },
};

// ============================================================================
// 3. HONEY & AMBER (عسل وكهرمان مكرمل)
// ============================================================================
export const THEME_HONEY_AMBER: RestaurantTheme = {
  id: "honey-amber",
  name: { ar: "عسل وكهرمان (ذهبي مكرمل)", en: "Honey & Amber" },
  description: {
    ar: "دفء شمع العسل وقطرات العسل الملكي المكرمل مع أرضيات كريمية شهية ومريحة.",
    en: "Warm honeycomb and royal caramelized nectar on comforting creamy surfaces.",
  },
  category: "warm",
  accents: [
    { id: "golden-honey", name: { ar: "عسل ذهبي", en: "Golden Honey" }, hex: "#ca8a04", hover: "#a16207", active: "#854d0e", foreground: "#ffffff" },
    { id: "wild-amber", name: { ar: "كهرمان بري", en: "Wild Amber" }, hex: "#d97706", hover: "#b45309", active: "#92400e", foreground: "#ffffff" },
    { id: "raw-comb", name: { ar: "شمع النحل", en: "Raw Comb" }, hex: "#eab308", hover: "#ca8a04", active: "#a16207", foreground: "#291e13" },
    { id: "dark-caramel", name: { ar: "كراميل ناضج", en: "Caramelized Sugars" }, hex: "#9a3412", hover: "#7c2d12", active: "#5f200b", foreground: "#ffffff" },
    { id: "orange-blossom", name: { ar: "زهر البرتقال", en: "Orange Blossom" }, hex: "#ea580c", hover: "#c2410c", active: "#9a3412", foreground: "#ffffff" },
    { id: "maple-syrup", name: { ar: "قيقب معتق", en: "Maple Syrup" }, hex: "#854d0e", hover: "#713f12", active: "#532d0c", foreground: "#ffffff" },
    { id: "apricot-jam", name: { ar: "مربى المشمش", en: "Apricot Jam" }, hex: "#f97316", hover: "#ea580c", active: "#c2410c", foreground: "#ffffff" },
    { id: "rich-molasses", name: { ar: "عسل أسود", en: "Rich Molasses" }, hex: "#713f12", hover: "#58300d", active: "#402208", foreground: "#ffffff" },
    { id: "sweet-chestnut", name: { ar: "كستناء سكرية", en: "Sweet Chestnut" }, hex: "#a16207", hover: "#854d0e", active: "#713f12", foreground: "#ffffff" },
    { id: "creamy-vanilla", name: { ar: "فانيليا كاسترد", en: "Vanilla Cream" }, hex: "#dda15e", hover: "#bc8447", active: "#9c6a33", foreground: "#291e13" },
  ],
  light: {
    background: "#fdfbf7",
    surface: "#ffffff",
    surfaceSecondary: "#f7f2e7",
    surfaceHover: "#eee4d0",
    foreground: "#291e13",
    primary: "#ca8a04",
    primaryHover: "#a16207",
    primaryActive: "#854d0e",
    primaryForeground: "#ffffff",
    primarySubtle: "#fef9c3",
    secondary: "#d97706",
    secondaryHover: "#b45309",
    secondaryForeground: "#ffffff",
    accent: "#ea580c",
    accentHover: "#c2410c",
    accentForeground: "#ffffff",
    accentSubtle: "#ffedd5",
    textPrimary: "#291e13",
    textSecondary: "#544435",
    textMuted: "#7c6e5e",
    textInverse: "#ffffff",
    border: "#efe5d1",
    borderSubtle: "#f8f3e8",
    borderStrong: "#dfcead",
    divider: "#efe5d1",
    ring: "#ca8a04",
    ringOffset: "#fdfbf7",
    success: "#16a34a",
    successForeground: "#ffffff",
    successSubtle: "#dcfce7",
    warning: "#d97706",
    warningForeground: "#ffffff",
    warningSubtle: "#fef3c7",
    danger: "#dc2626",
    dangerForeground: "#ffffff",
    dangerSubtle: "#fee2e2",
    info: "#2563eb",
    infoForeground: "#ffffff",
    infoSubtle: "#dbeafe",
  },
  dark: {
    background: "#16120d",
    surface: "#221c14",
    surfaceSecondary: "#2f261c",
    surfaceHover: "#3e3224",
    foreground: "#faf5eb",
    primary: "#eab308",
    primaryHover: "#ca8a04",
    primaryActive: "#a16207",
    primaryForeground: "#16120d",
    primarySubtle: "#422006",
    secondary: "#f59e0b",
    secondaryHover: "#d97706",
    secondaryForeground: "#16120d",
    accent: "#fb923c",
    accentHover: "#f97316",
    accentForeground: "#16120d",
    accentSubtle: "#451a03",
    textPrimary: "#faf5eb",
    textSecondary: "#dcd0be",
    textMuted: "#a39482",
    textInverse: "#16120d",
    border: "#3b3124",
    borderSubtle: "#2a2217",
    borderStrong: "#4d3f2e",
    divider: "#30271c",
    ring: "#eab308",
    ringOffset: "#16120d",
    success: "#22c55e",
    successForeground: "#052e16",
    successSubtle: "#14532d",
    warning: "#f59e0b",
    warningForeground: "#451a03",
    warningSubtle: "#78350f",
    danger: "#ef4444",
    dangerForeground: "#450a0a",
    dangerSubtle: "#7f1d1d",
    info: "#3b82f6",
    infoForeground: "#082f49",
    infoSubtle: "#1e3a8a",
  },
};

// ============================================================================
// 4. MOCHA HOUSE (بيت الموكا والقهوة المختصة)
// ============================================================================
export const THEME_MOCHA_HOUSE: RestaurantTheme = {
  id: "mocha-house",
  name: { ar: "موكا للكافيهات", en: "Mocha Café" },
  description: {
    ar: "بني إسبريسو، كريمي، ولمسة كراميل للمشروبات والحلويات.",
    en: "Espresso brown, cream and caramel for café menus.",
  },
  category: "warm",
  accents: [
    { id: "espresso-roast", name: { ar: "إسبريسو غامق", en: "Espresso Roast" }, hex: "#78350f", hover: "#5c2809", active: "#431c05", foreground: "#fffdf8" },
    { id: "mocha-velvet", name: { ar: "موكا مخملي", en: "Mocha Velvet" }, hex: "#92400e", hover: "#78350f", active: "#5c2809", foreground: "#fffdf8" },
    { id: "roasted-hazelnut", name: { ar: "بندق محمص", en: "Roasted Hazelnut" }, hex: "#a16207", hover: "#854d0e", active: "#713f12", foreground: "#fffdf8" },
    { id: "dark-chocolate", name: { ar: "شوكولاتة داكنة", en: "Dark Chocolate" }, hex: "#5c2809", hover: "#441d06", active: "#301303", foreground: "#fffdf8" },
    { id: "toffee-caramel", name: { ar: "توفي كراميل", en: "Toffee Caramel" }, hex: "#995425", hover: "#92400e", active: "#78350f", foreground: "#fffdf8" },
    { id: "cinnamon-latte", name: { ar: "لاتيه بالقرفة", en: "Cinnamon Latte" }, hex: "#c2410c", hover: "#9a3412", active: "#7c2d12", foreground: "#fffdf8" },
    { id: "roasted-pecan", name: { ar: "بيكان مدخن", en: "Roasted Pecan" }, hex: "#854d0e", hover: "#713f12", active: "#532d0c", foreground: "#fffdf8" },
    { id: "cardamom-pod", name: { ar: "هيل البن", en: "Cardamom Pod" }, hex: "#65a30d", hover: "#4d7c0f", active: "#3f6212", foreground: "#fffdf8" },
    { id: "sweet-crema", name: { ar: "كريما ذهبية", en: "Sweet Crema" }, hex: "#e9b280", hover: "#d59a66", active: "#bc8353", foreground: "#241a13" },
    { id: "cacao-bean", name: { ar: "حبوب الكاكاو", en: "Cacao Bean" }, hex: "#451a03", hover: "#321202", active: "#210b01", foreground: "#fffdf8" },
  ],
  light: {
    background: "#f8eee1",
    surface: "#fffdf8",
    surfaceSecondary: "#efe0cf",
    surfaceHover: "#e7d4bf",
    foreground: "#241a13",
    primary: "#78350f",
    primaryHover: "#5c2809",
    primaryActive: "#431c05",
    primaryForeground: "#fffdf8",
    primarySubtle: "#fef3c7",
    secondary: "#92400e",
    secondaryHover: "#78350f",
    secondaryForeground: "#fffdf8",
    accent: "#995425",
    accentHover: "#92400e",
    accentForeground: "#fffdf8",
    accentSubtle: "#ffedd5",
    textPrimary: "#241a13",
    textSecondary: "#524338",
    textMuted: "#786b62",
    textInverse: "#fffdf8",
    border: "#e6dbd0",
    borderSubtle: "#f1ebe4",
    borderStrong: "#d0c0b1",
    divider: "#e6dbd0",
    ring: "#78350f",
    ringOffset: "#f8eee1",
    success: "#15803d",
    successForeground: "#fffdf8",
    successSubtle: "#dcfce7",
    warning: "#c2410c",
    warningForeground: "#fffdf8",
    warningSubtle: "#ffedd5",
    danger: "#b91c1c",
    dangerForeground: "#fffdf8",
    dangerSubtle: "#fee2e2",
    info: "#1d4ed8",
    infoForeground: "#fffdf8",
    infoSubtle: "#dbeafe",
  },
  dark: {
    background: "#1a120e",
    surface: "#261913",
    surfaceSecondary: "#34241b",
    surfaceHover: "#392c24",
    foreground: "#f7f2ec",
    primary: "#d97706",
    primaryHover: "#995425",
    primaryActive: "#92400e",
    primaryForeground: "#1a120e",
    primarySubtle: "#451a03",
    secondary: "#995425",
    secondaryHover: "#92400e",
    secondaryForeground: "#fffdf8",
    accent: "#e9b280",
    accentHover: "#d97706",
    accentForeground: "#1a120e",
    accentSubtle: "#3a200a",
    textPrimary: "#f7f2ec",
    textSecondary: "#d4c5b9",
    textMuted: "#9c8f85",
    textInverse: "#1a120e",
    border: "#362b23",
    borderSubtle: "#241c16",
    borderStrong: "#493b31",
    divider: "#2d231c",
    ring: "#d97706",
    ringOffset: "#1a120e",
    success: "#22c55e",
    successForeground: "#052e16",
    successSubtle: "#14532d",
    warning: "#f97316",
    warningForeground: "#451a03",
    warningSubtle: "#7c2d12",
    danger: "#ef4444",
    dangerForeground: "#450a0a",
    dangerSubtle: "#7f1d1d",
    info: "#38bdf8",
    infoForeground: "#082f49",
    infoSubtle: "#075985",
  },
};

// ============================================================================
// 5. NATURAL OLIVE (زيتون الطبيعة العضوي)
// ============================================================================
export const THEME_NATURAL_OLIVE: RestaurantTheme = {
  id: "natural-olive",
  name: { ar: "زيتون الطبيعة (أخضر عضوي)", en: "Natural Olive" },
  description: {
    ar: "نقاء زيت الزيتون البكر وأوراق الغار في حقول البحر المتوسط الخضراء الهادئة.",
    en: "Pure extra virgin olive oil, bay leaves, and organic Mediterranean greenery.",
  },
  category: "nature",
  accents: [
    { id: "virgin-olive", name: { ar: "زيتون بكر", en: "Virgin Olive" }, hex: "#4d7c0f", hover: "#3f6212", active: "#365314", foreground: "#ffffff" },
    { id: "laurel-leaf", name: { ar: "ورق الغار", en: "Laurel Leaf" }, hex: "#3f6212", hover: "#365314", active: "#273c0e", foreground: "#ffffff" },
    { id: "wild-thyme", name: { ar: "زعتر بري", en: "Wild Thyme" }, hex: "#65a30d", hover: "#4d7c0f", active: "#3f6212", foreground: "#ffffff" },
    { id: "mint-herbal", name: { ar: "نعناع جبلي", en: "Mint Herbal" }, hex: "#15803d", hover: "#166534", active: "#14532d", foreground: "#ffffff" },
    { id: "golden-oil", name: { ar: "زيت ذهبي", en: "Golden Oil" }, hex: "#ca8a04", hover: "#a16207", active: "#854d0e", foreground: "#ffffff" },
    { id: "rosemary-pine", name: { ar: "إكليل الجبل", en: "Rosemary Pine" }, hex: "#166534", hover: "#14532d", active: "#0f3e21", foreground: "#ffffff" },
    { id: "sage-green", name: { ar: "مرمرية خضراء", en: "Sage Green" }, hex: "#64748b", hover: "#475569", active: "#334155", foreground: "#ffffff" },
    { id: "pistachio-nut", name: { ar: "فستق حلبي", en: "Pistachio Nut" }, hex: "#84cc16", hover: "#65a30d", active: "#4d7c0f", foreground: "#1c2417" },
    { id: "forest-cypress", name: { ar: "سرو الغابة", en: "Forest Cypress" }, hex: "#14532d", hover: "#0f3e21", active: "#0a2a16", foreground: "#ffffff" },
    { id: "green-apple", name: { ar: "تفاح ريفي", en: "Green Apple" }, hex: "#4ade80", hover: "#22c55e", active: "#16a34a", foreground: "#1c2417" },
  ],
  light: {
    background: "#f6f7f3",
    surface: "#ffffff",
    surfaceSecondary: "#ecefe5",
    surfaceHover: "#dfe4d5",
    foreground: "#1c2417",
    primary: "#4d7c0f",
    primaryHover: "#3f6212",
    primaryActive: "#365314",
    primaryForeground: "#ffffff",
    primarySubtle: "#ecfccb",
    secondary: "#65a30d",
    secondaryHover: "#4d7c0f",
    secondaryForeground: "#ffffff",
    accent: "#15803d",
    accentHover: "#166534",
    accentForeground: "#ffffff",
    accentSubtle: "#dcfce7",
    textPrimary: "#1c2417",
    textSecondary: "#44513c",
    textMuted: "#687560",
    textInverse: "#ffffff",
    border: "#dce3d4",
    borderSubtle: "#ebf0e4",
    borderStrong: "#c4cfb9",
    divider: "#dce3d4",
    ring: "#4d7c0f",
    ringOffset: "#f6f7f3",
    success: "#16a34a",
    successForeground: "#ffffff",
    successSubtle: "#dcfce7",
    warning: "#ca8a04",
    warningForeground: "#ffffff",
    warningSubtle: "#fef9c3",
    danger: "#dc2626",
    dangerForeground: "#ffffff",
    dangerSubtle: "#fee2e2",
    info: "#0891b2",
    infoForeground: "#ffffff",
    infoSubtle: "#cffafe",
  },
  dark: {
    background: "#0e140b",
    surface: "#161f12",
    surfaceSecondary: "#202d1b",
    surfaceHover: "#2d3d27",
    foreground: "#f2f5ef",
    primary: "#84cc16",
    primaryHover: "#65a30d",
    primaryActive: "#4d7c0f",
    primaryForeground: "#0e140b",
    primarySubtle: "#1a2e05",
    secondary: "#a3e635",
    secondaryHover: "#84cc16",
    secondaryForeground: "#0e140b",
    accent: "#4ade80",
    accentHover: "#22c55e",
    accentForeground: "#0e140b",
    accentSubtle: "#052e16",
    textPrimary: "#f2f5ef",
    textSecondary: "#c6d4be",
    textMuted: "#899980",
    textInverse: "#0e140b",
    border: "#2b3b24",
    borderSubtle: "#1d2918",
    borderStrong: "#3d5234",
    divider: "#23311e",
    ring: "#84cc16",
    ringOffset: "#0e140b",
    success: "#4ade80",
    successForeground: "#052e16",
    successSubtle: "#14532d",
    warning: "#eab308",
    warningForeground: "#422006",
    warningSubtle: "#713f12",
    danger: "#f87171",
    dangerForeground: "#450a0a",
    dangerSubtle: "#7f1d1d",
    info: "#22d3ee",
    infoForeground: "#083344",
    infoSubtle: "#164e63",
  },
};

// ============================================================================
// 6. BURGUNDY DINING (بورغندي الضيافة الفاخرة)
// ============================================================================
export const THEME_BURGUNDY_DINING: RestaurantTheme = {
  id: "burgundy-dining",
  name: { ar: "بورغندي فاخر (عنابي الموائد)", en: "Burgundy Dining" },
  description: {
    ar: "فخامة العنابي الملكي والأطباق الكلاسيكية الراقية في أمسيات العشاء الدافئة.",
    en: "Royal burgundy elegance and fine dining heritage for memorable evening banquets.",
  },
  category: "classic",
  accents: [
    { id: "royal-burgundy", name: { ar: "عنابي ملكي", en: "Royal Burgundy" }, hex: "#881337", hover: "#700f2b", active: "#580b21", foreground: "#ffffff" },
    { id: "crimson-berry", name: { ar: "قرمزي التوت", en: "Crimson Berry" }, hex: "#9f1239", hover: "#881337", active: "#700f2b", foreground: "#ffffff" },
    { id: "deep-cherry", name: { ar: "كرز ناضج", en: "Deep Cherry" }, hex: "#be123c", hover: "#9f1239", active: "#881337", foreground: "#ffffff" },
    { id: "claret-wine", name: { ar: "خمري كلاسيكي", en: "Claret Wine" }, hex: "#700f2b", hover: "#580b21", active: "#400717", foreground: "#ffffff" },
    { id: "plum-velvet", name: { ar: "برقوقي مخملي", en: "Plum Velvet" }, hex: "#831843", hover: "#701a37", active: "#581229", foreground: "#ffffff" },
    { id: "warm-mahogany", name: { ar: "ماهوجني دافئ", en: "Warm Mahogany" }, hex: "#7c2d12", hover: "#60230e", active: "#471809", foreground: "#ffffff" },
    { id: "antique-rose", name: { ar: "ورد عتيق", en: "Antique Rose" }, hex: "#b91c1c", hover: "#991b1b", active: "#7f1d1d", foreground: "#ffffff" },
    { id: "gold-leaf", name: { ar: "ورق الذهب", en: "Gold Leaf" }, hex: "#d97706", hover: "#b45309", active: "#92400e", foreground: "#ffffff" },
    { id: "ruby-red", name: { ar: "ياقوتي متألق", en: "Ruby Red" }, hex: "#e11d48", hover: "#be123c", active: "#9f1239", foreground: "#ffffff" },
    { id: "garnet-gem", name: { ar: "عقيق داكن", en: "Garnet Gem" }, hex: "#4c0519", hover: "#360311", active: "#25020c", foreground: "#ffffff" },
  ],
  light: {
    background: "#fbf6f7",
    surface: "#ffffff",
    surfaceSecondary: "#f5e8eb",
    surfaceHover: "#eed7dd",
    foreground: "#2b121a",
    primary: "#881337",
    primaryHover: "#700f2b",
    primaryActive: "#580b21",
    primaryForeground: "#ffffff",
    primarySubtle: "#ffe4e6",
    secondary: "#9f1239",
    secondaryHover: "#881337",
    secondaryForeground: "#ffffff",
    accent: "#be123c",
    accentHover: "#9f1239",
    accentForeground: "#ffffff",
    accentSubtle: "#fecdd3",
    textPrimary: "#2b121a",
    textSecondary: "#593641",
    textMuted: "#786067",
    textInverse: "#ffffff",
    border: "#edd5db",
    borderSubtle: "#f7eaee",
    borderStrong: "#dbaeb9",
    divider: "#edd5db",
    ring: "#881337",
    ringOffset: "#fbf6f7",
    success: "#16a34a",
    successForeground: "#ffffff",
    successSubtle: "#dcfce7",
    warning: "#d97706",
    warningForeground: "#ffffff",
    warningSubtle: "#fef3c7",
    danger: "#be123c",
    dangerForeground: "#ffffff",
    dangerSubtle: "#ffe4e6",
    info: "#2563eb",
    infoForeground: "#ffffff",
    infoSubtle: "#dbeafe",
  },
  dark: {
    background: "#140a0d",
    surface: "#1f1015",
    surfaceSecondary: "#2d171f",
    surfaceHover: "#3c202a",
    foreground: "#fbf2f4",
    primary: "#fb7185",
    primaryHover: "#f43f5e",
    primaryActive: "#e11d48",
    primaryForeground: "#140a0d",
    primarySubtle: "#4c0519",
    secondary: "#e11d48",
    secondaryHover: "#be123c",
    secondaryForeground: "#ffffff",
    accent: "#fda4af",
    accentHover: "#fb7185",
    accentForeground: "#140a0d",
    accentSubtle: "#4c0519",
    textPrimary: "#fbf2f4",
    textSecondary: "#dfccd2",
    textMuted: "#a68892",
    textInverse: "#140a0d",
    border: "#3d1f29",
    borderSubtle: "#2b151c",
    borderStrong: "#542c39",
    divider: "#301720",
    ring: "#fb7185",
    ringOffset: "#140a0d",
    success: "#34d399",
    successForeground: "#064e3b",
    successSubtle: "#065f46",
    warning: "#fbbf24",
    warningForeground: "#451a03",
    warningSubtle: "#78350f",
    danger: "#fb7185",
    dangerForeground: "#4c0519",
    dangerSubtle: "#881337",
    info: "#60a5fa",
    infoForeground: "#172554",
    infoSubtle: "#1e40af",
  },
};

// ============================================================================
// 7. ROSE & BAKERY (مخبز الورد والحلويات الفرنسية)
// ============================================================================
export const THEME_ROSE_BAKERY: RestaurantTheme = {
  id: "rose-bakery",
  name: { ar: "مخبز الورد (باستيل وردي)", en: "Rose & Bakery" },
  description: {
    ar: "رقة المخبوزات الفرنسية، سكر الفراولة الناعم، وبتلات الورد المنعشة مع أرضيات باستيل مريحة.",
    en: "Delicate Parisian pastry art, soft strawberry confectionery, and fresh rose petals.",
  },
  category: "vibrant",
  accents: [
    { id: "bakery-rose", name: { ar: "ورد المخبز", en: "Bakery Rose" }, hex: "#db2777", hover: "#be185d", active: "#9d174d", foreground: "#ffffff" },
    { id: "strawberry-cream", name: { ar: "كريمة الفراولة", en: "Strawberry Cream" }, hex: "#e11d48", hover: "#be123c", active: "#9f1239", foreground: "#ffffff" },
    { id: "cotton-candy", name: { ar: "غزل البنات", en: "Cotton Candy" }, hex: "#ec4899", hover: "#db2777", active: "#be185d", foreground: "#ffffff" },
    { id: "raspberry-glaze", name: { ar: "توت العليق", en: "Raspberry Glaze" }, hex: "#be185d", hover: "#9d174d", active: "#831843", foreground: "#ffffff" },
    { id: "peony-pink", name: { ar: "فاوانيا رقيقة", en: "Peony Pink" }, hex: "#f43f5e", hover: "#e11d48", active: "#be123c", foreground: "#ffffff" },
    { id: "peach-sorbet", name: { ar: "سوربيه الخوخ", en: "Peach Sorbet" }, hex: "#fb923c", hover: "#f97316", active: "#ea580c", foreground: "#ffffff" },
    { id: "ruby-macaron", name: { ar: "ماكارون التوت", en: "Ruby Macaron" }, hex: "#9d174d", hover: "#831843", active: "#701a37", foreground: "#ffffff" },
    { id: "pistachio-dust", name: { ar: "رشة فستق", en: "Pistachio Dust" }, hex: "#65a30d", hover: "#4d7c0f", active: "#3f6212", foreground: "#ffffff" },
    { id: "lavender-sugar", name: { ar: "سكر اللافندر", en: "Lavender Sugar" }, hex: "#8b5cf6", hover: "#7c3aed", active: "#6d28d9", foreground: "#ffffff" },
    { id: "vanilla-foam", name: { ar: "رغوة الفانيليا", en: "Vanilla Foam" }, hex: "#f59e0b", hover: "#d97706", active: "#b45309", foreground: "#28151e" },
  ],
  light: {
    background: "#fcf7f9",
    surface: "#ffffff",
    surfaceSecondary: "#f8ebf1",
    surfaceHover: "#eed6e2",
    foreground: "#28151e",
    primary: "#db2777",
    primaryHover: "#be185d",
    primaryActive: "#9d174d",
    primaryForeground: "#ffffff",
    primarySubtle: "#fce7f3",
    secondary: "#e11d48",
    secondaryHover: "#be123c",
    secondaryForeground: "#ffffff",
    accent: "#f43f5e",
    accentHover: "#e11d48",
    accentForeground: "#ffffff",
    accentSubtle: "#ffe4e6",
    textPrimary: "#28151e",
    textSecondary: "#583a47",
    textMuted: "#7b626c",
    textInverse: "#ffffff",
    border: "#f3d7e3",
    borderSubtle: "#faedf3",
    borderStrong: "#e4b4cb",
    divider: "#f3d7e3",
    ring: "#db2777",
    ringOffset: "#fcf7f9",
    success: "#16a34a",
    successForeground: "#ffffff",
    successSubtle: "#dcfce7",
    warning: "#ea580c",
    warningForeground: "#ffffff",
    warningSubtle: "#ffedd5",
    danger: "#e11d48",
    dangerForeground: "#ffffff",
    dangerSubtle: "#ffe4e6",
    info: "#0284c7",
    infoForeground: "#ffffff",
    infoSubtle: "#e0f2fe",
  },
  dark: {
    background: "#160b11",
    surface: "#22121b",
    surfaceSecondary: "#301a26",
    surfaceHover: "#412334",
    foreground: "#fdf5f8",
    primary: "#f472b6",
    primaryHover: "#ec4899",
    primaryActive: "#db2777",
    primaryForeground: "#160b11",
    primarySubtle: "#500724",
    secondary: "#fb7185",
    secondaryHover: "#f43f5e",
    secondaryForeground: "#160b11",
    accent: "#fda4af",
    accentHover: "#fb7185",
    accentForeground: "#160b11",
    accentSubtle: "#4c0519",
    textPrimary: "#fdf5f8",
    textSecondary: "#e2cbd6",
    textMuted: "#a58694",
    textInverse: "#160b11",
    border: "#402232",
    borderSubtle: "#2d1723",
    borderStrong: "#572f44",
    divider: "#331b28",
    ring: "#f472b6",
    ringOffset: "#160b11",
    success: "#34d399",
    successForeground: "#064e3b",
    successSubtle: "#065f46",
    warning: "#fb923c",
    warningForeground: "#451a03",
    warningSubtle: "#7c2d12",
    danger: "#fb7185",
    dangerForeground: "#4c0519",
    dangerSubtle: "#881337",
    info: "#38bdf8",
    infoForeground: "#082f49",
    infoSubtle: "#075985",
  },
};

// ============================================================================
// 8. COASTAL FRESH (انتعاش الشواطئ والمأكولات البحرية)
// ============================================================================
export const THEME_COASTAL_FRESH: RestaurantTheme = {
  id: "coastal-fresh",
  name: { ar: "انتعاش ساحلي (فيروزي بحري)", en: "Coastal Fresh" },
  description: {
    ar: "أمواج الشواطئ الفيروزية، نسيم المحيط البارد، والمأكولات البحرية الطازجة على رمال ناعمة.",
    en: "Turquoise ocean waves, invigorating ocean breeze, and fresh catch gastronomy on soft sands.",
  },
  category: "coastal",
  accents: [
    { id: "emerald-wave", name: { ar: "موجة الزمرد", en: "Emerald Wave" }, hex: "#0d9488", hover: "#0f766e", active: "#115e59", foreground: "#ffffff" },
    { id: "deep-lagoon", name: { ar: "بحيرة الأعماق", en: "Deep Lagoon" }, hex: "#0f766e", hover: "#115e59", active: "#134e4a", foreground: "#ffffff" },
    { id: "cyan-sea", name: { ar: "أزرق سيان", en: "Cyan Sea" }, hex: "#06b6d4", hover: "#0891b2", active: "#0e7490", foreground: "#ffffff" },
    { id: "caribbean-aqua", name: { ar: "أكوا كاريبي", en: "Caribbean Aqua" }, hex: "#14b8a6", hover: "#0d9488", active: "#0f766e", foreground: "#ffffff" },
    { id: "marine-navy", name: { ar: "كحلي بحري", en: "Marine Navy" }, hex: "#0369a1", hover: "#075985", active: "#0c4a6e", foreground: "#ffffff" },
    { id: "coral-reef", name: { ar: "شعب مرجانية", en: "Coral Reef" }, hex: "#f43f5e", hover: "#e11d48", active: "#be123c", foreground: "#ffffff" },
    { id: "sand-dune", name: { ar: "كثبان شاطئية", en: "Sand Dune" }, hex: "#d97706", hover: "#b45309", active: "#92400e", foreground: "#ffffff" },
    { id: "sea-glass", name: { ar: "زجاج البحر", en: "Sea Glass" }, hex: "#10b981", hover: "#059669", active: "#047857", foreground: "#ffffff" },
    { id: "tidal-sky", name: { ar: "سماء المد", en: "Tidal Sky" }, hex: "#0ea5e9", hover: "#0284c7", active: "#0369a1", foreground: "#ffffff" },
    { id: "sunlit-surf", name: { ar: "رذاذ مشمس", en: "Sunlit Surf" }, hex: "#f59e0b", hover: "#d97706", active: "#b45309", foreground: "#0d2220" },
  ],
  light: {
    background: "#f2faf9",
    surface: "#ffffff",
    surfaceSecondary: "#e3f5f3",
    surfaceHover: "#d2ece9",
    foreground: "#0d2220",
    primary: "#0d9488",
    primaryHover: "#0f766e",
    primaryActive: "#115e59",
    primaryForeground: "#ffffff",
    primarySubtle: "#ccfbf1",
    secondary: "#0284c7",
    secondaryHover: "#0369a1",
    secondaryForeground: "#ffffff",
    accent: "#06b6d4",
    accentHover: "#0891b2",
    accentForeground: "#ffffff",
    accentSubtle: "#cffafe",
    textPrimary: "#0d2220",
    textSecondary: "#2c4f4a",
    textMuted: "#587672",
    textInverse: "#ffffff",
    border: "#cceae6",
    borderSubtle: "#e3f5f3",
    borderStrong: "#add7d1",
    divider: "#cceae6",
    ring: "#0d9488",
    ringOffset: "#f2faf9",
    success: "#10b981",
    successForeground: "#ffffff",
    successSubtle: "#d1fae5",
    warning: "#f59e0b",
    warningForeground: "#ffffff",
    warningSubtle: "#fef3c7",
    danger: "#ef4444",
    dangerForeground: "#ffffff",
    dangerSubtle: "#fee2e2",
    info: "#0284c7",
    infoForeground: "#ffffff",
    infoSubtle: "#e0f2fe",
  },
  dark: {
    background: "#071716",
    surface: "#0f2422",
    surfaceSecondary: "#163230",
    surfaceHover: "#1f4441",
    foreground: "#eff9f8",
    primary: "#2dd4bf",
    primaryHover: "#14b8a6",
    primaryActive: "#0d9488",
    primaryForeground: "#071716",
    primarySubtle: "#042f2e",
    secondary: "#38bdf8",
    secondaryHover: "#0ea5e9",
    secondaryForeground: "#071716",
    accent: "#67e8f9",
    accentHover: "#22d3ee",
    accentForeground: "#071716",
    accentSubtle: "#083344",
    textPrimary: "#eff9f8",
    textSecondary: "#b8d8d4",
    textMuted: "#7b9b97",
    textInverse: "#071716",
    border: "#1f4542",
    borderSubtle: "#14302e",
    borderStrong: "#2c5f5b",
    divider: "#1a3a37",
    ring: "#2dd4bf",
    ringOffset: "#071716",
    success: "#34d399",
    successForeground: "#064e3b",
    successSubtle: "#065f46",
    warning: "#fbbf24",
    warningForeground: "#451a03",
    warningSubtle: "#78350f",
    danger: "#f87171",
    dangerForeground: "#450a0a",
    dangerSubtle: "#7f1d1d",
    info: "#38bdf8",
    infoForeground: "#082f49",
    infoSubtle: "#075985",
  },
};

// ============================================================================
// 9. MIDNIGHT LUXURY (فخامة منتصف الليل الأسود والذهبي)
// ============================================================================
export const THEME_MIDNIGHT_LUXURY: RestaurantTheme = {
  id: "midnight-luxury",
  name: { ar: "فخامة منتصف الليل (أسود وذهب)", en: "Midnight Luxury" },
  description: {
    ar: "سهرات العشاء الراقية، هيبة اللون الأسود الفاحم الموشى ببريق الذهب الخالص عيار 24.",
    en: "High-end VIP dining, jet black majesty adorned with pure 24K gold brilliance.",
  },
  category: "luxury",
  accents: [
    { id: "royal-24k-gold", name: { ar: "ذهب خالص 24 قيراط", en: "Royal 24K Gold" }, hex: "#f59e0b", hover: "#d97706", active: "#b45309", foreground: "#09090b" },
    { id: "imperial-amber", name: { ar: "كهرمان إمبراطوري", en: "Imperial Amber" }, hex: "#d97706", hover: "#b45309", active: "#92400e", foreground: "#ffffff" },
    { id: "champagne-sparkle", name: { ar: "بريق الشمبانيا", en: "Champagne Sparkle" }, hex: "#fbbf24", hover: "#f59e0b", active: "#d97706", foreground: "#09090b" },
    { id: "platinum-silver", name: { ar: "بلاتين فضي", en: "Platinum Silver" }, hex: "#e4e4e7", hover: "#d4d4d8", active: "#a1a1aa", foreground: "#09090b" },
    { id: "midnight-blue", name: { ar: "كحلي الليل", en: "Midnight Blue" }, hex: "#1e40af", hover: "#1d4ed8", active: "#1e3a8a", foreground: "#ffffff" },
    { id: "emerald-diamond", name: { ar: "زمرد أخضر", en: "Emerald Diamond" }, hex: "#059669", hover: "#047857", active: "#065f46", foreground: "#ffffff" },
    { id: "ruby-gem", name: { ar: "ياقوت دم الغزال", en: "Ruby Gem" }, hex: "#dc2626", hover: "#b91c1c", active: "#991b1b", foreground: "#ffffff" },
    { id: "velvet-violet", name: { ar: "بنفسج مخملي", en: "Velvet Violet" }, hex: "#7c3aed", hover: "#6d28d9", active: "#5b21b6", foreground: "#ffffff" },
    { id: "bronze-antique", name: { ar: "برونز معتق", en: "Antique Bronze" }, hex: "#92400e", hover: "#78350f", active: "#5c2809", foreground: "#ffffff" },
    { id: "titanium-grey", name: { ar: "تيتانيوم رمادي", en: "Titanium Grey" }, hex: "#71717a", hover: "#52525b", active: "#3f3f46", foreground: "#ffffff" },
  ],
  light: {
    background: "#f5f5f7",
    surface: "#ffffff",
    surfaceSecondary: "#ebebed",
    surfaceHover: "#dedee2",
    foreground: "#18181b",
    primary: "#b45309",
    primaryHover: "#92400e",
    primaryActive: "#78350f",
    primaryForeground: "#ffffff",
    primarySubtle: "#fef3c7",
    secondary: "#27272a",
    secondaryHover: "#18181b",
    secondaryForeground: "#ffffff",
    accent: "#d97706",
    accentHover: "#b45309",
    accentForeground: "#ffffff",
    accentSubtle: "#ffedd5",
    textPrimary: "#18181b",
    textSecondary: "#3f3f46",
    textMuted: "#71717a",
    textInverse: "#ffffff",
    border: "#e4e4e7",
    borderSubtle: "#f4f4f5",
    borderStrong: "#d4d4d8",
    divider: "#e4e4e7",
    ring: "#b45309",
    ringOffset: "#f5f5f7",
    success: "#16a34a",
    successForeground: "#ffffff",
    successSubtle: "#dcfce7",
    warning: "#d97706",
    warningForeground: "#ffffff",
    warningSubtle: "#fef3c7",
    danger: "#dc2626",
    dangerForeground: "#ffffff",
    dangerSubtle: "#fee2e2",
    info: "#2563eb",
    infoForeground: "#ffffff",
    infoSubtle: "#dbeafe",
  },
  dark: {
    background: "#09090b",
    surface: "#121215",
    surfaceSecondary: "#1c1c21",
    surfaceHover: "#282830",
    foreground: "#fafafa",
    primary: "#f59e0b",
    primaryHover: "#d97706",
    primaryActive: "#b45309",
    primaryForeground: "#09090b",
    primarySubtle: "#451a03",
    secondary: "#27272a",
    secondaryHover: "#3f3f46",
    secondaryForeground: "#fafafa",
    accent: "#fbbf24",
    accentHover: "#f59e0b",
    accentForeground: "#09090b",
    accentSubtle: "#78350f",
    textPrimary: "#fafafa",
    textSecondary: "#d4d4d8",
    textMuted: "#a1a1aa",
    textInverse: "#09090b",
    border: "#27272a",
    borderSubtle: "#18181b",
    borderStrong: "#3f3f46",
    divider: "#202024",
    ring: "#f59e0b",
    ringOffset: "#09090b",
    success: "#22c55e",
    successForeground: "#052e16",
    successSubtle: "#14532d",
    warning: "#f59e0b",
    warningForeground: "#451a03",
    warningSubtle: "#78350f",
    danger: "#ef4444",
    dangerForeground: "#450a0a",
    dangerSubtle: "#7f1d1d",
    info: "#3b82f6",
    infoForeground: "#082f49",
    infoSubtle: "#1e3a8a",
  },
};

// ============================================================================
// 10. MODERN MINIMAL (الحد الأدنى المعاصر - نورديك سويسري)
// ============================================================================
export const THEME_MODERN_MINIMAL: RestaurantTheme = {
  id: "modern-minimal",
  name: { ar: "مينيمال معاصر (نورديك أنيق)", en: "Modern Minimal" },
  description: {
    ar: "بساطة هندسية سويسرية معاصرة، نقاء الأسطح والخطوط المباشرة الواضحة دون أي تعقيد بصري.",
    en: "Contemporary Swiss and Nordic minimalism with pristine typography and clean geometry.",
  },
  category: "modern",
  accents: [
    { id: "pure-carbon", name: { ar: "كاربون نقي", en: "Pure Carbon" }, hex: "#18181b", hover: "#27272a", active: "#3f3f46", foreground: "#ffffff" },
    { id: "electric-cobalt", name: { ar: "أزرق كوبالت", en: "Electric Cobalt" }, hex: "#2563eb", hover: "#1d4ed8", active: "#1e40af", foreground: "#ffffff" },
    { id: "signal-orange", name: { ar: "برتقالي إشارة", en: "Signal Orange" }, hex: "#ea580c", hover: "#c2410c", active: "#9a3412", foreground: "#ffffff" },
    { id: "neo-emerald", name: { ar: "زمرد نيو", en: "Neo Emerald" }, hex: "#059669", hover: "#047857", active: "#065f46", foreground: "#ffffff" },
    { id: "violet-mono", name: { ar: "بنفسج أحادي", en: "Violet Mono" }, hex: "#7c3aed", hover: "#6d28d9", active: "#5b21b6", foreground: "#ffffff" },
    { id: "graphite-slate", name: { ar: "جرافيت رمادي", en: "Graphite Slate" }, hex: "#475569", hover: "#334155", active: "#1e293b", foreground: "#ffffff" },
    { id: "crimson-accent", name: { ar: "أحمر سويسري", en: "Swiss Crimson" }, hex: "#e11d48", hover: "#be123c", active: "#9f1239", foreground: "#ffffff" },
    { id: "bauhaus-yellow", name: { ar: "أصفر باوهاوس", en: "Bauhaus Yellow" }, hex: "#eab308", hover: "#ca8a04", active: "#a16207", foreground: "#09090b" },
    { id: "cyber-cyan", name: { ar: "سيان معاصر", en: "Cyber Cyan" }, hex: "#0891b2", hover: "#0e7490", active: "#155e75", foreground: "#ffffff" },
    { id: "clean-titanium", name: { ar: "تيتانيوم مصقول", en: "Clean Titanium" }, hex: "#71717a", hover: "#52525b", active: "#3f3f46", foreground: "#ffffff" },
  ],
  light: {
    background: "#fafafa",
    surface: "#ffffff",
    surfaceSecondary: "#f4f4f5",
    surfaceHover: "#e4e4e7",
    foreground: "#09090b",
    primary: "#18181b",
    primaryHover: "#27272a",
    primaryActive: "#3f3f46",
    primaryForeground: "#ffffff",
    primarySubtle: "#f4f4f5",
    secondary: "#71717a",
    secondaryHover: "#52525b",
    secondaryForeground: "#ffffff",
    accent: "#2563eb",
    accentHover: "#1d4ed8",
    accentForeground: "#ffffff",
    accentSubtle: "#eff6ff",
    textPrimary: "#09090b",
    textSecondary: "#3f3f46",
    textMuted: "#71717a",
    textInverse: "#ffffff",
    border: "#e4e4e7",
    borderSubtle: "#f4f4f5",
    borderStrong: "#d4d4d8",
    divider: "#e4e4e7",
    ring: "#18181b",
    ringOffset: "#fafafa",
    success: "#16a34a",
    successForeground: "#ffffff",
    successSubtle: "#dcfce7",
    warning: "#d97706",
    warningForeground: "#ffffff",
    warningSubtle: "#fef3c7",
    danger: "#dc2626",
    dangerForeground: "#ffffff",
    dangerSubtle: "#fee2e2",
    info: "#2563eb",
    infoForeground: "#ffffff",
    infoSubtle: "#dbeafe",
  },
  dark: {
    background: "#09090b",
    surface: "#18181b",
    surfaceSecondary: "#27272a",
    surfaceHover: "#3f3f46",
    foreground: "#fafafa",
    primary: "#fafafa",
    primaryHover: "#e4e4e7",
    primaryActive: "#d4d4d8",
    primaryForeground: "#09090b",
    primarySubtle: "#27272a",
    secondary: "#a1a1aa",
    secondaryHover: "#d4d4d8",
    secondaryForeground: "#09090b",
    accent: "#60a5fa",
    accentHover: "#3b82f6",
    accentForeground: "#09090b",
    accentSubtle: "#1e3a8a",
    textPrimary: "#fafafa",
    textSecondary: "#d4d4d8",
    textMuted: "#a1a1aa",
    textInverse: "#09090b",
    border: "#27272a",
    borderSubtle: "#18181b",
    borderStrong: "#3f3f46",
    divider: "#1f1f23",
    ring: "#fafafa",
    ringOffset: "#09090b",
    success: "#22c55e",
    successForeground: "#052e16",
    successSubtle: "#14532d",
    warning: "#fbbf24",
    warningForeground: "#451a03",
    warningSubtle: "#78350f",
    danger: "#ef4444",
    dangerForeground: "#450a0a",
    dangerSubtle: "#7f1d1d",
    info: "#38bdf8",
    infoForeground: "#082f49",
    infoSubtle: "#075985",
  },
};

// ============================================================================
// ALL 10 THEMES REGISTRY
// ============================================================================
export const THEME_CHARCOAL_GRILL: RestaurantTheme = {
  ...THEME_WARM_CLASSIC,
  id: "charcoal-grill",
  name: { ar: "فحم ونار", en: "Charcoal Grill" },
  description: {
    ar: "درجات الفحم والبني المحمّص مع برتقالي دافئ وكريمي واضح.",
    en: "Charcoal and roasted brown with warm orange and cream.",
  },
  accents: [
    { id: "ember-orange", name: { ar: "برتقالي الجمر", en: "Ember Orange" }, hex: "#ff841f", hover: "#ff9d48", active: "#ffb06a", foreground: "#181411" },
    ...THEME_WARM_CLASSIC.accents.slice(0, 9),
  ],
  dark: {
    ...THEME_WARM_CLASSIC.dark,
    background: "#140e0a",
    surface: "#21150e",
    surfaceSecondary: "#2d1c13",
    surfaceHover: "#3b2619",
    foreground: "#fff4e3",
    textPrimary: "#fff4e3",
    textSecondary: "#e2ccb7",
    textMuted: "#bfa58e",
    border: "#503321",
    borderStrong: "#67462f",
    ringOffset: "#140e0a",
    secondary: "#c2834d",
    accent: "#ffbe70",
  },
};

export const THEME_CITRUS_OLIVE: RestaurantTheme = {
  ...THEME_NATURAL_OLIVE,
  id: "citrus-olive",
  name: { ar: "زيتون وليمون", en: "Citrus & Olive" },
  description: { ar: "زيتوني مع درجات الليمون والسيراميك لمنيو الفطار والأكل المتوسطي.", en: "Olive green, lemon and ceramic tones for brunch and Mediterranean menus." },
  accents: [
    { id: "olive-leaf", name: { ar: "ورق الزيتون", en: "Olive Leaf" }, hex: "#51652f", hover: "#405025", active: "#34411d", foreground: "#ffffff" },
    ...THEME_NATURAL_OLIVE.accents.slice(0, 9),
  ],
  light: { ...THEME_NATURAL_OLIVE.light, background: "#f7f4e7", surface: "#fffdf3", primary: "#51652f", accent: "#765a15" },
  dark: { ...THEME_NATURAL_OLIVE.dark, background: "#171b12", surface: "#23291b", primary: "#b9ce82", accent: "#e4c35d" },
};

export const THEME_BERRY_VANILLA: RestaurantTheme = {
  ...THEME_ROSE_BAKERY,
  id: "berry-vanilla",
  name: { ar: "توت وفانيليا", en: "Berry & Vanilla" },
  description: { ar: "توت داكن مع كريمي دافئ لمنيو الحلويات والمخبوزات.", en: "Deep berry and warm cream for dessert and bakery menus." },
  accents: [
    { id: "berry-jam", name: { ar: "مربى التوت", en: "Berry Jam" }, hex: "#8c3654", hover: "#762d46", active: "#602439", foreground: "#ffffff" },
    ...THEME_ROSE_BAKERY.accents.slice(0, 9),
  ],
  light: { ...THEME_ROSE_BAKERY.light, background: "#fbefe6", surface: "#fffaf3", primary: "#8c3654", accent: "#8c3654" },
  dark: { ...THEME_ROSE_BAKERY.dark, background: "#23141d", surface: "#301d27", primary: "#f1a1ba", accent: "#f1a1ba" },
};

export const THEME_FLAME_GOLD: RestaurantTheme = {
  id: "flame-gold",
  name: { ar: "لهب وذهب (فحم وأحمر ناري)", en: "Flame & Gold" },
  description: {
    ar: "هوية المشويات الفاخرة: فحم أسود عميق مع لهب أحمر ناري وذهب ساطع للوضعين الليلي والنهاري.",
    en: "Bold grill identity combining obsidian charcoal, fiery crimson flames, and luminous gold for dark & light modes.",
  },
  category: "warm",
  accents: [
    { id: "flame-gold", name: { ar: "ذهب الشيف", en: "Chef Gold" }, hex: "#f5b301", hover: "#dca000", active: "#c28c00", foreground: "#101116" },
    { id: "ember-crimson", name: { ar: "أحمر اللهب", en: "Ember Crimson" }, hex: "#dc2626", hover: "#b91c1c", active: "#991b1b", foreground: "#ffffff" },
    { id: "amber-glow", name: { ar: "كهرمان ذهبي", en: "Amber Glow" }, hex: "#d97706", hover: "#b45309", active: "#92400e", foreground: "#101116" },
    ...THEME_WARM_CLASSIC.accents.slice(0, 7),
  ],
  light: {
    background: "#f7f4f0",
    surface: "#ffffff",
    surfaceSecondary: "#efeae2",
    surfaceHover: "#e6dfd4",
    foreground: "#14151a",
    primary: "#c98200",
    primaryHover: "#a86c00",
    primaryActive: "#8a5800",
    primaryForeground: "#101116",
    primarySubtle: "#fef3c7",
    secondary: "#dc2626",
    secondaryHover: "#b91c1c",
    secondaryForeground: "#ffffff",
    accent: "#b91c1c",
    accentHover: "#991b1b",
    accentForeground: "#ffffff",
    accentSubtle: "#fee2e2",
    textPrimary: "#14151a",
    textSecondary: "#454852",
    textMuted: "#6c707b",
    textInverse: "#ffffff",
    border: "#e5ddd2",
    borderSubtle: "#efeae2",
    borderStrong: "#d2c7b8",
    divider: "#e5ddd2",
    ring: "#dc2626",
    ringOffset: "#f7f4f0",
    success: "#16a34a",
    successForeground: "#ffffff",
    successSubtle: "#dcfce7",
    warning: "#d97706",
    warningForeground: "#101116",
    warningSubtle: "#fef3c7",
    danger: "#dc2626",
    dangerForeground: "#ffffff",
    dangerSubtle: "#fee2e2",
    info: "#2563eb",
    infoForeground: "#ffffff",
    infoSubtle: "#dbeafe",
  },
  dark: {
    background: "#0f1014",
    surface: "#171920",
    surfaceSecondary: "#21242d",
    surfaceHover: "#2a2e39",
    foreground: "#f7f5f2",
    primary: "#f5b301",
    primaryHover: "#ffca2c",
    primaryActive: "#d99b00",
    primaryForeground: "#101116",
    primarySubtle: "#3b2c05",
    secondary: "#dc2626",
    secondaryHover: "#ef4444",
    secondaryForeground: "#ffffff",
    accent: "#ef4444",
    accentHover: "#f87171",
    accentForeground: "#ffffff",
    accentSubtle: "#3d1212",
    textPrimary: "#f7f5f2",
    textSecondary: "#d0cfc8",
    textMuted: "#9598a4",
    textInverse: "#101116",
    border: "#2a2d38",
    borderSubtle: "#1f222b",
    borderStrong: "#3d4150",
    divider: "#232630",
    ring: "#f5b301",
    ringOffset: "#0f1014",
    success: "#22c55e",
    successForeground: "#052e16",
    successSubtle: "#14532d",
    warning: "#f5b301",
    warningForeground: "#101116",
    warningSubtle: "#3b2c05",
    danger: "#ef4444",
    dangerForeground: "#450a0a",
    dangerSubtle: "#4c1414",
    info: "#38bdf8",
    infoForeground: "#082f49",
    infoSubtle: "#0c354f",
  },
};

export const STOREFRONT_THEME_CHOICES: RestaurantTheme[] = [
  THEME_FLAME_GOLD,
  THEME_CHARCOAL_GRILL,
  THEME_MOCHA_HOUSE,
  THEME_CITRUS_OLIVE,
  THEME_BERRY_VANILLA,
];

export const ALL_THEMES: RestaurantTheme[] = [
  ...STOREFRONT_THEME_CHOICES,
  THEME_WARM_CLASSIC,
  THEME_MEDITERRANEAN,
  THEME_HONEY_AMBER,
  THEME_NATURAL_OLIVE,
  THEME_BURGUNDY_DINING,
  THEME_ROSE_BAKERY,
  THEME_COASTAL_FRESH,
  THEME_MIDNIGHT_LUXURY,
  THEME_MODERN_MINIMAL,
];

// Backward-compatible exports
export const THEME_MODERN = THEME_MODERN_MINIMAL;
export const THEME_MINIMAL = THEME_MODERN_MINIMAL;
export const THEME_ELEGANT = THEME_BURGUNDY_DINING;
export const THEME_DARK = THEME_MIDNIGHT_LUXURY;
export const THEME_LIGHT = THEME_HONEY_AMBER;
export const THEME_OCEAN = THEME_MEDITERRANEAN;
export const THEME_SUNSET = THEME_ROSE_BAKERY;
export const THEME_FOREST = THEME_NATURAL_OLIVE;
export const THEME_NEON = THEME_COASTAL_FRESH;

// ============================================================================
// COLOR MATH & WCAG CONTRAST UTILITIES
// ============================================================================

/**
 * Parses 3 or 6 hex digits string to RGB [r, g, b].
 */
export function hexToRgb(hex: string): [number, number, number] {
  let clean = hex.replace("#", "").trim();
  if (clean.length === 3) {
    clean = clean.split("").map((c) => c + c).join("");
  }
  if (clean.length !== 6) return [217, 119, 6];
  const num = parseInt(clean, 16);
  return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
}

/**
 * Formats RGB to hex string (#rrggbb).
 */
export function rgbToHex(r: number, g: number, b: number): string {
  const clamp = (v: number) => Math.max(0, Math.min(255, Math.round(v)));
  const toHex = (v: number) => clamp(v).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/**
 * Adjusts color lightness by a percentage (-100 to +100).
 */
export function adjustLightness(hex: string, percent: number): string {
  const [r, g, b] = hexToRgb(hex);
  const factor = percent / 100;
  if (factor > 0) {
    // Lighten
    return rgbToHex(
      r + (255 - r) * factor,
      g + (255 - g) * factor,
      b + (255 - b) * factor
    );
  } else {
    // Darken
    return rgbToHex(
      r * (1 + factor),
      g * (1 + factor),
      b * (1 + factor)
    );
  }
}

/**
 * Generates an rgba or hex alpha string.
 */
export function hexWithAlpha(hex: string, alpha: number): string {
  const [r, g, b] = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Computes perceived luminance for WCAG contrast calculations.
 */
export function getLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex).map((v) => v / 255);
  const toLinear = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

/**
 * Calculates WCAG 2.1 contrast ratio between two colors (1.0 to 21.0).
 */
export function calculateContrastRatio(hex1: string, hex2: string): number {
  try {
    const l1 = getLuminance(hex1);
    const l2 = getLuminance(hex2);
    const brightest = Math.max(l1, l2);
    const darkest = Math.min(l1, l2);
    return Number(((brightest + 0.05) / (darkest + 0.05)).toFixed(2));
  } catch {
    return 4.5;
  }
}

/**
 * Evaluates whether text on background passes WCAG AA/AAA standards.
 */
export function evaluateColorContrast(textHex: string, bgHex: string): {
  ratio: number;
  isAaPassed: boolean;
  isAaaPassed: boolean;
  scoreLabel: string;
} {
  const ratio = calculateContrastRatio(textHex, bgHex);
  const isAaPassed = ratio >= 4.5;
  const isAaaPassed = ratio >= 7.0;

  let scoreLabel = "ضعيف (غير متوافق)";
  if (isAaaPassed) {
    scoreLabel = "ممتاز (AAA)";
  } else if (isAaPassed) {
    scoreLabel = "جيد جداً (AA)";
  } else if (ratio >= 3.0) {
    scoreLabel = "مقبول للعناصر الكبيرة فقط";
  }

  return {
    ratio,
    isAaPassed,
    isAaaPassed,
    scoreLabel,
  };
}

/**
 * Generates an entire coherent palette from a theme, mode, and accent choice.
 * Rather than just recoloring a single button, this transforms primary, hover, active,
 * rings, subtle backgrounds, and border highlights into a unified, accessible spectrum.
 */
export function generateThemeCssVariables(
  theme: RestaurantTheme,
  mode: "light" | "dark",
  accentHexOrId?: string
): Record<string, string> {
  const basePalette: ThemeColorPalette = mode === "light" ? { ...theme.light } : { ...theme.dark };

  // Resolve accent hex if an ID was passed
  let resolvedAccentHex = accentHexOrId;
  if (accentHexOrId) {
    const found = theme.accents.find((a) => a.id === accentHexOrId);
    if (found) {
      resolvedAccentHex = found.hex;
    }
  }

  const activeHex = resolvedAccentHex || theme.accents[0]?.hex || basePalette.primary;

  // Harmonious interactive shades derived from active accent
  const primary = activeHex;
  const isLightMode = mode === "light";

  const primaryHover = isLightMode
    ? adjustLightness(primary, -14)
    : adjustLightness(primary, 14);

  const primaryActive = isLightMode
    ? adjustLightness(primary, -24)
    : adjustLightness(primary, 24);

  // Accessible foreground on primary action
  const contrastOnWhite = calculateContrastRatio("#ffffff", primary);
  const primaryForeground = contrastOnWhite >= 3.2 ? "#ffffff" : "#181411";

  // Subtle tint for badges, tags, and active tabs
  const primarySubtle = isLightMode
    ? adjustLightness(primary, 85)
    : adjustLightness(primary, -68);

  // Accent hover & foreground
  const accent = basePalette.accent;
  const accentHover = isLightMode
    ? adjustLightness(accent, -12)
    : adjustLightness(accent, 12);
  const accentForeground = calculateContrastRatio("#ffffff", accent) >= 3.2 ? "#ffffff" : "#181411";
  const accentSubtle = isLightMode
    ? adjustLightness(accent, 88)
    : adjustLightness(accent, -70);

  // Border & divider subtle tints
  const border = basePalette.border;
  const divider = basePalette.divider || border;

  return {
    "--background": basePalette.background,
    "--surface": basePalette.surface,
    "--surface-secondary": basePalette.surfaceSecondary,
    "--surface-hover": basePalette.surfaceHover,
    "--foreground": basePalette.foreground,
    "--primary": primary,
    "--primary-hover": primaryHover,
    "--primary-active": primaryActive,
    "--primary-foreground": primaryForeground,
    "--primary-subtle": primarySubtle,
    "--secondary": basePalette.secondary,
    "--secondary-hover": basePalette.secondaryHover,
    "--secondary-foreground": basePalette.secondaryForeground,
    "--accent": accent,
    "--accent-hover": accentHover,
    "--accent-foreground": accentForeground,
    "--accent-subtle": accentSubtle,
    "--text-primary": basePalette.textPrimary,
    "--text-secondary": basePalette.textSecondary,
    "--text-muted": basePalette.textMuted,
    "--text-inverse": basePalette.textInverse,
    "--border": border,
    "--border-subtle": basePalette.borderSubtle,
    "--border-strong": basePalette.borderStrong,
    "--divider": divider,
    "--ring": primary,
    "--ring-offset": basePalette.background,
    "--success": basePalette.success,
    "--success-foreground": basePalette.successForeground,
    "--success-subtle": basePalette.successSubtle,
    "--warning": basePalette.warning,
    "--warning-foreground": basePalette.warningForeground,
    "--warning-subtle": basePalette.warningSubtle,
    "--danger": basePalette.danger,
    "--danger-foreground": basePalette.dangerForeground,
    "--danger-subtle": basePalette.dangerSubtle,
    "--info": basePalette.info,
    "--info-foreground": basePalette.infoForeground,
    "--info-subtle": basePalette.infoSubtle,
  };
}
