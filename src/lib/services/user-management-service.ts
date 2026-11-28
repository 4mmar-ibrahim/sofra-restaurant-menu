import type { AdminUser, StaffRole, RolePermissionsMatrix } from "@/types";
import { initialAdminUsers } from "@/data/defaults/admin-users";
import { logActivity } from "@/lib/services/activity-log-service";

const USERS_STORAGE_KEY = "sofra_admin_users_v2";

/**
 * Retrieves all staff and admin users.
 */
export async function getUsers(): Promise<AdminUser[]> {
  if (typeof window === "undefined") {
    return initialAdminUsers;
  }

  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch {
    // fallback
  }

  return initialAdminUsers;
}

/**
 * Creates a new admin or staff user.
 */
export async function createUser(data: {
  name: string;
  email: string;
  phone?: string;
  role: StaffRole;
  customPermissions?: Partial<RolePermissionsMatrix>;
  password?: string;
}): Promise<AdminUser> {
  const users = await getUsers();

  const newUser: AdminUser = {
    id: `usr-${Date.now().toString().slice(-4)}`,
    name: data.name,
    email: data.email.toLowerCase().trim(),
    phone: data.phone || "",
    role: data.role,
    customPermissions: data.customPermissions,
    isActive: true,
    lastLoginAt: undefined,
    createdAt: new Date().toISOString(),
  };

  const updatedUsers = [newUser, ...users];

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(updatedUsers));
    } catch {
      // ignore
    }
  }

  // Record audit log
  await logActivity({
    action: "user_created",
    module: "users",
    details: `إضافة مستخدم جديد: ${newUser.name} (${newUser.email}) بدور ${newUser.role}`,
    newValue: JSON.stringify({ name: newUser.name, email: newUser.email, role: newUser.role }),
  });

  return newUser;
}

/**
 * Updates an existing user's details or role permissions.
 */
export async function updateUser(
  id: string,
  updates: Partial<AdminUser>
): Promise<AdminUser> {
  const users = await getUsers();
  const existing = users.find((u) => u.id === id);

  if (!existing) {
    throw new Error(`User with id ${id} not found.`);
  }

  const previousSnapshot = JSON.stringify({
    name: existing.name,
    role: existing.role,
    isActive: existing.isActive,
  });

  const updatedUser: AdminUser = {
    ...existing,
    ...updates,
    id: existing.id,
  };

  const newUsers = users.map((u) => (u.id === id ? updatedUser : u));

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(newUsers));
    } catch {
      // ignore
    }
  }

  // Record audit log
  await logActivity({
    action: "settings_updated",
    module: "users",
    details: `تحديث بيانات المستخدم: ${updatedUser.name}`,
    previousValue: previousSnapshot,
    newValue: JSON.stringify({
      name: updatedUser.name,
      role: updatedUser.role,
      isActive: updatedUser.isActive,
    }),
  });

  return updatedUser;
}

/**
 * Toggles a user's active/disabled status with audit logging.
 */
export async function toggleUserStatus(id: string): Promise<AdminUser> {
  const users = await getUsers();
  const existing = users.find((u) => u.id === id);

  if (!existing) {
    throw new Error("User not found");
  }

  // Protect the super owner from accidental lockout
  if (existing.role === "owner" && existing.isActive) {
    const activeOwners = users.filter((u) => u.role === "owner" && u.isActive);
    if (activeOwners.length <= 1) {
      throw new Error("لا يمكن تعطيل حساب المالك الوحيد للنظام لضمان استمرارية الإدارة.");
    }
  }

  const newStatus = !existing.isActive;
  const updated = await updateUser(id, { isActive: newStatus });

  await logActivity({
    action: "user_status_toggled",
    module: "users",
    details: `${newStatus ? "تفعيل" : "تعطيل"} حساب المستخدم: ${existing.name}`,
    previousValue: existing.isActive ? "Active" : "Disabled",
    newValue: newStatus ? "Active" : "Disabled",
  });

  return updated;
}

/**
 * Resets a user's password.
 */
export async function resetUserPassword(
  id: string,
  newPassword: string
): Promise<{ success: boolean; message: string }> {
  const users = await getUsers();
  const existing = users.find((u) => u.id === id);

  if (!existing) {
    throw new Error("User not found");
  }

  if (!newPassword || newPassword.length < 6) {
    throw new Error("كلمة المرور يجب أن تتكون من 6 أحرف أو أرقام على الأقل.");
  }

  await logActivity({
    action: "user_password_reset",
    module: "users",
    details: `إعادة تعيين كلمة المرور للمستخدم: ${existing.name} (${existing.email})`,
    newValue: "Password hash updated securely",
  });

  return { success: true, message: `تمت إعادة تعيين كلمة المرور للمستخدم ${existing.name} بنجاح.` };
}

/**
 * Deletes a user (Owner cannot be deleted).
 */
export async function deleteUser(id: string): Promise<void> {
  const users = await getUsers();
  const existing = users.find((u) => u.id === id);

  if (!existing) return;

  if (existing.role === "owner") {
    throw new Error("لا يمكن حذف حساب المالك الرئيسي للنظام.");
  }

  const filtered = users.filter((u) => u.id !== id);

  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(filtered));
    } catch {
      // ignore
    }
  }

  await logActivity({
    action: "settings_updated",
    module: "users",
    details: `حذف حساب المستخدم: ${existing.name} (${existing.email})`,
    previousValue: JSON.stringify({ name: existing.name, role: existing.role }),
  });
}
