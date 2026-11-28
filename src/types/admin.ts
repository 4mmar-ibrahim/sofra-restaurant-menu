export type StaffRole = "owner" | "manager" | "cashier" | "custom" | "chef" | "waiter";

export type PermissionAction = "view" | "create" | "edit" | "delete" | "approve";

export type PermissionModule =
  | "dashboard"
  | "orders"
  | "products"
  | "categories"
  | "promotions"
  | "customers"
  | "tables"
  | "settings"
  | "users"
  | "reports"
  | "activity"
  | "backup";

export interface ModulePermissionSet {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
  approve: boolean;
}

export type RolePermissionsMatrix = Record<PermissionModule, ModulePermissionSet>;

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: StaffRole;
  customPermissions?: Partial<Record<PermissionModule, Partial<ModulePermissionSet>>>;
  isActive: boolean;
  lastLoginAt?: string;
  avatarUrl?: string;
  createdAt: string;
}

export type ActivityAction =
  | "order_created"
  | "order_status_updated"
  | "order_cancelled"
  | "menu_item_updated"
  | "menu_item_created"
  | "category_updated"
  | "promotion_created"
  | "settings_updated"
  | "user_created"
  | "user_status_toggled"
  | "user_password_reset"
  | "user_login"
  | "backup_generated"
  | "backup_restored";

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  role: StaffRole;
  action: ActivityAction;
  module?: PermissionModule | string;
  details: string;
  previousValue?: string;
  newValue?: string;
  ipAddress?: string;
  createdAt: string;
}
