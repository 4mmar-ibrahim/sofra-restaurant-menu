"use client";

import React, { useState, useEffect, useMemo, useId } from "react";
import Link from "next/link";
import {
  QrCode,
  Plus,
  Search,
  Filter,
  Users,
  CheckCircle2,
  AlertCircle,
  Clock,
  Edit2,
  Trash2,
  Copy,
  Printer,
  Check,
  X,
  RotateCcw,
  ExternalLink,
  UtensilsCrossed,
} from "lucide-react";
import type { DiningTable, TableStatus } from "@/types/table";
import {
  getTables,
  saveTable,
  deleteTable,
  toggleTableActive,
  updateTableStatus,
  resetTables,
} from "@/lib/services/table-service";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

const SECTIONS_PRESETS = [
  "الصالة الرئيسية",
  "الصالة العائلية",
  "التراس الخارجي",
  "صالة VIP",
];

export function AdminTablesView() {
  const { showToast } = useToast();

  const [tables, setTables] = useState<DiningTable[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSection, setSelectedSection] = useState<string>("all");
  const [selectedStatus, setSelectedStatus] = useState<"all" | TableStatus>("all");
  const [selectedActive, setSelectedActive] = useState<"all" | "active" | "inactive">("all");

  // Modal State (Add / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState<Partial<DiningTable> | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // QR Preview Modal State
  const [selectedQrTable, setSelectedQrTable] = useState<DiningTable | null>(null);
  const [isCopiedQrUrl, setIsCopiedQrUrl] = useState(false);

  // Delete Dialog State
  const [tableToDelete, setTableToDelete] = useState<DiningTable | null>(null);

  // Form IDs for accessibility
  const tableNumId = useId();
  const tableNameId = useId();
  const capacityId = useId();
  const notesId = useId();

  // Load tables on mount
  useEffect(() => {
    let isMounted = true;
    getTables().then((list) => {
      if (isMounted) {
        setTables(list);
        setIsLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Filtered Tables
  const filteredTables = useMemo(() => {
    return tables.filter((table) => {
      // Section filter
      if (selectedSection !== "all" && table.section !== selectedSection) return false;

      // Status filter
      if (selectedStatus !== "all" && table.status !== selectedStatus) return false;

      // Active filter
      if (selectedActive === "active" && !table.isActive) return false;
      if (selectedActive === "inactive" && table.isActive) return false;

      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const numMatch = table.tableNumber.toLowerCase().includes(q);
        const nameMatch = table.name?.toLowerCase().includes(q);
        const sectionMatch = table.section.toLowerCase().includes(q);
        const notesMatch = table.notes?.toLowerCase().includes(q);
        return numMatch || nameMatch || sectionMatch || notesMatch;
      }

      return true;
    });
  }, [tables, selectedSection, selectedStatus, selectedActive, searchQuery]);

  // Statistics KPI
  const stats = useMemo(() => {
    const totalTables = tables.length;
    const availableCount = tables.filter((t) => t.status === "available" && t.isActive).length;
    const occupiedCount = tables.filter((t) => t.status === "occupied").length;
    const reservedCount = tables.filter((t) => t.status === "reserved").length;
    const totalSeats = tables.reduce((sum, t) => sum + (t.capacity || 0), 0);

    return {
      totalTables,
      availableCount,
      occupiedCount,
      reservedCount,
      totalSeats,
    };
  }, [tables]);

  // Toggle Active
  const handleToggleActive = async (id: string, e?: React.MouseEvent) => {
    e?.stopPropagation();
    const res = await toggleTableActive(id);
    if (res.success) {
      setTables((prev) =>
        prev.map((t) => (t.id === id ? { ...t, isActive: res.isActive } : t))
      );
      showToast({
        title: res.isActive ? "تم تفعيل الطاولة" : "تم تعطيل الطاولة",
        description: res.isActive
          ? "أصبحت الطاولة متاحة لاستقبال طلبات الزبائن."
          : "تم إيقاف الطاولة عن العمل مؤقتاً.",
        type: res.isActive ? "success" : "info",
      });
    }
  };

  // Change Status manually
  const handleChangeStatus = async (id: string, status: TableStatus) => {
    const res = await updateTableStatus(id, status);
    if (res.success) {
      setTables((prev) =>
        prev.map((t) => (t.id === id ? { ...t, status } : t))
      );
      showToast({
        title: "تم تغيير حالة الطاولة",
        description: `تم تعيين حالة الطاولة إلى: ${
          status === "available"
            ? "متاحة"
            : status === "occupied"
            ? "مشغولة"
            : status === "reserved"
            ? "محجوزة"
            : "قيد التنظيف"
        }`,
        type: "success",
      });
    }
  };

  // Open Create Modal
  const handleOpenCreateModal = () => {
    const nextNum = `T-0${tables.length + 1}`;
    setEditingTable({
      tableNumber: nextNum,
      name: `طاولة ${nextNum}`,
      section: "الصالة الرئيسية",
      capacity: 4,
      status: "available",
      notes: "",
      isActive: true,
    });
    setModalError(null);
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEditModal = (table: DiningTable) => {
    setEditingTable({ ...table });
    setModalError(null);
    setIsModalOpen(true);
  };

  // Confirm Delete
  const handleConfirmDelete = async () => {
    if (!tableToDelete) return;
    const res = await deleteTable(tableToDelete.id);
    if (res.success) {
      setTables((prev) => prev.filter((t) => t.id !== tableToDelete.id));
      showToast({
        title: "تم الحذف بنجاح",
        description: `تم حذف الطاولة "${tableToDelete.tableNumber}" نهائياً.`,
        type: "success",
      });
    } else {
      showToast({
        title: "تعذر الحذف",
        description: res.error || "لا يمكن حذف الطاولة.",
        type: "error",
      });
    }
    setTableToDelete(null);
  };

  // Reset to Mock
  const handleResetTables = async () => {
    if (!confirm("هل أنت متأكد من استعادة الطاولات الافتراضية؟ سيتم إلغاء التغييرات غير المحفوظة.")) {
      return;
    }
    const fresh = await resetTables();
    setTables(fresh);
    showToast({
      title: "تمت الاستعادة",
      description: "تمت استعادة قائمة الطاولات الافتراضية.",
      type: "info",
    });
  };

  // Save Modal Form
  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTable) return;

    setIsSubmitting(true);
    setModalError(null);

    try {
      const res = await saveTable(editingTable);
      if (!res.success || !res.table) {
        setModalError(res.error || "تعذر حفظ الطاولة. يرجى التأكد من الحقول.");
        setIsSubmitting(false);
        return;
      }

      const updated = await getTables();
      setTables(updated);
      setIsModalOpen(false);
      setEditingTable(null);

      showToast({
        title: "تم حفظ الطاولة",
        description: `تم حفظ الطاولة "${res.table.tableNumber}" بنجاح وتجهيز رابط QR الخاص بها.`,
        type: "success",
      });
    } catch {
      setModalError("حدث خطأ غير متوقع أثناء الحفظ.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Copy QR Target URL
  const handleCopyQrUrl = (url: string) => {
    navigator.clipboard.writeText(url);
    setIsCopiedQrUrl(true);
    showToast({
      title: "تم نسخ رابط الطاولة",
      description: "تم نسخ رابط المنيو المباشر للطاولة إلى الحافظة.",
      type: "success",
    });
    setTimeout(() => setIsCopiedQrUrl(false), 2500);
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">
            إدارة الطاولات ورموز QR (Dine-in Tables)
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            إعداد طاولات الصالة، تجهيز ومعاينة بطاقات QR Code للطلب المباشر، ومراقبة حالة الإشغال والطلبات النشطة.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <Button
            variant="outline"
            size="sm"
            onClick={handleResetTables}
            className="text-xs text-text-muted hover:text-text-primary gap-1.5"
            title="استعادة الطاولات الافتراضية للتجربة"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden md:inline">استعادة الافتراضي</span>
          </Button>

          <Button
            size="sm"
            onClick={handleOpenCreateModal}
            className="bg-primary hover:bg-primary-hover text-white text-xs font-bold gap-1.5 shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>إضافة طاولة جديدة</span>
          </Button>
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Tables */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">إجمالي الطاولات المجهزة</span>
              <span className="text-2xl sm:text-3xl font-black text-text-primary mt-1 block">
                {stats.totalTables}
              </span>
              <span className="text-2xs text-text-muted mt-0.5 block">
                سعة إجمالية: {stats.totalSeats} مقعد
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-500/10 text-primary flex items-center justify-center shrink-0">
              <UtensilsCrossed className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Available Tables */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">الطاولات المتاحة حالياً</span>
              <span className="text-2xl sm:text-3xl font-black text-text-primary mt-1 block">
                {stats.availableCount}
              </span>
              <span className="text-2xs text-success font-semibold mt-0.5 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" />
                <span>جاهزة لاستقبال الزبائن</span>
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Occupied Tables */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">طاولات مشغولة بطلبات</span>
              <span className="text-2xl sm:text-3xl font-black text-text-primary mt-1 block">
                {stats.occupiedCount}
              </span>
              <span className="text-2xs text-amber-600 dark:text-amber-400 mt-0.5 block">
                تخدم طلبات محلية جارية
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-500/10 text-amber-600 flex items-center justify-center shrink-0">
              <Clock className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Reserved & Cleaning */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">طاولات محجوزة / تنظيف</span>
              <span className="text-2xl sm:text-3xl font-black text-text-primary mt-1 block">
                {stats.reservedCount}
              </span>
              <span className="text-2xs text-blue-600 dark:text-blue-400 mt-0.5 block">
                محجوزة مسبقاً لمناسبات
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
              <AlertCircle className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Filter & Search Toolbar */}
      <Card className="bg-surface border-border shadow-xs">
        <CardContent className="p-3 sm:p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {/* Live Search */}
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute right-3 top-3 text-text-muted" />
              <input
                type="text"
                placeholder="ابحث برقم الطاولة (T-01)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-8 pl-3 py-2 rounded-xl bg-surface-secondary border border-border text-text-primary outline-hidden focus:border-primary"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute left-2.5 top-2.5 text-text-muted hover:text-text-primary"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Section Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-text-muted shrink-0">القسم:</span>
              <select
                value={selectedSection}
                onChange={(e) => setSelectedSection(e.target.value)}
                className="w-full p-2 rounded-xl bg-surface-secondary border border-border text-text-primary outline-hidden focus:border-primary font-medium"
              >
                <option value="all">كافة الأقسام</option>
                {SECTIONS_PRESETS.map((sec) => (
                  <option key={sec} value={sec}>
                    {sec}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-text-muted shrink-0">الإشغال:</span>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as "all" | TableStatus)}
                className="w-full p-2 rounded-xl bg-surface-secondary border border-border text-text-primary outline-hidden focus:border-primary font-medium"
              >
                <option value="all">كافة الحالات</option>
                <option value="available">متاحة</option>
                <option value="occupied">مشغولة بطلب</option>
                <option value="reserved">محجوزة</option>
                <option value="cleaning">قيد التنظيف</option>
              </select>
            </div>

            {/* Active Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-text-muted shrink-0">التفعيل:</span>
              <select
                value={selectedActive}
                onChange={(e) => setSelectedActive(e.target.value as "all" | "active" | "inactive")}
                className="w-full p-2 rounded-xl bg-surface-secondary border border-border text-text-primary outline-hidden focus:border-primary font-medium"
              >
                <option value="all">الكل</option>
                <option value="active">مفعلة فقط</option>
                <option value="inactive">معطلة</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4. Tables Cards Grid */}
      {isLoading ? (
        <div className="text-center py-16 text-text-muted">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-xs">جاري تحميل الطاولات وفحص إشغال الطلبات المباشرة...</p>
        </div>
      ) : filteredTables.length === 0 ? (
        <Card className="bg-surface border-border text-center py-12 px-4">
          <div className="w-12 h-12 rounded-2xl bg-surface-secondary text-text-muted flex items-center justify-center mx-auto mb-3">
            <Filter className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-text-primary">لا توجد طاولات مطابقة</h3>
          <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
            لم نجد أي طاولة تطابق الفلاتر المحددة حالياً.
          </p>
          <Button
            size="sm"
            onClick={() => {
              setSearchQuery("");
              setSelectedSection("all");
              setSelectedStatus("all");
              setSelectedActive("all");
            }}
            variant="outline"
            className="mt-4 text-xs"
          >
            إعادة ضبط الفلاتر
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filteredTables.map((table) => {
            const isOccupied = table.status === "occupied";

            return (
              <Card
                key={table.id}
                className={`overflow-hidden bg-surface border transition-all flex flex-col justify-between shadow-xs ${
                  !table.isActive
                    ? "opacity-60 border-dashed border-border"
                    : isOccupied
                    ? "border-amber-500/40 hover:border-amber-500"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="p-4 sm:p-5 space-y-3.5">
                  {/* Top Bar: Table Number, Section & Active Toggle */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <div className="w-10 h-10 rounded-2xl bg-surface-secondary border border-border flex items-center justify-center font-mono font-black text-text-primary text-sm shrink-0">
                        {table.tableNumber}
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-text-primary">{table.name || `طاولة ${table.tableNumber}`}</h4>
                        <span className="text-2xs text-text-muted block">{table.section}</span>
                      </div>
                    </div>

                    <label className="relative inline-flex items-center cursor-pointer shrink-0" title="تفعيل / تعطيل الطاولة">
                      <input
                        type="checkbox"
                        checked={table.isActive}
                        onChange={() => handleToggleActive(table.id)}
                        className="sr-only peer"
                      />
                      <div className="w-8 h-4 bg-stone-300 peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-stone-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-primary" />
                    </label>
                  </div>

                  {/* Status Badge & Capacity */}
                  <div className="flex items-center justify-between text-2xs pt-1">
                    <div className="flex items-center gap-1.5 text-text-secondary">
                      <Users className="w-3.5 h-3.5 text-text-muted shrink-0" />
                      <span>{table.capacity} مقاعد</span>
                    </div>

                    {/* Status Pill */}
                    <div className="flex items-center gap-1">
                      <Badge
                        variant={
                          table.status === "available"
                            ? "success"
                            : table.status === "occupied"
                            ? "default"
                            : "outline"
                        }
                        className="text-3xs"
                      >
                        {table.status === "available"
                          ? "متاحة"
                          : table.status === "occupied"
                          ? "مشغولة بطلب"
                          : table.status === "reserved"
                          ? "محجوزة"
                          : "تنظيف"}
                      </Badge>
                    </div>
                  </div>

                  {/* Active Order Banner if Occupied */}
                  {isOccupied && table.currentOrderId && (
                    <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-2xs">
                      <div className="flex items-center gap-1 text-amber-700 dark:text-amber-300 font-bold">
                        <Clock className="w-3.5 h-3.5" />
                        <span>طلب جاري: {table.currentOrderId}</span>
                      </div>
                      <Link
                        href={`/admin/orders/${table.currentOrderId}`}
                        className="font-bold text-primary hover:underline flex items-center gap-0.5"
                      >
                        <span>متابعة</span>
                        <ExternalLink className="w-3 h-3" />
                      </Link>
                    </div>
                  )}

                  {/* Notes */}
                  {table.notes && (
                    <p className="text-2xs text-text-muted italic line-clamp-1">
                      {table.notes}
                    </p>
                  )}

                  {/* Manual Status Quick Switcher */}
                  <div className="pt-2 border-t border-border/60 flex items-center justify-between text-2xs">
                    <span className="text-text-muted">تغيير الحالة:</span>
                    <select
                      value={table.status}
                      onChange={(e) => handleChangeStatus(table.id, e.target.value as TableStatus)}
                      className="p-1 rounded-lg bg-surface-secondary border border-border text-text-primary text-3xs outline-hidden"
                    >
                      <option value="available">متاحة</option>
                      <option value="occupied">مشغولة</option>
                      <option value="reserved">محجوزة</option>
                      <option value="cleaning">تنظيف</option>
                    </select>
                  </div>
                </div>

                {/* Card Actions Footer */}
                <div className="p-3 bg-surface-secondary/40 border-t border-border flex items-center justify-between text-xs">
                  {/* QR Preview Button */}
                  <button
                    type="button"
                    onClick={() => setSelectedQrTable(table)}
                    className="inline-flex items-center gap-1.5 text-2xs text-primary font-bold hover:underline cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    <span>بطاقة QR</span>
                  </button>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => handleOpenEditModal(table)}
                      title="تعديل الطاولة"
                      className="p-1 text-text-muted hover:text-text-primary hover:bg-surface-secondary rounded-md transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setTableToDelete(table)}
                      title="حذف الطاولة"
                      className="p-1 text-danger/70 hover:text-danger hover:bg-danger/10 rounded-md transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* 5. QR CODE PREVIEW & PRINT MODAL */}
      {selectedQrTable && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-md bg-surface border border-border rounded-3xl shadow-xl overflow-hidden my-6">
            <div className="flex items-center justify-between p-4 border-b border-border bg-surface-secondary/40">
              <div className="flex items-center gap-2">
                <QrCode className="w-4 h-4 text-primary" />
                <span className="font-bold text-xs text-text-primary">
                  بطاقة ورمز QR للطاولة: {selectedQrTable.tableNumber}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setSelectedQrTable(null)}
                className="p-1.5 text-text-muted hover:text-text-primary rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 text-center space-y-5">
              {/* Printable Table Stand Graphic */}
              <div className="p-6 rounded-3xl bg-surface border-2 border-primary/30 shadow-md space-y-4 max-w-xs mx-auto text-center">
                <div className="space-y-1">
                  <span className="text-3xs font-extrabold uppercase tracking-widest text-primary block">
                    مطعم سفرة الأصالة
                  </span>
                  <h3 className="text-lg font-black text-text-primary">
                    طاولة رقم {selectedQrTable.tableNumber}
                  </h3>
                  <span className="text-2xs text-text-muted block">
                    {selectedQrTable.section}
                  </span>
                </div>

                {/* Simulated High-Res SVG QR Code Matrix */}
                <div className="w-44 h-44 mx-auto p-3 bg-white rounded-2xl shadow-inner border border-stone-200 flex flex-col items-center justify-center relative">
                  <svg
                    viewBox="0 0 100 100"
                    className="w-full h-full text-stone-900"
                    fill="currentColor"
                  >
                    {/* Corner Position Detection Patterns */}
                    <rect x="5" y="5" width="26" height="26" rx="3" fill="#1c1917" />
                    <rect x="9" y="9" width="18" height="18" rx="2" fill="#ffffff" />
                    <rect x="13" y="13" width="10" height="10" rx="1.5" fill="#d97706" />

                    <rect x="69" y="5" width="26" height="26" rx="3" fill="#1c1917" />
                    <rect x="73" y="9" width="18" height="18" rx="2" fill="#ffffff" />
                    <rect x="77" y="13" width="10" height="10" rx="1.5" fill="#d97706" />

                    <rect x="5" y="69" width="26" height="26" rx="3" fill="#1c1917" />
                    <rect x="9" y="73" width="18" height="18" rx="2" fill="#ffffff" />
                    <rect x="13" y="77" width="10" height="10" rx="1.5" fill="#d97706" />

                    {/* Matrix Cells */}
                    <rect x="36" y="8" width="5" height="5" />
                    <rect x="44" y="14" width="5" height="5" />
                    <rect x="54" y="8" width="5" height="5" />
                    <rect x="40" y="24" width="5" height="5" />
                    <rect x="48" y="28" width="5" height="5" />
                    <rect x="56" y="22" width="5" height="5" />
                    <rect x="10" y="38" width="5" height="5" />
                    <rect x="22" y="44" width="5" height="5" />
                    <rect x="32" y="38" width="5" height="5" />
                    <rect x="44" y="40" width="12" height="12" rx="3" fill="#d97706" />
                    <rect x="60" y="38" width="5" height="5" />
                    <rect x="72" y="44" width="5" height="5" />
                    <rect x="84" y="38" width="5" height="5" />
                    <rect x="10" y="54" width="5" height="5" />
                    <rect x="22" y="58" width="5" height="5" />
                    <rect x="34" y="52" width="5" height="5" />
                    <rect x="62" y="54" width="5" height="5" />
                    <rect x="74" y="58" width="5" height="5" />
                    <rect x="86" y="52" width="5" height="5" />
                    <rect x="36" y="72" width="5" height="5" />
                    <rect x="46" y="78" width="5" height="5" />
                    <rect x="56" y="72" width="5" height="5" />
                    <rect x="40" y="86" width="5" height="5" />
                    <rect x="52" y="88" width="5" height="5" />
                    <rect x="64" y="82" width="5" height="5" />
                    <rect x="78" y="86" width="5" height="5" />
                  </svg>
                </div>

                <div className="space-y-1">
                  <p className="text-2xs font-bold text-text-primary">
                    امسح الكود بكاميرا هاتفك المحمول
                  </p>
                  <p className="text-3xs text-text-muted">
                    لتصفح المنيو والطلب والدفع المباشر من طاولتك
                  </p>
                </div>
              </div>

              {/* Target Link Preview */}
              <div className="p-3 rounded-xl bg-surface-secondary/70 border border-border text-right space-y-1">
                <span className="text-2xs text-text-muted font-bold block">
                  رابط المنيو الرقمي المجهز لهذه الطاولة:
                </span>
                <span className="text-2xs font-mono text-primary break-all block" dir="ltr">
                  {selectedQrTable.qrCodeUrl}
                </span>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-center gap-2 pt-1">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleCopyQrUrl(selectedQrTable.qrCodeUrl)}
                  className="text-xs gap-1.5"
                >
                  {isCopiedQrUrl ? <Check className="w-3.5 h-3.5 text-success" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{isCopiedQrUrl ? "تم النسخ" : "نسخ الرابط"}</span>
                </Button>

                <Button
                  size="sm"
                  onClick={() => window.print()}
                  className="text-xs bg-primary hover:bg-primary-hover text-white gap-1.5 font-bold shadow-sm"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>طباعة بطاقة الطاولة</span>
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 6. ADD / EDIT TABLE MODAL */}
      {isModalOpen && editingTable && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-lg bg-surface border border-border rounded-3xl shadow-xl overflow-hidden my-6">
            <div className="flex items-center justify-between p-5 border-b border-border bg-surface-secondary/40">
              <div className="flex items-center gap-2">
                <UtensilsCrossed className="w-4 h-4 text-primary" />
                <h3 className="text-base font-black text-text-primary">
                  {editingTable.id ? "تعديل بيانات الطاولة" : "إضافة طاولة جديدة للصالة"}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-text-muted hover:text-text-primary rounded-xl"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveModal} className="p-5 sm:p-6 space-y-4 text-xs">
              {modalError && (
                <div className="p-3 rounded-xl bg-danger/10 border border-danger/30 text-danger text-xs">
                  {modalError}
                </div>
              )}

              {/* Number and Name */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor={tableNumId} className="font-bold text-text-primary block">
                    رقم الطاولة (رمز المعرّف) *
                  </label>
                  <input
                    id={tableNumId}
                    type="text"
                    required
                    placeholder="T-01"
                    dir="ltr"
                    value={editingTable.tableNumber || ""}
                    onChange={(e) =>
                      setEditingTable((p) =>
                        p ? { ...p, tableNumber: e.target.value.toUpperCase().trim() } : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-mono font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor={tableNameId} className="font-bold text-text-secondary block">
                    الاسم المخصص / الوصف
                  </label>
                  <input
                    id={tableNameId}
                    type="text"
                    placeholder="مثال: طاولة النخيل 1"
                    value={editingTable.name || ""}
                    onChange={(e) =>
                      setEditingTable((p) => (p ? { ...p, name: e.target.value } : null))
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                  />
                </div>
              </div>

              {/* Section & Capacity */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-bold text-text-primary block">قسم الصالة *</label>
                  <select
                    value={editingTable.section || "الصالة الرئيسية"}
                    onChange={(e) =>
                      setEditingTable((p) => (p ? { ...p, section: e.target.value } : null))
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-medium"
                  >
                    {SECTIONS_PRESETS.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor={capacityId} className="font-bold text-text-primary block">
                    سعة المقاعد (عدد الأفراد) *
                  </label>
                  <input
                    id={capacityId}
                    type="number"
                    min="1"
                    max="50"
                    required
                    value={editingTable.capacity || 4}
                    onChange={(e) =>
                      setEditingTable((p) =>
                        p ? { ...p, capacity: Number(e.target.value) } : null
                      )
                    }
                    className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-mono font-bold"
                  />
                </div>
              </div>

              {/* Status */}
              <div className="space-y-1">
                <label className="font-bold text-text-secondary block">حالة الإشغال الابتدائية</label>
                <select
                  value={editingTable.status || "available"}
                  onChange={(e) =>
                    setEditingTable((p) =>
                      p ? { ...p, status: e.target.value as TableStatus } : null
                    )
                  }
                  className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden font-medium"
                >
                  <option value="available">متاحة</option>
                  <option value="occupied">مشغولة</option>
                  <option value="reserved">محجوزة</option>
                  <option value="cleaning">قيد التنظيف</option>
                </select>
              </div>

              {/* Table Notes */}
              <div className="space-y-1">
                <label htmlFor={notesId} className="font-bold text-text-secondary block">
                  ملاحظات وميزات الطاولة
                </label>
                <textarea
                  id={notesId}
                  rows={2}
                  placeholder="مثال: قرب الشرفة الخارجية، مجهزة بمقعد للأطفال، إطلالة هادئة..."
                  value={editingTable.notes || ""}
                  onChange={(e) =>
                    setEditingTable((p) => (p ? { ...p, notes: e.target.value } : null))
                  }
                  className="w-full p-2.5 rounded-xl bg-surface-secondary border border-border focus:border-primary text-text-primary outline-hidden"
                />
              </div>

              {/* Active Toggle */}
              <div className="p-3 rounded-2xl bg-surface-secondary/50 border border-border">
                <label className="flex items-center justify-between cursor-pointer">
                  <div>
                    <span className="font-bold text-text-primary block">تفعيل الطاولة في النظام</span>
                    <span className="text-2xs text-text-muted">
                      الطاولات المفعلة تظهر في شاشة الكاشير والويتر ويمكن للزبائن مسح رمزها.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={editingTable.isActive !== false}
                    onChange={(e) =>
                      setEditingTable((p) => (p ? { ...p, isActive: e.target.checked } : null))
                    }
                    className="w-4 h-4 accent-primary"
                  />
                </label>
              </div>

              {/* Modal Buttons */}
              <div className="pt-3 border-t border-border flex items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsModalOpen(false)}
                  className="text-xs"
                >
                  إلغاء
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-primary hover:bg-primary-hover text-white text-xs font-bold px-6 shadow-sm"
                >
                  {isSubmitting ? "جاري الحفظ..." : "حفظ الطاولة وتوليد QR"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 7. DELETE CONFIRMATION DIALOG */}
      {tableToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-6 space-y-4 shadow-xl">
            <div className="w-10 h-10 rounded-xl bg-danger/10 text-danger flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-text-primary">
                تأكيد حذف الطاولة: {tableToDelete.tableNumber}
              </h3>
              <p className="text-xs text-text-muted mt-1 leading-relaxed">
                هل أنت متأكد من رغبتك في إزالة هذه الطاولة من قسم {tableToDelete.section}؟ لن يتمكن العملاء من طلب المنيو عبر كود QR الخاص بها.
              </p>
            </div>
            <div className="pt-2 flex items-center justify-end gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setTableToDelete(null)}
                className="text-xs"
              >
                تراجع
              </Button>
              <Button
                size="sm"
                onClick={handleConfirmDelete}
                className="bg-danger hover:bg-danger/90 text-white text-xs font-bold"
              >
                تأكيد الحذف
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
