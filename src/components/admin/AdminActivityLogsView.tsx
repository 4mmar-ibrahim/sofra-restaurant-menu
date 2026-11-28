"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Activity,
  Search,
  X,
  Download,
  Eye,
  RotateCcw,
} from "lucide-react";
import type { ActivityLog } from "@/types";
import {
  getActivityLogs,
  clearActivityLogs,
  INITIAL_ACTIVITY_LOGS,
} from "@/lib/services/activity-log-service";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { formatDate } from "@/lib/utils";

type BadgeVariant = "default" | "outline" | "success" | "warning" | "danger" | "info";

const ACTION_LABELS: Record<string, { ar: string; badge: BadgeVariant }> = {
  order_status_updated: { ar: "تحديث حالة طلب", badge: "info" },
  order_created: { ar: "طلب جديد", badge: "success" },
  order_cancelled: { ar: "إلغاء طلب", badge: "danger" },
  promotion_created: { ar: "إنشاء كوبون/عرض", badge: "warning" },
  menu_item_updated: { ar: "تعديل صنف/سعر", badge: "info" },
  menu_item_created: { ar: "إضافة صنف جديد", badge: "success" },
  category_updated: { ar: "تعديل تصنيف", badge: "outline" },
  settings_updated: { ar: "تعديل إعدادات", badge: "warning" },
  user_created: { ar: "إنشاء مستخدم", badge: "success" },
  user_status_toggled: { ar: "تغيير حالة مستخدم", badge: "outline" },
  user_password_reset: { ar: "إعادة تعيين مرور", badge: "warning" },
  user_login: { ar: "تسجيل دخول", badge: "outline" },
  backup_generated: { ar: "توليد نسخة احتياطية", badge: "success" },
  backup_restored: { ar: "استعادة نسخة احتياطية", badge: "danger" },
};

const MODULE_LABELS: Record<string, string> = {
  orders: "الطلبات (Orders)",
  products: "المنتجات (Products)",
  promotions: "العروض (Promotions)",
  settings: "الإعدادات (Settings)",
  users: "المستخدمين (Users)",
  backup: "النسخ الاحتياطي (Backup)",
  categories: "التصنيفات (Categories)",
};

