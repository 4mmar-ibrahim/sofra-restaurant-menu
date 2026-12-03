"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Users,
  UserPlus,
  Shield,
  KeyRound,
  UserX,
  UserCheck,
  Search,
  Check,
  X,
  ShieldAlert,
  Phone,
  Mail,
  Edit2,
  Trash2,
} from "lucide-react";
import type {
  AdminUser,
  StaffRole,
  PermissionModule,
  PermissionAction,
  RolePermissionsMatrix,
} from "@/types";
import {
  getUsers,
  createUser,
  updateUser,
  toggleUserStatus,
  resetUserPassword,
  deleteUser,
} from "@/lib/services/user-management-service";
import {
  PERMISSION_MODULES,
  ALL_ACTIONS,
  ACTION_LABELS,
  ROLE_DEFINITIONS,
  getUserPermissions,
  OWNER_PERMISSIONS,
} from "@/lib/services/permissions-service";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";

const SELECTABLE_MODULES = PERMISSION_MODULES.filter(({ id }) => id !== "reports");

const PAGE_ACTIONS: Record<PermissionModule, PermissionAction[]> = {
  dashboard: ["view"],
  orders: ["view", "edit", "approve", "delete"],
  products: ["view", "create", "edit", "delete"],
  categories: ["view", "create", "edit", "delete"],
  promotions: ["view", "create", "edit", "delete"],
  customers: ["view", "edit"],
  tables: ["view", "create", "edit", "delete"],
  settings: ["view", "edit"],
  users: ["view", "create", "edit", "delete"],
  reports: ["view"],
  activity: ["view"],
  backup: ["view", "create", "approve", "delete"],
};

const EMPTY_PAGE_PERMISSIONS = { view: false, create: false, edit: false, delete: false, approve: false };

function emptyPermissionMatrix(): RolePermissionsMatrix {
  return Object.fromEntries(PERMISSION_MODULES.map(({ id }) => [
    id, { ...EMPTY_PAGE_PERMISSIONS },
  ])) as RolePermissionsMatrix;
}

