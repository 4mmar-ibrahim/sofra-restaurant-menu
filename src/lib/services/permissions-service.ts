import type {
  AdminUser,
  PermissionModule,
  PermissionAction,
  ModulePermissionSet,
  RolePermissionsMatrix,
  StaffRole,
} from "@/types";

export interface PermissionModuleInfo {
  id: PermissionModule;
  labelAr: string;
  labelEn: string;
  descriptionAr: string;
  category: "operations" | "menu" | "marketing" | "administration";
}

export const PERMISSION_MODULES: PermissionModuleInfo[] = [
  {
    id: "dashboard",
    labelAr: "لوحة التحكم والمؤشرات",
    labelEn: "Dashboard & KPIs",
    descriptionAr: "مؤشرات المبيعات المباشرة، الإيرادات، وتتبع حالة الطلبات النشطة.",
    category: "operations",
  },
  {
    id: "orders",
    labelAr: "إدارة الطلبات",
    labelEn: "Orders Management",
    descriptionAr: "استقبال الطلبات، تغيير الحالات، الإلغاء، وطباعة الفواتير.",
    category: "operations",
  },
  {
    id: "products",
    labelAr: "المنتجات والأطباق",
    labelEn: "Products & Dishes",
    descriptionAr: "إضافة وتعديل أسعار المنتجات، الإضافات، وحالات التوفر.",
    category: "menu",
  },
  {
    id: "categories",
    labelAr: "التصنيفات والأقسام",
    labelEn: "Menu Categories",
    descriptionAr: "ترتيب وتعديل تصنيفات المنيو وإظهارها أو إخفائها.",
    category: "menu",
  },
  {
    id: "promotions",
    labelAr: "العروض وأكواد الخصم",
    labelEn: "Promotions & Coupons",
    descriptionAr: "إنشاء حملات الخصم، أكواد الترويجات، وتحديد شروط الاستخدام.",
    category: "marketing",
  },
  {
    id: "customers",
    labelAr: "سجل العملاء والطلبات",
    labelEn: "Customers Directory",
    descriptionAr: "استعراض بيانات العملاء، إجمالي الإنفاق، وتاريخ المشتريات.",
    category: "marketing",
  },
  {
    id: "tables",
    labelAr: "إدارة الطاولات ورموز QR",
    labelEn: "Tables & QR Stands",
    descriptionAr: "إنشاء الطاولات، ربط رموز الاستجابة السريعة، وتتبع الإشغال.",
    category: "operations",
  },
  {
    id: "settings",
    labelAr: "إعدادات النظام العامة",
    labelEn: "General Settings",
    descriptionAr: "معلومات المتجر، ساعات العمل، الفاتورة الضريبية، والثيمات.",
    category: "administration",
  },
  {
    id: "users",
    labelAr: "فريق العمل والمستخدمين",
    labelEn: "Staff & Users",
    descriptionAr: "إضافة المشرفين، تعديل الأدوار، وتعيين مصفوفات الصلاحيات.",
    category: "administration",
  },
  {
    id: "reports",
    labelAr: "التقارير المالية والمحاسبة",
    labelEn: "Financial Reports",
    descriptionAr: "تقارير الضرائب، صافي الأرباح، وأداء الأصناف الأكثر مبيعاً.",
    category: "administration",
  },
  {
    id: "activity",
    labelAr: "سجل النشاطات والمراجعة",
    labelEn: "Activity & Audit Logs",
    descriptionAr: "تتبع التغييرات الحساسة وفروق القيم السابقة والجديدة.",
    category: "administration",
  },
  {
    id: "backup",
    labelAr: "النسخ الاحتياطي والاستعادة",
    labelEn: "Backup & Restore",
    descriptionAr: "توليد النسخ الاحتياطية وتنزيلها واستعادة قواعد البيانات.",
    category: "administration",
  },
];

export const ALL_ACTIONS: PermissionAction[] = ["view", "create", "edit", "delete", "approve"];

export const ACTION_LABELS: Record<PermissionAction, { ar: string; en: string }> = {
  view: { ar: "عرض", en: "View" },
  create: { ar: "إنشاء", en: "Create" },
  edit: { ar: "تعديل", en: "Edit" },
  delete: { ar: "حذف", en: "Delete" },
  approve: { ar: "اعتماد", en: "Approve" },
};

function createBlankPermissions(enabled: boolean): ModulePermissionSet {
  return {
    view: enabled,
    create: enabled,
    edit: enabled,
    delete: enabled,
    approve: enabled,
  };
}

// 1. Owner Matrix (Super Admin - All Permissions)
export const OWNER_PERMISSIONS: RolePermissionsMatrix = {
  dashboard: createBlankPermissions(true),
  orders: createBlankPermissions(true),
  products: createBlankPermissions(true),
  categories: createBlankPermissions(true),
  promotions: createBlankPermissions(true),
  customers: createBlankPermissions(true),
  tables: createBlankPermissions(true),
  settings: createBlankPermissions(true),
  users: createBlankPermissions(true),
  reports: createBlankPermissions(true),
  activity: createBlankPermissions(true),
  backup: createBlankPermissions(true),
};

// 2. Manager Matrix (Comprehensive Operations, Restricted System/Backup)
export const MANAGER_PERMISSIONS: RolePermissionsMatrix = {
  dashboard: { view: true, create: false, edit: false, delete: false, approve: false },
  orders: { view: true, create: true, edit: true, delete: true, approve: true },
  products: { view: true, create: true, edit: true, delete: true, approve: true },
  categories: { view: true, create: true, edit: true, delete: true, approve: true },
  promotions: { view: true, create: true, edit: true, delete: false, approve: true },
  customers: { view: true, create: true, edit: true, delete: false, approve: false },
  tables: { view: true, create: true, edit: true, delete: true, approve: true },
  settings: { view: true, create: false, edit: true, delete: false, approve: false },
  users: { view: true, create: false, edit: false, delete: false, approve: false },
  reports: { view: true, create: false, edit: false, delete: false, approve: false },
  activity: { view: true, create: false, edit: false, delete: false, approve: false },
  backup: { view: false, create: false, edit: false, delete: false, approve: false },
};

