export interface NavLink {
  title: string;
  href: string;
  icon?: string;
  badge?: string;
  description?: string;
}

export interface AdminNavSection {
  title: string;
  items: NavLink[];
}

export const CUSTOMER_NAV_LINKS: NavLink[] = [
  { title: "قائمة الطعام", href: "/menu" },
  { title: "سلة الطلبات", href: "/cart" },
  { title: "عن المطعم", href: "/about" },
  { title: "اتصل بنا", href: "/contact" },
];

export const ADMIN_NAV_SECTIONS: AdminNavSection[] = [
  {
    title: "العمليات والطلبات",
    items: [
      { title: "لوحة التحكم", href: "/admin/dashboard", icon: "LayoutDashboard" },
      { title: "إدارة الطلبات", href: "/admin/orders", icon: "Receipt", badge: "3 جديدة" },
      { title: "إدارة الطاولات و QR", href: "/admin/tables", icon: "Armchair" },
    ],
  },
  {
    title: "قائمة الطعام والمنتجات",
    items: [
      { title: "التصنيفات", href: "/admin/categories", icon: "Grid" },
      { title: "المنتجات والأصناف", href: "/admin/products", icon: "UtensilsCrossed" },
      { title: "إضافة منتج جديد", href: "/admin/products/new", icon: "PlusCircle" },
    ],
  },
  {
    title: "التسويق والعملاء",
    items: [
      { title: "العروض والكوبونات", href: "/admin/promotions", icon: "Tag" },
      { title: "سجل العملاء", href: "/admin/customers", icon: "Users" },
    ],
  },
  {
    title: "الإعدادات والنظام",
    items: [
      { title: "الإعدادات العامة", href: "/admin/settings/general", icon: "Settings" },
      { title: "المظهر والهوية", href: "/admin/settings/themes", icon: "Palette" },
      { title: "تخصيص الفاتورة", href: "/admin/settings/receipt", icon: "Printer" },
      { title: "اللغات والمحاذاة", href: "/admin/settings/localization", icon: "Globe" },
      { title: "فريق العمل والصلاحيات", href: "/admin/users", icon: "Shield" },
      { title: "سجل النشاطات", href: "/admin/activity", icon: "Activity" },
      { title: "النسخ الاحتياطي", href: "/admin/backup", icon: "DatabaseBackup" },
    ],
  },
];