export function AdminUsersView() {
  const { showToast } = useToast();

  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");

  // Modals state
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const staffDialog = React.useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (isAddEditModalOpen && staffDialog.current && !staffDialog.current.open) {
      staffDialog.current.showModal();
    }
  }, [isAddEditModalOpen]);

  const [editingUser, setEditingUser] = useState<AdminUser | null>(null);

  const [isResetPasswordModalOpen, setIsResetPasswordModalOpen] = useState(false);
  const [targetUserForPassword, setTargetUserForPassword] = useState<AdminUser | null>(null);
  const [newPassword, setNewPassword] = useState("");

  const [isMatrixModalOpen, setIsMatrixModalOpen] = useState(false);
  const [inspectedUser, setInspectedUser] = useState<AdminUser | null>(null);
  const [inspectedMatrix, setInspectedMatrix] = useState<RolePermissionsMatrix>(OWNER_PERMISSIONS);
  const [isMatrixEditable, setIsMatrixEditable] = useState(false);

  const [formPermissions, setFormPermissions] = useState(emptyPermissionMatrix);

  // Form State for Add / Edit
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "manager" as StaffRole,
    password: "",
  });

  // Load users asynchronously (React 19 compliant)
  useEffect(() => {
    Promise.resolve().then(() => {
      getUsers().then((res) => {
        setUsers(res);
        setLoading(false);
      });
    });
  }, []);

  // Filtered Users List
  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch =
        u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (u.phone && u.phone.includes(searchQuery));

      const matchesRole = roleFilter === "all" || u.role === roleFilter;
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "active" && u.isActive) ||
        (statusFilter === "disabled" && !u.isActive);

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, searchQuery, roleFilter, statusFilter]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: users.length,
      active: users.filter((u) => u.isActive).length,
      disabled: users.filter((u) => !u.isActive).length,
      owners: users.filter((u) => u.role === "owner").length,
    };
  }, [users]);

  // Open Add Modal
  const handleOpenAddModal = () => {
    setEditingUser(null);
    setFormPermissions(emptyPermissionMatrix());
    setFormData({
      name: "",
      email: "",
      phone: "",
      role: "manager",
      password: "",
    });
    setIsAddEditModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (user: AdminUser) => {
    setEditingUser(user);
    setFormPermissions(user.role === "custom" ? getUserPermissions(user) : emptyPermissionMatrix());
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      role: user.role,
      password: "",
    });
    setIsAddEditModalOpen(true);
  };

  // Submit Add / Edit Form
  const handleSaveUser = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim() || !formData.email.trim()) {
      showToast({
        title: "بيانات ناقصة",
        description: "يرجى إدخال اسم المستخدم وبريده الإلكتروني.",
        type: "error",
      });
      return;
    }

    try {
      if (editingUser) {
        const updated = await updateUser(editingUser.id, {
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          customPermissions: formData.role === "custom" ? formPermissions : undefined,
        });

        setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
        showToast({
          title: "تم تعديل المستخدم",
          description: `تم حفظ تعديلات المستخدم ${updated.name} بنجاح.`,
          type: "success",
        });
      } else {
        const created = await createUser({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          role: formData.role,
          customPermissions: formData.role === "custom" ? formPermissions : undefined,
          password: formData.password,
        });

        setUsers((prev) => [created, ...prev]);
        showToast({
          title: "تمت إضافة المستخدم",
          description: `تم إنشاء حساب ${created.name} وتعيين الدور بنجاح.`,
          type: "success",
        });
      }

      setIsAddEditModalOpen(false);
    } catch (err: unknown) {
      showToast({
        title: "خطأ في العملية",
        description: err instanceof Error ? err.message : "تعذر حفظ بيانات المستخدم.",
        type: "error",
      });
    }
  };

  // Toggle User Active Status
  const handleToggleStatus = async (user: AdminUser) => {
    try {
      const updated = await toggleUserStatus(user.id);
      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast({
        title: updated.isActive ? "تم تنشيط الحساب" : "تم تعطيل الحساب",
        description: `حساب ${updated.name} الآن ${updated.isActive ? "نشط" : "معطل"}.`,
        type: "success",
      });
    } catch (err: unknown) {
      showToast({
        title: "تعذر تغيير الحالة",
        description: err instanceof Error ? err.message : "حدث خطأ غير متوقع.",
        type: "error",
      });
    }
  };

  // Open Reset Password
  const handleOpenResetPassword = (user: AdminUser) => {
    setTargetUserForPassword(user);
    setNewPassword("");
    setIsResetPasswordModalOpen(true);
  };

  // Submit Reset Password
  const handleConfirmResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetUserForPassword) return;

    if (!newPassword || newPassword.length < 6) {
      showToast({
        title: "كلمة مرور ضعيفة",
        description: "يجب ألا تقل كلمة المرور عن 6 أحرف أو أرقام.",
        type: "error",
      });
      return;
    }

    try {
      const res = await resetUserPassword(targetUserForPassword.id, newPassword);
      showToast({
        title: "تمت إعادة التعيين",
        description: res.message,
        type: "success",
      });
      setIsResetPasswordModalOpen(false);
    } catch (err: unknown) {
      showToast({
        title: "خطأ",
        description: err instanceof Error ? err.message : "تعذر تعيين كلمة المرور.",
        type: "error",
      });
    }
  };

  // Open Permission Matrix Inspector
  const handleInspectPermissions = (user: AdminUser) => {
    setInspectedUser(user);
    const matrix = getUserPermissions(user);
    setInspectedMatrix(JSON.parse(JSON.stringify(matrix)));
    setIsMatrixEditable(user.role === "custom");
    setIsMatrixModalOpen(true);
  };

  // Toggle Matrix Action (for Custom Role)
  const handleToggleMatrixAction = (modId: PermissionModule, action: PermissionAction) => {
    if (!isMatrixEditable) return;

    setInspectedMatrix((prev) => ({
      ...prev,
      [modId]: {
        ...prev[modId],
        [action]: !prev[modId][action],
      },
    }));
  };

  // Save Customized Permission Matrix
  const handleSaveCustomMatrix = async () => {
    if (!inspectedUser) return;

    try {
      const updated = await updateUser(inspectedUser.id, {
        customPermissions: inspectedMatrix,
      });

      setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
      showToast({
        title: "تم حفظ الصلاحيات المخصصة",
        description: `تم تحديث مصفوفة صلاحيات المستخدم ${updated.name} بنجاح.`,
        type: "success",
      });
      setIsMatrixModalOpen(false);
    } catch {
      showToast({
        title: "خطأ",
        description: "تعذر حفظ الصلاحيات المخصصة.",
        type: "error",
      });
    }
  };

  // Delete User
  const handleDeleteUser = async (user: AdminUser) => {
    if (confirm(`هل أنت متأكد من رغبتك في حذف حساب "${user.name}" نهائياً من النظام؟`)) {
      try {
        await deleteUser(user.id);
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        showToast({
          title: "تم حذف المستخدم",
          description: `تم حذف حساب ${user.name} نهائياً.`,
          type: "success",
        });
      } catch (err: unknown) {
        showToast({
          title: "خطأ في الحذف",
          description: err instanceof Error ? err.message : "تعذر حذف الحساب.",
          type: "error",
        });
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="border-amber-500/30 text-amber-600 bg-amber-50/50 dark:bg-amber-950/20 text-xs">
              أمن النظام وإدارة الوصول
            </Badge>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100 mt-1">
            فريق العمل وصلاحيات المستخدمين (Users & Access Matrix)
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            إدارة حسابات موظفي المطعم، تعيين الأدوار القيادية، والتحكم بمصفوفة الصلاحيات التفصيلية لكل قسم وإجراء.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            size="sm"
            onClick={handleOpenAddModal}
            className="text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold gap-1.5 shadow-sm"
          >
            <UserPlus className="w-4 h-4" />
            <span>إضافة مستخدم جديد</span>
          </Button>
        </div>
      </div>

      {/* Safety Notice & Backend Disclaimer */}
      <div className="p-3.5 rounded-2xl bg-stone-100 dark:bg-stone-900 border border-stone-200 dark:border-stone-800 text-xs text-stone-600 dark:text-stone-400 flex items-start gap-2.5">
        <ShieldAlert className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold text-stone-900 dark:text-stone-100">
            واجهات تجريبية تفاعلية (Frontend Mock Interface):
          </p>
          <p className="text-[11px] leading-relaxed">
            تم تجهيز كافة المخططات، الواجهات، وإدارة الصلاحيات عبر بنية برمجية قابلة للربط مباشرة مع خوادم المصادقة (Backend Authentication & RBAC APIs). لا يتم تنفيذ حماية أمنية مشفرة في جانب العميل.
          </p>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-4 border-stone-200 dark:border-stone-800">
          <span className="text-2xs text-stone-500 block font-medium">إجمالي المستخدمين</span>
          <span className="text-xl font-black text-stone-900 dark:text-stone-100 mt-1 block">
            {stats.total}
          </span>
        </Card>

        <Card className="p-4 border-stone-200 dark:border-stone-800">
          <span className="text-2xs text-stone-500 block font-medium">المستخدمين النشطين</span>
          <span className="text-xl font-black text-emerald-600 mt-1 block">
            {stats.active}
          </span>
        </Card>

        <Card className="p-4 border-stone-200 dark:border-stone-800">
          <span className="text-2xs text-stone-500 block font-medium">الحسابات المعطلة</span>
          <span className="text-xl font-black text-stone-400 mt-1 block">
            {stats.disabled}
          </span>
        </Card>

        <Card className="p-4 border-stone-200 dark:border-stone-800">
          <span className="text-2xs text-stone-500 block font-medium">الملاك (Super Admins)</span>
          <span className="text-xl font-black text-purple-600 mt-1 block">
            {stats.owners}
          </span>
        </Card>
      </div>

      {/* Search & Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-stone-900 p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 absolute right-3 top-2.5 text-stone-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="بحث بالاسم، البريد الإلكتروني، أو الهاتف..."
            className="w-full pr-9 pl-4 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute left-3 top-2.5 text-stone-400 hover:text-stone-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          {/* Role Filter */}
          <div className="flex items-center gap-1 p-1 bg-stone-100 dark:bg-stone-800 rounded-xl">
            <span className="text-stone-500 px-2 text-2xs font-semibold">الدور:</span>
            {["all", "owner", "manager", "cashier", "custom"].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`px-2.5 py-1 rounded-lg text-2xs font-bold transition-all ${
                  roleFilter === r
                    ? "bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 shadow-2xs"
                    : "text-stone-500 hover:text-stone-900"
                }`}
              >
                {r === "all" ? "الكل" : ROLE_DEFINITIONS[r as StaffRole]?.titleEn || r}
              </button>
            ))}
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-medium"
          >
            <option value="all">كافة الحالات</option>
            <option value="active">الحسابات النشطة فقط</option>
            <option value="disabled">الحسابات المعطلة فقط</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <Card className="border-stone-200 dark:border-stone-800 overflow-hidden">
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-xs text-stone-500">جاري تحميل بيانات المستخدمين...</div>
          ) : filteredUsers.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <Users className="w-8 h-8 mx-auto text-stone-300 dark:text-stone-700" />
              <p className="text-xs font-bold text-stone-700 dark:text-stone-300">لم يتم العثور على أي مستخدمين</p>
              <p className="text-2xs text-stone-400">جرب تعديل خيارات البحث أو الفلترة المطبقة.</p>
            </div>
          ) : (
            <table className="w-full text-right text-xs min-w-[700px]">
              <thead className="bg-stone-50 dark:bg-stone-900/80 border-b border-stone-200 dark:border-stone-800 text-stone-500">
                <tr>
                  <th className="py-3 px-4 font-semibold">المستخدم والبيانات</th>
                  <th className="py-3 px-4 font-semibold">الدور والصلاحية</th>
                  <th className="py-3 px-4 font-semibold">الحالة</th>
                  <th className="py-3 px-4 font-semibold">تاريخ الانضمام</th>
                  <th className="py-3 px-4 font-semibold">آخر تسجيل دخول</th>
                  <th className="py-3 px-4 font-semibold text-center">إدارة الصلاحيات</th>
                  <th className="py-3 px-4 font-semibold text-center">إجراءات الحساب</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {filteredUsers.map((usr) => {
                  const roleDef = ROLE_DEFINITIONS[usr.role] || ROLE_DEFINITIONS.custom;

                  return (
                    <tr
                      key={usr.id}
                      className={`hover:bg-stone-50/60 dark:hover:bg-stone-900/40 transition-colors ${
                        !usr.isActive ? "opacity-60 bg-stone-50/30" : ""
                      }`}
                    >
                      {/* Name & Contact */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-bold flex items-center justify-center shrink-0 text-xs">
                            {usr.name.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-stone-900 dark:text-stone-100 block">
                              {usr.name}
                            </span>
                            <div className="flex items-center gap-2 text-2xs text-stone-400 font-mono mt-0.5">
                              <span className="flex items-center gap-0.5">
                                <Mail className="w-2.5 h-2.5" />
                                {usr.email}
                              </span>
                              {usr.phone && (
                                <span className="flex items-center gap-0.5">
                                  <Phone className="w-2.5 h-2.5" />
                                  {usr.phone}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Role Badge */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-2xs font-bold border ${roleDef.badgeColor}`}
                        >
                          {roleDef.titleAr}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4">
                        <Badge variant={usr.isActive ? "success" : "outline"}>
                          {usr.isActive ? "نشط" : "معطل"}
                        </Badge>
                      </td>

                      {/* Joined Date */}
                      <td className="py-3.5 px-4 text-stone-400 font-mono text-[11px]">
                        {formatDate(usr.createdAt)}
                      </td>

                      {/* Last Login */}
                      <td className="py-3.5 px-4 text-stone-400 font-mono text-[11px]">
                        {usr.lastLoginAt ? formatDate(usr.lastLoginAt) : "لم يسجل دخول"}
                      </td>

                      {/* Inspect Matrix */}
                      <td className="py-3.5 px-4 text-center">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => handleInspectPermissions(usr)}
                          className="h-7 px-2.5 text-2xs gap-1 border-stone-200 dark:border-stone-800"
                        >
                          <Shield className="w-3 h-3 text-amber-600" />
                          <span>مصفوفة الصلاحيات</span>
                        </Button>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(usr)}
                            className="p-1.5 rounded-lg text-stone-500 hover:text-amber-600 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                            title="تعديل البيانات"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleOpenResetPassword(usr)}
                            className="p-1.5 rounded-lg text-stone-500 hover:text-blue-600 hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
                            title="إعادة تعيين كلمة المرور"
                          >
                            <KeyRound className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleToggleStatus(usr)}
                            className={`p-1.5 rounded-lg transition-colors ${
                              usr.isActive
                                ? "text-stone-500 hover:text-amber-600 hover:bg-amber-50"
                                : "text-emerald-600 hover:bg-emerald-50"
                            }`}
                            title={usr.isActive ? "تعطيل الحساب" : "تنشيط الحساب"}
                          >
                            {usr.isActive ? (
                              <UserX className="w-3.5 h-3.5" />
                            ) : (
                              <UserCheck className="w-3.5 h-3.5" />
                            )}
                          </button>

                          {usr.role !== "owner" && (
                            <button
                              type="button"
                              onClick={() => handleDeleteUser(usr)}
                              className="p-1.5 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 transition-colors"
                              title="حذف المستخدم"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </CardContent>
      </Card>

      {/* ========================================================================= */}
      {/* MODAL 1: ADD / EDIT USER */}
      {/* ========================================================================= */}
      {isAddEditModalOpen && (
        <dialog
          ref={staffDialog}
          aria-labelledby="staff-dialog-title"
          onClose={() => setIsAddEditModalOpen(false)}
          className="fixed inset-0 m-auto max-h-[calc(100dvh-1rem)] w-[calc(100%-1rem)] max-w-3xl overflow-y-auto overscroll-contain rounded-2xl border border-border bg-surface text-text-primary shadow-2xl backdrop:bg-black/60 sm:max-h-[calc(100dvh-2rem)]"
          dir="rtl"
        >
            <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 sm:px-6">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
                  <UserPlus className="w-4 h-4" />
                </div>
                <div>
                  <h3 id="staff-dialog-title" className="text-base font-bold text-text-primary">
                    {editingUser ? "تعديل بيانات المستخدم" : "إضافة موظف / مستخدم جديد"}
                  </h3>
                  <p className="text-2xs text-stone-500">
                    {editingUser
                      ? "تعديل الصلاحيات وبيانات التواصل"
                      : "بيانات الموظف والدور والصلاحيات"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => staffDialog.current?.close()}
                aria-label="إغلاق نافذة الموظف"
                className="grid size-10 shrink-0 place-items-center rounded-xl text-text-secondary hover:bg-surface-secondary"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveUser} className="space-y-4 px-4 pt-4 text-sm sm:px-6">
              <div className="space-y-1">
                <label className="block font-semibold text-stone-700 dark:text-stone-300">
                  اسم المستخدم الكامل *
                </label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="مثال: أحمد محمود"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-semibold text-stone-700 dark:text-stone-300">
                    البريد الإلكتروني للوصول *
                  </label>
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    autoComplete="email"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-mono text-left"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block font-semibold text-stone-700 dark:text-stone-300">
                    رقم الهاتف (اختياري)
                  </label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="01012345678"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-mono text-left"
                  />
                </div>
              </div>

              {/* Role Assignment */}
              <div className="space-y-2 pt-2 border-t border-stone-100 dark:border-stone-800">
                <label className="block font-semibold text-stone-700 dark:text-stone-300">
                  تعيين الدور الإداري (Staff Role) *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { id: "owner", title: "المالك (Owner)", desc: "وصول كامل وشامل" },
                    { id: "manager", title: "مدير صالة (Manager)", desc: "العمليات والمنيو" },
                    { id: "cashier", title: "كاشير (Cashier)", desc: "طلبات وطاولات فقط" },
                    { id: "custom", title: "مخصص (Custom)", desc: "تحديد فردي للأذونات" },
                  ].map((r) => (
                    <label
                      key={r.id}
                      className={`p-3 rounded-xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                        formData.role === r.id
                          ? "border-amber-600 bg-amber-50/50 dark:bg-amber-950/20"
                          : "border-stone-200 dark:border-stone-800 hover:border-amber-400"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-stone-900 dark:text-stone-100">{r.title}</span>
                        <input
                          type="radio"
                          name="role"
                          checked={formData.role === r.id}
                          onChange={() => setFormData({ ...formData, role: r.id as StaffRole })}
                          className="text-amber-600"
                        />
                      </div>
                      <span className="text-2xs text-stone-500 mt-1">{r.desc}</span>
                    </label>
                  ))}
                </div>
              </div>

              {formData.role === "custom" && (
                <section aria-labelledby="staff-permissions-heading" className="space-y-3 border-t border-border pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h4 id="staff-permissions-heading" className="font-bold text-text-primary">الصفحات والإجراءات</h4>
                    <span aria-live="polite" className="rounded-full bg-surface-secondary px-3 py-1 text-xs font-semibold text-text-secondary">
                      {SELECTABLE_MODULES.filter(({ id }) => formPermissions[id].view).length} من {SELECTABLE_MODULES.length} صفحات محددة
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-text-secondary">
                    فعّل الصفحة عشان تظهر الإجراءات المتاحة. الاختيارات محفوظة على المتصفح فقط ولم تُربط بتسجيل الدخول.
                  </p>
                  <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border">
                    {SELECTABLE_MODULES.map((module) => {
                      const permissions = formPermissions[module.id];
                      const actions = PAGE_ACTIONS[module.id].filter((action) => action !== "view");
                      return (
                        <li key={module.id} className={`px-3 py-2 sm:px-4 ${permissions.view ? "bg-primary/5" : ""}`}>
                          <div className="flex min-h-10 items-center justify-between gap-3">
                            <span id={`staff-permission-${module.id}`} className="text-sm font-bold">{module.labelAr}</span>
                            <label className="flex min-h-10 shrink-0 cursor-pointer items-center gap-2 text-xs font-semibold text-text-secondary">
                              <input
                                type="checkbox"
                                role="switch"
                                aria-labelledby={`staff-permission-${module.id}`}
                                checked={permissions.view}
                                onChange={(event) => {
                                  const checked = event.target.checked;
                                  setFormPermissions((current) => ({
                                    ...current,
                                    [module.id]: checked ? { ...current[module.id], view: true } : { ...EMPTY_PAGE_PERMISSIONS },
                                  }));
                                }}
                                className="peer sr-only"
                              />
                              <span aria-hidden="true">{permissions.view ? "متاحة" : "مقفولة"}</span>
                              <span aria-hidden="true" className="relative h-5 w-9 rounded-full border border-border bg-surface-secondary after:absolute after:start-0.5 after:top-0.5 after:size-3.5 after:rounded-full after:bg-text-secondary peer-checked:border-primary peer-checked:bg-primary peer-checked:after:start-[1.05rem] peer-checked:after:bg-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-primary" />
                            </label>
                          </div>
                          {permissions.view && actions.length > 0 && (
                            <div role="group" aria-labelledby={`staff-permission-${module.id}`} className="flex flex-wrap gap-2 pb-1 pt-2">
                              {actions.map((action) => (
                                <button
                                  key={action}
                                  type="button"
                                  aria-pressed={permissions[action]}
                                  onClick={() => setFormPermissions((current) => ({
                                    ...current,
                                    [module.id]: { ...current[module.id], [action]: !current[module.id][action] },
                                  }))}
                                  className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-border bg-surface px-3 text-xs font-bold hover:border-primary focus-visible:outline-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:bg-primary/15 aria-pressed:text-primary"
                                >
                                  {permissions[action] && <Check aria-hidden="true" className="size-3.5" />}
                                  {module.id === "orders" && action === "delete" ? "إلغاء الطلب"
                                    : module.id === "backup" && action === "approve" ? "استعادة"
                                    : module.id === "backup" && action === "delete" ? "مسح البيانات"
                                    : ACTION_LABELS[action].ar}
                                </button>
                              ))}
                            </div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              )}

              {/* Initial Password (Only when creating) */}
              {!editingUser && (
                <div className="space-y-1 pt-2 border-t border-stone-100 dark:border-stone-800">
                  <label className="block font-semibold text-stone-700 dark:text-stone-300">
                    كلمة المرور الأولية للولوج *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={6}
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="6 خانات أو أحرف على الأقل"
                    className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-mono"
                  />
                </div>
              )}

              <div className="sticky bottom-0 z-10 -mx-4 flex items-center justify-end gap-2 border-t border-border bg-surface px-4 py-3 sm:-mx-6 sm:px-6">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => staffDialog.current?.close()}
                  className="text-xs"
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold"
                >
                  {editingUser ? "حفظ التعديلات" : "إنشاء المستخدم"}
                </Button>
              </div>
            </form>
        </dialog>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: RESET PASSWORD */}
      {/* ========================================================================= */}
      {isResetPasswordModalOpen && targetUserForPassword && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-md w-full p-6 space-y-4 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 flex items-center justify-center shrink-0">
                <KeyRound className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-bold text-stone-900 dark:text-stone-100 text-sm">
                  إعادة تعيين كلمة المرور
                </h3>
                <p className="text-2xs text-stone-500">
                  للمستخدم: <strong>{targetUserForPassword.name}</strong> ({targetUserForPassword.email})
                </p>
              </div>
            </div>

            <form onSubmit={handleConfirmResetPassword} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="block font-semibold text-stone-700 dark:text-stone-300">
                  كلمة المرور الجديدة
                </label>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="أدخل كلمة المرور الجديدة (6 خانات كحد أدنى)"
                  className="w-full px-3 py-2 rounded-xl border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-mono"
                />
              </div>

              <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/50 text-2xs text-stone-500 leading-relaxed">
                سيُطلب من المستخدم استخدام كلمة المرور الجديدة عند تسجيل الدخول القادم.
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsResetPasswordModalOpen(false)}
                  className="text-xs"
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  className="text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold"
                >
                  تأكيد التعيين
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: PERMISSION MATRIX INSPECTOR & CUSTOMIZER */}
      {/* ========================================================================= */}
      {isMatrixModalOpen && inspectedUser && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-stone-900 rounded-3xl border border-stone-200 dark:border-stone-800 max-w-4xl w-full p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 my-8">
            <div className="flex items-center justify-between border-b border-stone-100 dark:border-stone-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
                  <Shield className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-900 dark:text-stone-100 text-sm flex items-center gap-2">
                    <span>مصفوفة الصلاحيات (Permission Matrix)</span>
                    <Badge variant="outline" className="text-2xs font-mono">
                      {ROLE_DEFINITIONS[inspectedUser.role]?.titleAr || inspectedUser.role}
                    </Badge>
                  </h3>
                  <p className="text-2xs text-stone-500">
                    مستخدم: <strong>{inspectedUser.name}</strong> ({inspectedUser.email})
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setIsMatrixModalOpen(false)}
                className="text-stone-400 hover:text-stone-600 p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Matrix Status Alert */}
            <div className="p-3 rounded-xl bg-stone-50 dark:bg-stone-950 border border-stone-200 dark:border-stone-800 text-xs flex items-center justify-between">
              <span className="text-stone-600 dark:text-stone-400 text-2xs">
                {isMatrixEditable
                  ? "يمكنك تفعيل أو إلغاء أي صلاحية بالنقر مباشرة على خانات الاختيار في المصفوفة."
                  : "الصلاحيات محددة بناءً على الدور القياسي المعين. لتخصيص الأذونات بشكل فردي، غيّر الدور إلى (مخصص / Custom Role)."}
              </span>
              <span className="font-mono text-2xs font-bold text-amber-600">
                12 قسم × 5 إجراءات
              </span>
            </div>

            {/* Matrix Grid Table */}
            <div className="border border-stone-200 dark:border-stone-800 rounded-2xl overflow-hidden overflow-x-auto">
              <table className="w-full text-right text-xs min-w-[560px]">
                <thead className="bg-stone-100 dark:bg-stone-800/70 border-b border-stone-200 dark:border-stone-800 text-stone-600">
                  <tr>
                    <th className="py-3 px-4 font-bold">القسم / الوحدة (Module)</th>
                    {ALL_ACTIONS.map((act) => (
                      <th key={act} className="py-3 px-4 font-bold text-center">
                        {ACTION_LABELS[act].ar} ({ACTION_LABELS[act].en})
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                  {PERMISSION_MODULES.map((mod) => {
                    const rowPerms = inspectedMatrix[mod.id] || {
                      view: false,
                      create: false,
                      edit: false,
                      delete: false,
                      approve: false,
                    };

                    return (
                      <tr
                        key={mod.id}
                        className="hover:bg-stone-50/50 dark:hover:bg-stone-800/30 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <span className="font-bold text-stone-900 dark:text-stone-100 block">
                            {mod.labelAr}
                          </span>
                          <span className="text-[10px] text-stone-400 block font-mono">
                            {mod.labelEn}
                          </span>
                        </td>

                        {ALL_ACTIONS.map((action) => {
                          const isAllowed = rowPerms[action];

                          return (
                            <td key={action} className="py-3 px-4 text-center">
                              {isMatrixEditable ? (
                                <button
                                  type="button"
                                  onClick={() => handleToggleMatrixAction(mod.id, action)}
                                  className={`w-6 h-6 rounded-md border flex items-center justify-center mx-auto transition-all ${
                                    isAllowed
                                      ? "bg-emerald-600 border-emerald-600 text-white shadow-2xs"
                                      : "border-stone-300 dark:border-stone-700 text-transparent hover:border-amber-500"
                                  }`}
                                >
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </button>
                              ) : isAllowed ? (
                                <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 mx-auto">
                                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                                </span>
                              ) : (
                                <span className="inline-flex items-center justify-center w-5 h-5 rounded-md bg-stone-100 dark:bg-stone-800 text-stone-300 dark:text-stone-700 mx-auto">
                                  <X className="w-3 h-3" />
                                </span>
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-stone-100 dark:border-stone-800">
              <span className="text-2xs text-stone-400 font-mono">
                RBAC Matrix Specification v2.0
              </span>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsMatrixModalOpen(false)}
                  className="text-xs"
                >
                  إغلاق
                </Button>
                {isMatrixEditable && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={handleSaveCustomMatrix}
                    className="text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold"
                  >
                    حفظ الصلاحيات المخصصة
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
