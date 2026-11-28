import { useLocalizationStore } from "@/lib/stores/localization-store";

export const translations = {
  ar: {
    // Brand & Identity
    restaurantName: "مطعم سفرة الأصالة",
    digitalMenu: "قائمة الطعام الرقمية",
    egyptianIdentity: "سفرة الأصالة • أكل مصري ومشويات بلدي",
    menuTitle: "قائمة الطعام والمشويات",
    menuSubtitle: "مشاوي فحم بلدي، طواجن فخار مصرية، وحلويات شرقية بالسمن الفلاحي",
    searchPlaceholder: "ابحث عن طبق، مشويات، طاجن، ملوخية...",
    open: "مفتوح",
    closed: "مغلق",

    // Navigation
    navHome: "الرئيسية",
    navMenu: "المنيو",
    navOrders: "طلباتي",
    navCart: "السلة",
    navAbout: "من نحن",
    navContact: "اتصل بنا",
    navAdmin: "الإدارة",
    navMore: "المزيد",
    recentOrders: "طلبات الجلسة الحالية",
    noOrdersYet: "لا توجد طلبات سابقة",
    noOrdersDesc: "عند تأكيد أي طلب، سيظهر هنا فوراً لمتابعته واستعراض فاتورته بدون الحاجة لحساب.",
    viewStatus: "متابعة الطلب",
    addedToCart: "تمت الإضافة!",
    restaurantHotline: "الاتصال المباشر بالمطعم",

    // Categories & Filters
    allCategories: "الكل",
    all: "الكل",
    bestSellers: "الأكثر طلباً",
    offers: "عروض",
    newItems: "جديد",
    allDishes: "جميع الأقسام",

    // Product Cards & Details
    addToCart: "إضافة للسلة",
    add: "إضافة",
    details: "التفاصيل",
    calories: "السعرات",
    caloriesUnit: "سعرة",
    bestSellerBadge: "الأكثر طلباً",
    newBadge: "جديد",
    specialOfferBadge: "خصم خاص",
    soldOutBadge: "نفد مؤقتاً",
    currency: "ج.م",

    // Layout Switcher
    viewMode: "طريقة العرض",
    oneColumn: "صنف واحد",
    twoColumns: "صنفين",
    threeColumns: "3 أصناف",

    // Counter & Results
    showing: "عرض",
    of: "من أصل",
    dishesCount: "طبق",
    searchResultsFor: "نتائج البحث عن",
    resetFilters: "إلغاء جميع الفلاتر",
    noResultsTitle: "لم يتم العثور على أطباق مطابقة",
    noResultsDesc: "جرب البحث باسم صنف آخر أو إعادة ضبط الفلاتر.",
    noProductsCategory: "لا توجد أطباق مسجلة في هذا القسم حالياً.",

    // Cart & Sticky Bar
    cartTitle: "سلة الطلبات",
    cartItems: "أصناف",
    cartItemSingle: "صنف",
    subtotal: "المجموع الفرعي",
    total: "الإجمالي",
    tax: "ضريبة القيمة المضافة",
    serviceFee: "رسوم الخدمة",
    discount: "خصم الكوبون",
    checkoutBtn: "إتمام الطلب",
    clearCart: "إفراغ السلة",
    emptyCartTitle: "سلة الطلبات فارغة",
    emptyCartDesc: "لم تقم بإضافة أي أطباق شهية بعد. تصفح قائمتنا واختر ما يعجبك!",
    browseMenu: "تصفح القائمة الآن",
    orderNotes: "ملاحظات إضافية على الطلب",
    orderNotesPlaceholder: "مثال: بدون بصل، زيادة طحينة، خبز ساخن...",
    applyCoupon: "تطبيق الكوبون",
    couponPlaceholder: "أدخل كود الخصم...",
    copyCoupon: "نسخ الكوبون",
    couponCopied: "تم نسخ الكود",
    couponSuccess: "تم تطبيق كود الخصم بنجاح!",

    // Product Customization Modal / Page
    selectSize: "اختر الحجم أو الكمية",
    required: "إجباري",
    optional: "اختياري",
    selectModifier: "خيارات إضافية",
    specialInstructions: "تعليمات خاصة للشيف",
    specialInstructionsPlaceholder: "هل لديك أي حساسية أو تفضيل خاص؟",
    unitPrice: "سعر الوحدة",
    confirmAdd: "إضافة للطلب",

    // Checkout
    checkoutTitle: "تأكيد وإتمام الطلب",
    diningOption: "نوع الطلب",
    dineIn: "تناول داخل المطعم (صالة)",
    takeaway: "استلام من المطعم (تيك أواي)",
    tableNumber: "رقم الطاولة",
    selectTable: "اختر طاولتك",
    customerInfo: "بيانات العميل",
    fullName: "الاسم الكريم",
    phone: "رقم الهاتف (واتساب)",
    paymentMethod: "طريقة الدفع",
    payCash: "الدفع نقداً عند الاستلام",
    payCard: "بطاقة بنكية / فيزا",
    confirmOrderBtn: "تأكيد الطلب الفوري",

    // Order Success & Tracking
    orderConfirmed: "تم استلام طلبك بنجاح!",
    orderNumber: "رقم الطلب",
    orderTracker: "متابعة حالة الطلب",
    viewReceipt: "عرض الفاتورة الرقمية",
    backToMenu: "العودة لقائمة الطعام",
  },

  en: {
    // Brand & Identity
    restaurantName: "Sofra Gourmet Restaurant",
    digitalMenu: "Digital Menu & Ordering",
    egyptianIdentity: "Sofra Gourmet • Authentic Egyptian Cuisine & Grills",
    menuTitle: "Food Menu & Charcoal Grills",
    menuSubtitle: "Prime Baladi charcoal grills, Egyptian clay tagines, and traditional desserts",
    searchPlaceholder: "Search for grills, tagines, molokhia, koshary...",
    open: "Open",
    closed: "Closed",

    // Navigation
    navHome: "Home",
    navMenu: "Menu",
    navOrders: "My Orders",
    navCart: "Cart",
    navAbout: "About Us",
    navContact: "Contact",
    navAdmin: "Admin",
    navMore: "More",
    recentOrders: "Session Orders",
    noOrdersYet: "No orders yet",
    noOrdersDesc: "Placed orders will appear here immediately for tracking without registration.",
    viewStatus: "Track Order",
    addedToCart: "Added!",
    restaurantHotline: "Call Restaurant Hotline",

    // Categories & Filters
    allCategories: "All",
    all: "All",
    bestSellers: "Best Sellers",
    offers: "Offers",
    newItems: "New",
    allDishes: "All Sections",

    // Product Cards & Details
    addToCart: "Add to Cart",
    add: "Add",
    details: "Details",
    calories: "Calories",
    caloriesUnit: "kcal",
    bestSellerBadge: "Best Seller",
    newBadge: "New",
    specialOfferBadge: "Special Offer",
    soldOutBadge: "Sold Out",
    currency: "EGP",

    // Layout Switcher
    viewMode: "Layout Mode",
    oneColumn: "1 Column",
    twoColumns: "2 Columns",
    threeColumns: "3 Columns",

    // Counter & Results
    showing: "Showing",
    of: "of",
    dishesCount: "dishes",
    searchResultsFor: "Search results for",
    resetFilters: "Reset All Filters",
    noResultsTitle: "No Matching Dishes Found",
    noResultsDesc: "Try searching with a different term or reset your filters.",
    noProductsCategory: "No dishes currently available in this section.",

    // Cart & Sticky Bar
    cartTitle: "Shopping Cart",
    cartItems: "items",
    cartItemSingle: "item",
    subtotal: "Subtotal",
    total: "Total",
    tax: "VAT (14%)",
    serviceFee: "Service Fee",
    discount: "Coupon Discount",
    checkoutBtn: "Proceed to Checkout",
    clearCart: "Clear Cart",
    emptyCartTitle: "Your Cart is Empty",
    emptyCartDesc: "You haven't added any delicious dishes yet. Explore our menu and pick your favorites!",
    browseMenu: "Browse Menu Now",
    orderNotes: "Order Notes / Special Requests",
    orderNotesPlaceholder: "e.g., no onions, extra tahini, extra hot bread...",
    applyCoupon: "Apply Coupon",
    couponPlaceholder: "Enter promo code...",
    copyCoupon: "Copy Code",
    couponCopied: "Code Copied",
    couponSuccess: "Discount code applied successfully!",

    // Product Customization Modal / Page
    selectSize: "Select Size or Portion",
    required: "Required",
    optional: "Optional",
    selectModifier: "Customize & Additions",
    specialInstructions: "Special Instructions for the Chef",
    specialInstructionsPlaceholder: "Any food allergies or specific preferences?",
    unitPrice: "Unit Price",
    confirmAdd: "Add to Order",

    // Checkout
    checkoutTitle: "Checkout & Confirmation",
    diningOption: "Dining Option",
    dineIn: "Dine-in (Restaurant Table)",
    takeaway: "Takeaway (Pickup)",
    tableNumber: "Table Number",
    selectTable: "Select Table",
    customerInfo: "Customer Details",
    fullName: "Full Name",
    phone: "Mobile Phone (WhatsApp)",
    paymentMethod: "Payment Method",
    payCash: "Cash on Delivery / Counter",
    payCard: "Credit / Debit Card",
    confirmOrderBtn: "Place Order Now",

    // Order Success & Tracking
    orderConfirmed: "Order Placed Successfully!",
    orderNumber: "Order Number",
    orderTracker: "Track Order Status",
    viewReceipt: "View Digital Receipt",
    backToMenu: "Back to Menu",
  },
};

export type TranslationKey = keyof typeof translations.ar;

/**
 * React hook to get reactive translations based on currently active locale.
 */
export function useTranslation() {
  const { locale, direction, setLocale, toggleLocale } = useLocalizationStore();
  const t = translations[locale] || translations.ar;

  return {
    t,
    locale,
    direction,
    isRTL: direction === "rtl",
    setLocale,
    toggleLocale,
  };
}