// 3. Cashier Matrix (POS, Orders, Tables & Customer directory)
export const CASHIER_PERMISSIONS: RolePermissionsMatrix = {
  dashboard: { view: true, create: false, edit: false, delete: false, approve: false },
  orders: { view: true, create: true, edit: true, delete: false, approve: true },
  products: { view: true, create: false, edit: false, delete: false, approve: false },
  categories: { view: true, create: false, edit: false, delete: false, approve: false },
  promotions: { view: true, create: false, edit: false, delete: false, approve: false },
  customers: { view: true, create: true, edit: false, delete: false, approve: false },
  tables: { view: true, create: false, edit: true, delete: false, approve: false },
  settings: { view: false, create: false, edit: false, delete: false, approve: false },
  users: { view: false, create: false, edit: false, delete: false, approve: false },
  reports: { view: false, create: false, edit: false, delete: false, approve: false },
  activity: { view: false, create: false, edit: false, delete: false, approve: false },
  backup: { view: false, create: false, edit: false, delete: false, approve: false },
};

// 4. Custom Default Matrix
export const CUSTOM_DEFAULT_PERMISSIONS: RolePermissionsMatrix = {
  dashboard: { view: true, create: false, edit: false, delete: false, approve: false },
  orders: { view: true, create: true, edit: false, delete: false, approve: false },
  products: { view: true, create: false, edit: false, delete: false, approve: false },
  categories: { view: true, create: false, edit: false, delete: false, approve: false },
  promotions: { view: false, create: false, edit: false, delete: false, approve: false },
  customers: { view: true, create: false, edit: false, delete: false, approve: false },
  tables: { view: true, create: false, edit: false, delete: false, approve: false },
  settings: { view: false, create: false, edit: false, delete: false, approve: false },
  users: { view: false, create: false, edit: false, delete: false, approve: false },
  reports: { view: false, create: false, edit: false, delete: false, approve: false },
  activity: { view: false, create: false, edit: false, delete: false, approve: false },
  backup: { view: false, create: false, edit: false, delete: false, approve: false },
};

export const ROLE_DEFINITIONS: Record<
  StaffRole,
  {
    titleAr: string;
    titleEn: string;
    badgeColor: string;
    description: string;
  }
> = {
  owner: {
    titleAr: "المالك (Super Admin)",
    titleEn: "Owner",
    badgeColor: "bg-purple-100 text-purple-800 dark:bg-purple-950/50 dark:text-purple-300 border-purple-200",
    description: "صلاحيات مطلقة غير مقيدة على كافة أقسام النظام والبيانات الحساسة.",
  },
  manager: {
    titleAr: "مدير صالة (Manager)",
    titleEn: "Manager",
    badgeColor: "bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 border-amber-200",
    description: "إدارة العمليات اليومية، تعديل المنيو والأسعار، وإدارة الطاولات والعروض.",
  },
  cashier: {
    titleAr: "كاشير ومحاسب (Cashier)",
    titleEn: "Cashier",
    badgeColor: "bg-blue-100 text-blue-800 dark:bg-blue-950/50 dark:text-blue-300 border-blue-200",
    description: "استقبال الطلبات، تسجيل المدفوعات، وإدارة إشغال الطاولات المباشرة.",
  },
  custom: {
    titleAr: "دور مخصص (Custom Role)",
    titleEn: "Custom Role",
    badgeColor: "bg-stone-100 text-stone-800 dark:bg-stone-800 dark:text-stone-300 border-stone-300",
    description: "مصفوفة صلاحيات مخصصة ومحددة بدقة لكل قسم وإجراء.",
  },
  chef: {
    titleAr: "شاشة المطبخ (Chef)",
    titleEn: "Kitchen Chef",
    badgeColor: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300 border-emerald-200",
    description: "عرض الطلبات النشطة، استلام بنود التحضير، وتحديث حالة الجاهزية.",
  },
  waiter: {
    titleAr: "نادل صالة (Waiter)",
    titleEn: "Floor Waiter",
    badgeColor: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950/50 dark:text-indigo-300 border-indigo-200",
    description: "تسجيل طلبات الزبائن وتوصيل الأطباق للطاولات.",
  },
};

/**
 * Resolves the full permission matrix for a user.
 */
export function getUserPermissions(user: AdminUser): RolePermissionsMatrix {
  let base: RolePermissionsMatrix;

  switch (user.role) {
    case "owner":
      return OWNER_PERMISSIONS;
    case "manager":
      base = { ...MANAGER_PERMISSIONS };
      break;
    case "cashier":
      base = { ...CASHIER_PERMISSIONS };
      break;
    case "custom":
    default:
      base = { ...CUSTOM_DEFAULT_PERMISSIONS };
      break;
  }

  // Overlay custom permissions if defined
  if (user.customPermissions) {
    const customized: RolePermissionsMatrix = JSON.parse(JSON.stringify(base));
    for (const mod of PERMISSION_MODULES) {
      if (user.customPermissions[mod.id]) {
        customized[mod.id] = {
          ...customized[mod.id],
          ...user.customPermissions[mod.id],
        };
      }
    }
    return customized;
  }

  return base;
}