export function AdminActivityLogsView() {
  const { showToast } = useToast();

  const [logs, setLogs] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  // Search & Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedModule, setSelectedModule] = useState<string>("all");
  const [selectedAction, setSelectedAction] = useState<string>("all");

  // Diff Modal
  const [selectedLogForDiff, setSelectedLogForDiff] = useState<ActivityLog | null>(null);

  // Load activity logs asynchronously (React 19 compliant)
  useEffect(() => {
    Promise.resolve().then(() => {
      getActivityLogs().then((res) => {
        setLogs(res);
        setLoading(false);
      });
    });
  }, []);

  // Filtered Logs
  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const matchesSearch =
        log.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
        log.userName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (log.ipAddress && log.ipAddress.includes(searchQuery));

      const matchesModule = selectedModule === "all" || log.module === selectedModule;
      const matchesAction = selectedAction === "all" || log.action === selectedAction;

      return matchesSearch && matchesModule && matchesAction;
    });
  }, [logs, searchQuery, selectedModule, selectedAction]);

  // Statistics
  const stats = useMemo(() => {
    return {
      total: logs.length,
      orders: logs.filter((l) => l.module === "orders").length,
      menu: logs.filter((l) => l.module === "products" || l.module === "categories").length,
      sensitive: logs.filter(
        (l) => l.module === "settings" || l.module === "users" || l.module === "backup"
      ).length,
    };
  }, [logs]);

  // Export Logs Handler
  const handleExportLogs = () => {
    const jsonStr = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(filteredLogs, null, 2)
    )}`;
    const a = document.createElement("a");
    a.href = jsonStr;
    a.download = `audit_logs_sofra_${new Date().toISOString().split("T")[0]}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();

    showToast({
      title: "تم تصدير سجل النشاطات",
      description: `تم تنزيل ملف يحتوي على ${filteredLogs.length} سجل نشاط.`,
      type: "success",
    });
  };

  // Reset Logs to Mock defaults
  const handleResetLogs = async () => {
    if (confirm("هل تريد استعادة سجل النشاطات الافتراضي؟")) {
      await clearActivityLogs();
      setLogs(INITIAL_ACTIVITY_LOGS);
      showToast({
        title: "تمت الاستعادة",
        description: "تمت استعادة سجل العمليات القياسي بنجاح.",
        type: "success",
      });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 dark:border-stone-800 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-stone-900 dark:text-stone-100 mt-1">
            سجل النشاط
          </h1>
          <p className="text-xs text-stone-500 mt-1">
            راجع الإجراءات الإدارية والقيم اللي اتغيرت.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetLogs}
            className="min-h-11 gap-1.5 text-xs text-stone-600 dark:text-stone-400"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>إعادة ضبط السجل</span>
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleExportLogs}
            className="min-h-11 text-xs bg-amber-600 hover:bg-amber-700 text-white font-bold gap-1.5 shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>تصدير السجل</span>
          </Button>
        </div>
      </div>

      {/* KPI Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card className="p-3 sm:p-4 border-stone-200 dark:border-stone-800">
          <span className="text-2xs text-stone-500 block font-medium">كل النشاطات</span>
          <span className="text-xl font-black text-stone-900 dark:text-stone-100 mt-1 block">
            {stats.total}
          </span>
        </Card>

        <Card className="p-3 sm:p-4 border-stone-200 dark:border-stone-800">
          <span className="text-2xs text-stone-500 block font-medium">الطلبات والمبيعات</span>
          <span className="text-xl font-black text-emerald-600 mt-1 block">
            {stats.orders}
          </span>
        </Card>

        <Card className="p-3 sm:p-4 border-stone-200 dark:border-stone-800">
          <span className="text-2xs text-stone-500 block font-medium">تعديلات المنيو</span>
          <span className="text-xl font-black text-blue-600 mt-1 block">
            {stats.menu}
          </span>
        </Card>

        <Card className="p-3 sm:p-4 border-stone-200 dark:border-stone-800">
          <span className="text-2xs text-stone-500 block font-medium">إجراءات حساسة</span>
          <span className="text-xl font-black text-amber-600 mt-1 block">
            {stats.sensitive}
          </span>
        </Card>
      </div>

      {/* Search & Filtering Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white dark:bg-stone-900 p-3.5 rounded-2xl border border-stone-200 dark:border-stone-800">
        <div className="relative min-w-0 flex-1 sm:max-w-md">
          <Search className="w-4 h-4 absolute right-3 top-3.5 text-stone-400" />
          <input
            type="search"
            aria-label="بحث في سجل النشاط"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="ابحث بالإجراء أو المستخدم"
            className="min-h-11 w-full rounded-xl ps-9 pe-11 sm:text-sm border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-base placeholder:text-stone-400 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="مسح البحث"
              className="absolute inset-y-0 end-0 grid w-11 place-items-center text-stone-400 hover:text-stone-600"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="grid grid-cols-2 items-center gap-2 sm:flex sm:flex-wrap">
          {/* Module Filter */}
          <select
            aria-label="تصفية حسب القسم"
            value={selectedModule}
            onChange={(e) => setSelectedModule(e.target.value)}
            className="min-h-11 min-w-0 rounded-xl px-2 border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-medium"
          >
            <option value="all">كل الأقسام</option>
            <option value="orders">الطلبات</option>
            <option value="products">المنتجات</option>
            <option value="promotions">العروض والخصومات</option>
            <option value="settings">إعدادات النظام</option>
            <option value="users">المستخدمين</option>
            <option value="backup">النسخ الاحتياطي</option>
          </select>

          {/* Action Filter */}
          <select
            aria-label="تصفية حسب الإجراء"
            value={selectedAction}
            onChange={(e) => setSelectedAction(e.target.value)}
            className="min-h-11 min-w-0 rounded-xl px-2 border border-stone-200 dark:border-stone-800 bg-stone-50 dark:bg-stone-950 text-xs font-medium"
          >
            <option value="all">كل الإجراءات</option>
            {Object.entries(ACTION_LABELS).map(([actionKey, meta]) => (
              <option key={actionKey} value={actionKey}>
                {meta.ar}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Activity Logs Table */}
      <Card className="border-stone-200 dark:border-stone-800 overflow-hidden">
        <CardContent className="p-0 overflow-x-auto">
          {loading ? (
            <div className="p-8 text-center text-xs text-stone-500">جاري تحميل سجل النشاطات...</div>
          ) : filteredLogs.length === 0 ? (
            <div className="p-12 text-center space-y-2">
              <Activity className="w-8 h-8 mx-auto text-stone-300 dark:text-stone-700" />
              <p className="text-xs font-bold text-stone-700 dark:text-stone-300">لم يتم العثور على أي نشاطات مطابقة</p>
              <p className="text-2xs text-stone-400">جرب تعديل خيارات البحث أو الفلترة المطبقة.</p>
            </div>
          ) : (
            <>
            <ul className="divide-y divide-border lg:hidden" aria-label="سجل النشاط">
              {filteredLogs.map((log) => {
                const action = ACTION_LABELS[log.action];
                return (
                  <li key={log.id} className="space-y-2.5 p-3.5 sm:p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <Badge variant={action?.badge ?? "outline"}>{action?.ar ?? log.action}</Badge>
                      <time dateTime={log.createdAt} dir="ltr" className="text-xs text-text-muted">
                        {formatDate(log.createdAt)} · {log.createdAt.split("T")[1]?.slice(0, 5)}
                      </time>
                    </div>
                    <p className="break-words text-sm font-semibold leading-relaxed text-text-primary">{log.details}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-text-secondary">
                      <span className="min-w-0 break-words">
                        {log.userName} · {MODULE_LABELS[log.module || ""] || log.module || "عام"}
                      </span>
                      <span dir="ltr" className="text-text-muted">{log.ipAddress || "—"}</span>
                    </div>
                    {Boolean(log.previousValue || log.newValue) && (
                      <Button type="button" variant="outline" size="sm" onClick={() => setSelectedLogForDiff(log)} className="min-h-11 w-full justify-center gap-2 sm:w-auto">
                        <Eye className="size-4" aria-hidden="true" />
                        معاينة الفرق
                      </Button>
                    )}
                  </li>
                );
              })}
            </ul>
            <table className="hidden w-full min-w-[720px] text-right text-xs lg:table">
              <thead className="bg-stone-50 dark:bg-stone-900/80 border-b border-stone-200 dark:border-stone-800 text-stone-500">
                <tr>
                  <th className="py-3 px-4 font-semibold">المستخدم والمنفذ</th>
                  <th className="py-3 px-4 font-semibold">القسم</th>
                  <th className="py-3 px-4 font-semibold">نوع الإجراء</th>
                  <th className="py-3 px-4 font-semibold">تفاصيل العملية</th>
                  <th className="py-3 px-4 font-semibold">تاريخ ووقت الإجراء</th>
                  <th className="py-3 px-4 font-semibold">عنوان IP</th>
                  <th className="py-3 px-4 font-semibold text-center">فروق القيم</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100 dark:divide-stone-800">
                {filteredLogs.map((log) => {
                  const actionMeta = ACTION_LABELS[log.action] || {
                    ar: log.action,
                    badge: "outline",
                  };
                  const hasDiff = Boolean(log.previousValue || log.newValue);

                  return (
                    <tr
                      key={log.id}
                      className="hover:bg-stone-50/60 dark:hover:bg-stone-900/40 transition-colors"
                    >
                      {/* User */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 font-bold flex items-center justify-center shrink-0 text-2xs">
                            {log.userName.charAt(0)}
                          </div>
                          <div>
                            <span className="font-bold text-stone-900 dark:text-stone-100 block">
                              {log.userName}
                            </span>
                            <span className="text-[10px] text-stone-400 font-mono">
                              {log.role}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Module */}
                      <td className="py-3.5 px-4 font-medium text-stone-700 dark:text-stone-300">
                        {MODULE_LABELS[log.module || ""] || log.module || "عام"}
                      </td>

                      {/* Action */}
                      <td className="py-3.5 px-4">
                        <Badge variant={actionMeta.badge} className="text-2xs">
                          {actionMeta.ar}
                        </Badge>
                      </td>

                      {/* Details */}
                      <td className="py-3.5 px-4 font-medium text-stone-800 dark:text-stone-200 max-w-sm">
                        {log.details}
                      </td>

                      {/* Timestamp */}
                      <td className="py-3.5 px-4 text-stone-400 font-mono text-[11px] whitespace-nowrap">
                        {formatDate(log.createdAt)} -{" "}
                        {log.createdAt.split("T")[1]?.slice(0, 5) || "00:00"}
                      </td>

                      {/* IP */}
                      <td className="py-3.5 px-4 text-stone-400 font-mono text-[11px]">
                        {log.ipAddress || "-"}
                      </td>

                      {/* Diff Viewer Button */}
                      <td className="py-3.5 px-4 text-center">
                        {hasDiff ? (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setSelectedLogForDiff(log)}
                            className="h-7 px-2 text-2xs gap-1 border-stone-200 dark:border-stone-800 text-amber-600 hover:text-amber-700 font-semibold"
                          >
                            <Eye className="w-3 h-3" />
                            <span>معاينة الفرق</span>
                          </Button>
                        ) : (
                          <span className="text-stone-300 text-2xs">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            </>
          )}
        </CardContent>
      </Card>

      {/* ========================================================================= */}
      {/* MODAL: DIFF INSPECTOR (Previous Value vs New Value) */}
      {/* ========================================================================= */}
      <Modal
        isOpen={Boolean(selectedLogForDiff)}
        onClose={() => setSelectedLogForDiff(null)}
        title="التغييرات المسجّلة"
        description={selectedLogForDiff ? `بواسطة ${selectedLogForDiff.userName} (${selectedLogForDiff.role})` : undefined}
        footer={<Button variant="outline" onClick={() => setSelectedLogForDiff(null)} className="min-h-11 w-full sm:w-auto">إغلاق</Button>}
      >
        {selectedLogForDiff && (
            <div className="max-h-[52dvh] space-y-3 overflow-y-auto overscroll-contain text-xs">
              <p className="p-3 rounded-xl bg-stone-50 dark:bg-stone-800/40 font-medium text-stone-800 dark:text-stone-200 border border-stone-100 dark:border-stone-800">
                {selectedLogForDiff.details}
              </p>

              {/* Side-by-Side Diff */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Previous Value */}
                <div className="p-3 rounded-2xl bg-red-50/50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 space-y-1.5">
                  <span className="text-2xs font-bold text-red-700 dark:text-red-400 block">
                    القيمة السابقة
                  </span>
                  <pre className="p-2.5 rounded-xl bg-white dark:bg-stone-950 text-red-800 dark:text-red-300 font-mono text-[11px] whitespace-pre-wrap break-all border border-red-100 dark:border-red-900/20">
                    {selectedLogForDiff.previousValue || "لا توجد قيمة سابقة (قيد الإنشاء)"}
                  </pre>
                </div>

                {/* New Value */}
                <div className="p-3 rounded-2xl bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/30 space-y-1.5">
                  <span className="text-2xs font-bold text-emerald-700 dark:text-emerald-400 block">
                    القيمة الجديدة
                  </span>
                  <pre className="p-2.5 rounded-xl bg-white dark:bg-stone-950 text-emerald-800 dark:text-emerald-300 font-mono text-[11px] whitespace-pre-wrap break-all border border-emerald-100 dark:border-emerald-900/20">
                    {selectedLogForDiff.newValue || "تم الحذف / لا توجد قيمة"}
                  </pre>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 break-all text-2xs text-stone-400 pt-2 border-t border-stone-100 dark:border-stone-800">
                <span>تاريخ التوثيق: {selectedLogForDiff.createdAt}</span>
                <span>IP: {selectedLogForDiff.ipAddress}</span>
              </div>
            </div>

        )}
      </Modal>
    </div>
  );
}
