"use client";

import React, { useState, useEffect, useMemo, useTransition } from "react";
import Link from "next/link";
import {
  Search,
  X,
  Filter,
  Eye,
  Printer,
  CheckCircle2,
  ChefHat,
  BellRing,
  XCircle,
  RefreshCw,
  Phone,
  Armchair,
  ShoppingBag,
  Truck,
  RotateCcw,
} from "lucide-react";
import type { Order, OrderStatus, OrderType } from "@/types";
import { initialOrders } from "@/data/defaults/orders";
import {
  getOrders,
  updateOrderStatus,
  canTransitionOrderStatus,
  getOrderStatusBadge,
} from "@/lib/services/order-service";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Modal } from "@/components/ui/modal";
import { ConfirmationDialog } from "@/components/ui/confirmation-dialog";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate } from "@/lib/utils";

type FilterStatusTab = "all" | OrderStatus;

const STATUS_TABS: { id: FilterStatusTab; label: string }[] = [
  { id: "all", label: "كافة الطلبات" },
  { id: "pending", label: "جديدة" },
  { id: "confirmed", label: "مقبولة" },
  { id: "preparing", label: "قيد التحضير" },
  { id: "ready", label: "جاهزة للتسليم" },
  { id: "delivered", label: "مكتملة" },
  { id: "cancelled", label: "ملغية" },
];

export function AdminOrdersView() {
  const { showToast } = useToast();
  const [, startTransition] = useTransition();

  // Raw orders initialized with initialOrders fallback
  const [orders, setOrders] = useState<Order[]>(() => initialOrders);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // Active filters
  const [statusTab, setStatusTab] = useState<FilterStatusTab>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");

  // Pagination
  const [currentPage, setCurrentPage] = useState<number>(1);
  const pageSize = 8;

  // Selected Order for Modal Details
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isDetailsOpen, setIsDetailsOpen] = useState<boolean>(false);

  // Order Cancellation / Rejection State
  const [orderToCancel, setOrderToCancel] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState<string>("");
  const [isCancelling, setIsCancelling] = useState<boolean>(false);

  // Manual refresh handler
  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const data = await getOrders();
      setOrders(data);
    } catch {
      showToast({
        title: "خطأ في تحميل الطلبات",
        description: "تعذر جلب قائمة الطلبات، يرجى المحاولة مرة أخرى.",
        type: "error",
      });
    } finally {
      setIsRefreshing(false);
    }
  };

  // Sync orders asynchronously on client mount & listen for newly placed orders
  useEffect(() => {
    let isMounted = true;
    const fetchOrders = () => {
      getOrders().then((data) => {
        if (isMounted) {
          setOrders(data);
          setIsLoading(false);
        }
      });
    };

    fetchOrders();

    // Auto-poll and listen to storage events so orders placed by customers appear in real-time
    const interval = setInterval(fetchOrders, 3000);
    const handleStorage = (e: StorageEvent) => {
      if (e.key?.includes("order")) {
        fetchOrders();
      }
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  // Status Counts for Tabs Badges
  const statusCounts = useMemo(() => {
    const counts: Record<FilterStatusTab, number> = {
      all: orders.length,
      pending: 0,
      confirmed: 0,
      preparing: 0,
      ready: 0,
      delivered: 0,
      cancelled: 0,
    };

    orders.forEach((ord) => {
      if (counts[ord.status] !== undefined) {
        counts[ord.status] += 1;
      }
    });

    return counts;
  }, [orders]);

  // Filtered Orders Calculation
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      // 1. Status Tab filter
      if (statusTab !== "all" && order.status !== statusTab) {
        return false;
      }

      // 2. Search Query (order number, customer name, customer phone)
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesNumber = order.orderNumber.toLowerCase().includes(q);
        const matchesCustomer = (order.customerName || "").toLowerCase().includes(q);
        const matchesPhone = (order.customerPhone || "").toLowerCase().includes(q);
        if (!matchesNumber && !matchesCustomer && !matchesPhone) {
          return false;
        }
      }

      // 3. Order Type filter
      if (typeFilter !== "all" && order.type !== typeFilter) {
        return false;
      }

      // 4. Date Filter
      if (dateFilter !== "all") {
        const orderDate = new Date(order.createdAt);
        const now = new Date();
        const diffMs = now.getTime() - orderDate.getTime();
        const diffDays = diffMs / (1000 * 60 * 60 * 24);

        if (dateFilter === "today" && diffDays > 1) return false;
        if (dateFilter === "yesterday" && (diffDays <= 1 || diffDays > 2)) return false;
        if (dateFilter === "week" && diffDays > 7) return false;
      }

      return true;
    });
  }, [orders, statusTab, searchQuery, typeFilter, dateFilter]);

  // Paginated Orders
  const totalPages = Math.ceil(filteredOrders.length / pageSize) || 1;
  const paginatedOrders = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredOrders.slice(start, start + pageSize);
  }, [filteredOrders, currentPage, pageSize]);

  // Reset page when filters change
  const handleFilterChange = (
    setter: React.Dispatch<React.SetStateAction<string>>,
    val: string
  ) => {
    setter(val);
    setCurrentPage(1);
  };

  const handleStatusTabChange = (tab: FilterStatusTab) => {
    setStatusTab(tab);
    setCurrentPage(1);
  };

  const handleClearFilters = () => {
    setSearchQuery("");
    setStatusTab("all");
    setTypeFilter("all");
    setDateFilter("all");
    setCurrentPage(1);
  };

  // Status Transition Handler
  const handleStatusChange = async (order: Order, nextStatus: OrderStatus) => {
    const validation = canTransitionOrderStatus(order.status, nextStatus);
    if (!validation.allowed) {
      showToast({
        title: "إجراء غير متاح",
        description: validation.reason,
        type: "error",
      });
      return;
    }

    try {
      const updated = await updateOrderStatus(order.id, nextStatus);
      startTransition(() => {
        setOrders((prev) => prev.map((o) => (o.id === order.id ? updated : o)));
        if (selectedOrder && selectedOrder.id === order.id) {
          setSelectedOrder(updated);
        }
      });

      const nextBadge = getOrderStatusBadge(nextStatus);
      showToast({
        title: `تم تحديث الطلب (${order.orderNumber})`,
        description: `أصبحت حالة الطلب الآن: "${nextBadge.label}".`,
        type: "success",
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "حدث خطأ أثناء حفظ الحالة الجديدة.";
      showToast({
        title: "فشل تحديث الحالة",
        description: errMsg,
        type: "error",
      });
    }
  };

  // Confirm Cancellation
  const handleConfirmCancellation = async () => {
    if (!orderToCancel) return;

    setIsCancelling(true);
    try {
      const updated = await updateOrderStatus(
        orderToCancel.id,
        "cancelled",
        cancelReason.trim() || "تم الإلغاء بواسطة مدير النظام"
      );

      startTransition(() => {
        setOrders((prev) => prev.map((o) => (o.id === orderToCancel.id ? updated : o)));
        if (selectedOrder && selectedOrder.id === orderToCancel.id) {
          setSelectedOrder(updated);
        }
      });

      showToast({
        title: `تم إلغاء الطلب (${orderToCancel.orderNumber})`,
        description: "تم تحديث حالة الطلب إلى ملغي بنجاح وتوثيق سبب الإلغاء.",
        type: "info",
      });

      setOrderToCancel(null);
      setCancelReason("");
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "تعذر إلغاء الطلب، يرجى المحاولة لاحقاً.";
      showToast({
        title: "فشل الإلغاء",
        description: errMsg,
        type: "error",
      });
    } finally {
      setIsCancelling(false);
    }
  };

  // Print Receipt Direct Trigger
  const handlePrintReceipt = (orderNumber: string) => {
    window.open(`/receipt/${orderNumber}`, "_blank", "noopener,noreferrer");
  };

  // Helper for Order Status Badge
  const getOrderStatusBadgeComponent = (status: OrderStatus) => {
    switch (status) {
      case "pending":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/10 text-amber-700 dark:text-amber-400 border border-amber-500/25 whitespace-nowrap shadow-2xs">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            <span>جديد (قيد المراجعة)</span>
          </span>
        );
      case "confirmed":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/25 whitespace-nowrap shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
            <span>تم القبول بالمطبخ</span>
          </span>
        );
      case "preparing":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/30 whitespace-nowrap shadow-2xs">
            <ChefHat className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>جاري التحضير</span>
          </span>
        );
      case "ready":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/25 whitespace-nowrap shadow-2xs">
            <BellRing className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0" />
            <span>جاهز للتسليم</span>
          </span>
        );
      case "delivered":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 whitespace-nowrap shadow-2xs">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>مكتمل</span>
          </span>
        );
      case "cancelled":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/10 text-rose-700 dark:text-rose-400 border border-rose-500/25 whitespace-nowrap shadow-2xs">
            <XCircle className="w-3.5 h-3.5 text-rose-500 shrink-0" />
            <span>ملغي</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-surface-secondary text-text-muted border border-border whitespace-nowrap">
            {status}
          </span>
        );
    }
  };

  // Helper for Order Type Label & Icon
  const getOrderTypeDetails = (type: OrderType, table?: string) => {
    switch (type) {
      case "dine_in":
        return {
          icon: <Armchair className="w-3.5 h-3.5 text-blue-500" />,
          label: table ? `صالة (طاولة ${table})` : "صالة ومحلي",
        };
      case "takeaway":
        return {
          icon: <ShoppingBag className="w-3.5 h-3.5 text-amber-500" />,
          label: "تيك أواي / دليفري",
        };
      case "delivery":
        return {
          icon: <Truck className="w-3.5 h-3.5 text-emerald-500" />,
          label: "دليفري",
        };
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">
            إدارة كافة طلبات المطعم
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            متابعة دورة حياة الطلبات اللحظية، وتحديث محطات المطبخ، والطباعة والإلغاء
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleRefresh}
            isLoading={isRefreshing}
            className="rounded-xl font-bold gap-1.5"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>تحديث الطلبات</span>
          </Button>

          <Link
            href="/admin/tables"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-surface border border-border hover:bg-surface-secondary text-xs font-bold text-text-primary transition-colors shadow-2xs"
          >
            <Armchair className="w-3.5 h-3.5 text-primary" />
            <span>إشغال الطاولات</span>
          </Link>
        </div>
      </div>

      {/* Status Filter Tabs with Live Count Badges */}
      <div className="flex flex-wrap items-center gap-2 border-b border-border/80 pb-3">
        {STATUS_TABS.map((tab) => {
          const isActive = statusTab === tab.id;
          const count = statusCounts[tab.id];

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleStatusTabChange(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                isActive
                  ? "bg-primary text-white shadow-subtle"
                  : "bg-surface border border-border text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-2xs font-mono font-bold ${
                  isActive
                    ? "bg-white/20 text-white"
                    : "bg-surface-secondary text-text-muted"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Advanced Filters & Search Bar */}
      <Card className="border-border/80 bg-surface shadow-xs">
        <CardContent className="p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            {/* Search Input */}
            <div className="md:col-span-6 relative">
              <Search className="w-4 h-4 text-text-muted absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleFilterChange(setSearchQuery, e.target.value)}
                placeholder="ابحث برقم الطلب (ORD-...)، اسم العميل، أو رقم الهاتف..."
                className="w-full pl-9 pr-10 py-2.5 text-xs rounded-xl bg-surface-secondary/60 border border-border focus:border-primary focus:bg-surface text-text-primary outline-hidden transition-all placeholder:text-text-muted"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => handleFilterChange(setSearchQuery, "")}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted hover:text-text-primary p-0.5"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Order Type Select */}
            <div className="md:col-span-3">
              <select
                value={typeFilter}
                onChange={(e) => handleFilterChange(setTypeFilter, e.target.value)}
                className="w-full py-2.5 px-3 text-xs rounded-xl bg-surface-secondary/60 border border-border focus:border-primary text-text-primary outline-hidden cursor-pointer"
              >
                <option value="all">كافة أنواع الطلبات</option>
                <option value="dine_in">صالة / طاولات</option>
                <option value="takeaway">تيك أواي / دليفري</option>
                <option value="delivery">دليفري</option>
              </select>
            </div>

            {/* Date Range Select */}
            <div className="md:col-span-2">
              <select
                value={dateFilter}
                onChange={(e) => handleFilterChange(setDateFilter, e.target.value)}
                className="w-full py-2.5 px-3 text-xs rounded-xl bg-surface-secondary/60 border border-border focus:border-primary text-text-primary outline-hidden cursor-pointer"
              >
                <option value="all">كافة الفترات</option>
                <option value="today">طلبات اليوم</option>
                <option value="yesterday">طلبات الأمس</option>
                <option value="week">آخر 7 أيام</option>
              </select>
            </div>

            {/* Clear Filters Button */}
            <div className="md:col-span-1 flex items-center">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClearFilters}
                className="w-full rounded-xl text-xs font-bold text-text-muted hover:text-danger hover:bg-danger-subtle/30"
                title="إعادة ضبط الفلاتر"
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>

          {/* Active Filter Badges indicator */}
          {(searchQuery || typeFilter !== "all" || dateFilter !== "all" || statusTab !== "all") && (
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-border/50 text-2xs text-text-secondary">
              <span className="font-bold flex items-center gap-1">
                <Filter className="w-3 h-3 text-primary" />
                <span>الفلاتر النشطة:</span>
              </span>
              {statusTab !== "all" && (
                <span className="px-2 py-0.5 rounded-md bg-primary/10 text-primary font-bold">
                  الحالة: {STATUS_TABS.find((t) => t.id === statusTab)?.label}
                </span>
              )}
              {searchQuery && (
                <span className="px-2 py-0.5 rounded-md bg-surface-secondary text-text-primary font-bold">
                  البحث: &quot;{searchQuery}&quot;
                </span>
              )}
              {typeFilter !== "all" && (
                <span className="px-2 py-0.5 rounded-md bg-surface-secondary text-text-primary font-bold">
                  النوع: {typeFilter === "dine_in" ? "صالة" : typeFilter === "takeaway" ? "تيك أواي / دليفري" : "دليفري"}
                </span>
              )}
              {dateFilter !== "all" && (
                <span className="px-2 py-0.5 rounded-md bg-surface-secondary text-text-primary font-bold">
                  الفترة: {dateFilter}
                </span>
              )}
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-primary hover:underline font-bold mr-auto cursor-pointer"
              >
                مسح الكل
              </button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Orders List Content */}
      {isLoading ? (
        <Card className="p-12 text-center border-border">
          <div className="flex flex-col items-center justify-center space-y-3">
            <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
            <p className="text-xs font-bold text-text-muted">جاري تحميل سجل الطلبات...</p>
          </div>
        </Card>
      ) : paginatedOrders.length === 0 ? (
        <EmptyState
          icon={<ShoppingBag className="w-8 h-8 text-text-muted" />}
          title="لا توجد طلبات مطابقة"
          description={
            searchQuery || statusTab !== "all" || typeFilter !== "all"
              ? "لم نجد أي طلبات تطابق الفلاتر المحددة حالياً. حاول تعديل معايير البحث."
              : "لا توجد طلبات مسجلة في هذا القسم بعد."
          }
          action={
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleClearFilters}
              className="rounded-xl font-bold"
            >
              إلغاء تصفية البحث
            </Button>
          }
        />
      ) : (
        <div className="space-y-4">
          {/* Desktop Data Table (Visible on md and above) */}
          <Card className="hidden lg:block border-border/80 bg-surface shadow-xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-right min-w-[720px]">
                <thead className="bg-surface-secondary/70 text-text-muted border-b border-border uppercase text-2xs font-bold">
                  <tr>
                    <th className="py-3.5 px-4">رقم الطلب</th>
                    <th className="py-3.5 px-4">العميل</th>
                    <th className="py-3.5 px-4">نوع الطلب</th>
                    <th className="py-3.5 px-4">الأصناف</th>
                    <th className="py-3.5 px-4 font-mono whitespace-nowrap">الإجمالي</th>
                    <th className="py-3.5 px-4 whitespace-nowrap">حالة الطلب</th>
                    <th className="py-3.5 px-4">الوقت</th>
                    <th className="py-3.5 px-4 text-center">الإجراءات</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {paginatedOrders.map((order) => {
                    const statusBadge = getOrderStatusBadge(order.status);
                    const typeInfo = getOrderTypeDetails(order.type, order.tableNumber);

                    return (
                      <tr
                        key={order.id}
                        className="hover:bg-surface-secondary/40 transition-colors group"
                      >
                        {/* Order Number */}
                        <td className="py-3.5 px-4">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedOrder(order);
                              setIsDetailsOpen(true);
                            }}
                            className="font-mono font-bold text-primary hover:underline flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>{order.orderNumber}</span>
                          </button>
                        </td>

                        {/* Customer Info */}
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-text-primary block">
                            {order.customerName || "عميل سفرة"}
                          </span>
                          {order.customerPhone && (
                            <span className="text-2xs text-text-muted font-mono block mt-0.5">
                              {order.customerPhone}
                            </span>
                          )}
                        </td>

                        {/* Order Type & Table */}
                        <td className="py-3.5 px-4">
                          <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-surface-secondary text-text-secondary text-2xs font-bold">
                            {typeInfo.icon}
                            <span>{typeInfo.label}</span>
                          </div>
                        </td>

                        {/* Items count with summary preview */}
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-text-primary">
                            {order.items.length} أصناف
                          </span>
                          <span className="text-2xs text-text-muted block truncate max-w-[140px] mt-0.5">
                            {order.items.map((i) => i.item.name.ar).join("، ")}
                          </span>
                        </td>

                        {/* Total Price */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-baseline gap-1 font-mono font-bold text-text-primary whitespace-nowrap">
                            <span className="text-sm font-black tracking-tight">
                              {new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(order.total)}
                            </span>
                            <span className="text-3xs text-text-muted font-sans font-bold">ج.م</span>
                          </div>
                        </td>

                        {/* Order Status Badge */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {getOrderStatusBadgeComponent(order.status)}
                        </td>

                        {/* Created At */}
                        <td className="py-3.5 px-4 text-2xs text-text-muted font-mono whitespace-nowrap">
                          {formatDate(order.createdAt)}
                        </td>

                        {/* Quick Interactive Actions */}
                        <td className="py-3.5 px-4 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {/* Primary Workflow Stage Advancement */}
                            {order.status === "pending" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="primary"
                                onClick={() => handleStatusChange(order, "confirmed")}
                                className="h-7 text-2xs px-2.5 rounded-lg font-bold gap-1 shadow-2xs"
                                title="قبول الطلب والتحويل للمطبخ"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>قبول</span>
                              </Button>
                            )}

                            {order.status === "confirmed" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => handleStatusChange(order, "preparing")}
                                className="h-7 text-2xs px-2 rounded-lg font-bold gap-1 text-amber-600 border-amber-300 dark:border-amber-700 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                                title="بدء إعداد الوجبات بالمطبخ"
                              >
                                <ChefHat className="w-3 h-3" />
                                <span>بدء التحضير</span>
                              </Button>
                            )}

                            {order.status === "preparing" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => handleStatusChange(order, "ready")}
                                className="h-7 text-2xs px-2 rounded-lg font-bold gap-1 text-emerald-600 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950/40"
                                title="تحديد كجاهز للتقديم أو التسليم"
                              >
                                <BellRing className="w-3 h-3" />
                                <span>جاهز</span>
                              </Button>
                            )}

                            {order.status === "ready" && (
                              <Button
                                type="button"
                                size="sm"
                                variant="primary"
                                onClick={() => handleStatusChange(order, "delivered")}
                                className="h-7 text-2xs px-2 rounded-lg font-bold gap-1"
                                title="تسليم الوجبات للعميل وإتمام الطلب"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                <span>تسليم</span>
                              </Button>
                            )}

                            {/* View Full Details Button */}
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedOrder(order);
                                setIsDetailsOpen(true);
                              }}
                              className="p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
                              title="عرض تفاصيل الطلب الكاملة"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>

                            {/* Print Receipt Button */}
                            <button
                              type="button"
                              onClick={() => handlePrintReceipt(order.orderNumber)}
                              className="p-1.5 rounded-lg text-text-secondary hover:text-primary hover:bg-surface-secondary transition-colors cursor-pointer"
                              title="طباعة الفاتورة الرقمية"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>

                            {/* Reject / Cancel Order (Only if not delivered/cancelled) */}
                            {order.status !== "delivered" && order.status !== "cancelled" && (
                              <button
                                type="button"
                                onClick={() => {
                                  setOrderToCancel(order);
                                  setCancelReason("");
                                }}
                                className="p-1.5 rounded-lg text-text-muted hover:text-danger hover:bg-danger-subtle/40 transition-colors cursor-pointer"
                                title={order.status === "pending" ? "رفض الطلب" : "إلغاء الطلب"}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Mobile Card View (Visible on mobile/tablet screens) */}
          <div className="lg:hidden grid gap-3 sm:grid-cols-2">
            {paginatedOrders.map((order) => {
              const typeInfo = getOrderTypeDetails(order.type, order.tableNumber);

              return (
                <Card
                  key={order.id}
                  className="flex min-w-0 flex-col gap-3 border-border/80 bg-surface p-3.5 shadow-xs"
                >
                  {/* Card Header: Order Number, Time & Status */}
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsDetailsOpen(true);
                        }}
                        className="font-mono font-bold text-sm text-primary hover:underline text-right break-all"
                      >
                        {order.orderNumber}
                      </button>
                      <span className="text-2xs text-text-muted font-mono block">
                        {formatDate(order.createdAt)}
                      </span>
                    </div>
                    {getOrderStatusBadgeComponent(order.status)}
                  </div>

                  {/* Customer & Type */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-y border-border/50 py-2 text-xs">
                    <div>
                      <span className="font-bold text-text-primary block">
                        {order.customerName || "عميل سفرة"}
                      </span>
                      {order.customerPhone && (
                        <span className="text-2xs text-text-muted font-mono block mt-0.5">
                          {order.customerPhone}
                        </span>
                      )}
                    </div>
                    <div className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-surface-secondary text-text-secondary text-2xs font-bold">
                      {typeInfo.icon}
                      <span>{typeInfo.label}</span>
                    </div>
                  </div>

                  {/* Items summary and Price */}
                  <div className="flex items-start justify-between gap-3 text-xs">
                    <span className="min-w-0 break-words text-text-secondary line-clamp-2">
                      {order.items.length} أصناف ({order.items.map((i) => i.item.name.ar).join("، ")})
                    </span>
                    <span className="shrink-0 whitespace-nowrap font-mono text-sm font-black text-text-primary">
                      {formatCurrency(order.total)}
                    </span>
                  </div>

                  {/* Mobile Actions Toolbar */}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2">
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedOrder(order);
                          setIsDetailsOpen(true);
                        }}
                        className="min-h-11 text-xs px-2.5 rounded-lg font-bold gap-1"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>التفاصيل</span>
                      </Button>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => handlePrintReceipt(order.orderNumber)}
                        className="min-h-11 text-xs px-2 rounded-lg font-bold"
                        aria-label="طباعة الفاتورة"
                        title="طباعة"
                      >
                        <Printer className="w-3.5 h-3.5 text-primary" />
                      </Button>
                    </div>

                    <div className="flex items-center gap-1.5">
                      {/* Advance Stage button */}
                      {order.status === "pending" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          onClick={() => handleStatusChange(order, "confirmed")}
                          className="min-h-11 text-xs px-3 rounded-lg font-bold"
                        >
                          قبول الطلب
                        </Button>
                      )}
                      {order.status === "confirmed" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(order, "preparing")}
                          className="min-h-11 text-xs px-3 rounded-lg font-bold text-amber-600 border-amber-300"
                        >
                          بدء التحضير
                        </Button>
                      )}
                      {order.status === "preparing" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => handleStatusChange(order, "ready")}
                          className="min-h-11 text-xs px-3 rounded-lg font-bold text-emerald-600 border-emerald-300"
                        >
                          جاهز
                        </Button>
                      )}
                      {order.status === "ready" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="primary"
                          onClick={() => handleStatusChange(order, "delivered")}
                          className="min-h-11 text-xs px-3 rounded-lg font-bold"
                        >
                          تسليم
                        </Button>
                      )}

                      {/* Cancel on mobile */}
                      {order.status !== "delivered" && order.status !== "cancelled" && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setOrderToCancel(order);
                            setCancelReason("");
                          }}
                          className="min-h-11 text-xs px-2 text-danger hover:bg-danger-subtle/30"
                        >
                          إلغاء
                        </Button>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {/* Pagination Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-border">
            <div className="text-xs text-text-muted">
              عرض{" "}
              <span className="font-bold text-text-primary">
                {Math.min(filteredOrders.length, (currentPage - 1) * pageSize + 1)}
              </span>{" "}
              إلى{" "}
              <span className="font-bold text-text-primary">
                {Math.min(filteredOrders.length, currentPage * pageSize)}
              </span>{" "}
              من إجمالي{" "}
              <span className="font-bold text-text-primary font-mono">
                {filteredOrders.length}
              </span>{" "}
              طلب
            </div>

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        </div>
      )}

      {/* View Details Modal */}
      {selectedOrder && (
        <Modal
          isOpen={isDetailsOpen}
          onClose={() => setIsDetailsOpen(false)}
          title={`تفاصيل الطلب: ${selectedOrder.orderNumber}`}
          size="lg"
          footer={
            <div className="flex items-center justify-between w-full">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handlePrintReceipt(selectedOrder.orderNumber)}
                className="gap-1.5 font-bold"
              >
                <Printer className="w-3.5 h-3.5 text-primary" />
                <span>طباعة الفاتورة</span>
              </Button>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setIsDetailsOpen(false)}
                >
                  إغلاق
                </Button>
                <Link
                  href={`/admin/orders/${selectedOrder.id}`}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-primary text-white text-xs font-bold hover:bg-primary-hover shadow-2xs"
                >
                  <span>صفحة الطلب الكاملة</span>
                </Link>
              </div>
            </div>
          }
        >
          <div className="space-y-6 text-xs text-right">
            {/* Order Highlights Bar */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 rounded-2xl bg-surface-secondary/70 border border-border">
              <div>
                <span className="text-2xs text-text-muted block">حالة المطبخ:</span>
                <div className="mt-1">
                  {getOrderStatusBadgeComponent(selectedOrder.status)}
                </div>
              </div>
              <div>
                <span className="text-2xs text-text-muted block">نوع الاستلام:</span>
                <span className="font-bold text-text-primary block mt-1">
                  {selectedOrder.type === "dine_in"
                    ? `صالة (طاولة ${selectedOrder.tableNumber || "01"})`
                    : selectedOrder.type === "takeaway"
                    ? "تيك أواي / دليفري"
                    : "دليفري"}
                </span>
              </div>
              <div>
                <span className="text-2xs text-text-muted block">تاريخ ووقت الإنشاء:</span>
                <span className="font-mono text-text-secondary block mt-1">
                  {formatDate(selectedOrder.createdAt)}
                </span>
              </div>
            </div>

            {/* Customer Details */}
            <div className="p-3.5 rounded-xl border border-border space-y-1.5">
              <h4 className="font-bold text-text-primary text-xs flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-primary" />
                <span>بيانات العميل والتوصيل</span>
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-2xs text-text-secondary pt-1">
                <div>
                  <span className="text-text-muted">الاسم: </span>
                  <span className="font-bold text-text-primary">
                    {selectedOrder.customerName || "غير محدد"}
                  </span>
                </div>
                <div>
                  <span className="text-text-muted">الهاتف: </span>
                  <span className="font-mono font-bold text-text-primary" dir="ltr">
                    {selectedOrder.customerPhone || "غير مسجل"}
                  </span>
                </div>
                {selectedOrder.deliveryAddress && (
                  <div className="sm:col-span-2">
                    <span className="text-text-muted">عنوان التوصيل: </span>
                    <span className="font-bold text-text-primary">
                      {selectedOrder.deliveryAddress}
                    </span>
                  </div>
                )}
                {selectedOrder.notes && (
                  <div className="sm:col-span-2 p-2 rounded-lg bg-amber-500/10 text-amber-700 dark:text-amber-400 font-medium">
                    ملاحظات: <span className="whitespace-pre-line">{selectedOrder.notes}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Items Breakdown */}
            <div className="space-y-2">
              <h4 className="font-bold text-text-primary text-xs">الأصناف المطلوبة</h4>
              <div className="divide-y divide-border/60 border border-border rounded-xl overflow-hidden">
                {selectedOrder.items.map((cartItem, idx) => (
                  <div key={idx} className="p-3 flex items-start justify-between bg-surface">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 rounded-md bg-surface-secondary text-text-primary font-mono font-bold text-2xs flex items-center justify-center">
                          {cartItem.quantity}×
                        </span>
                        <span className="font-bold text-text-primary">
                          {cartItem.item.name.ar}
                        </span>
                      </div>
                      {cartItem.selectedVariant && (
                        <div className="text-2xs text-text-muted mr-7">
                          الحجم: {cartItem.selectedVariant.name}
                        </div>
                      )}
                      {cartItem.selectedModifiers.length > 0 && (
                        <div className="text-2xs text-text-muted mr-7">
                          الإضافات:{" "}
                          {cartItem.selectedModifiers.map((m) => m.optionName).join("، ")}
                        </div>
                      )}
                      {cartItem.specialInstructions && (
                        <div className="text-2xs text-amber-600 mr-7 font-medium">
                          ملاحظة: {cartItem.specialInstructions}
                        </div>
                      )}
                    </div>
                    <span className="font-mono font-bold text-text-primary">
                      {formatCurrency(cartItem.itemTotal)}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Financial Summary */}
            <div className="p-3.5 rounded-xl bg-surface-secondary/50 border border-border space-y-1.5">
              <div className="flex justify-between text-2xs text-text-secondary">
                <span>المجموع الفرعي:</span>
                <span className="font-mono">{formatCurrency(selectedOrder.subtotal)}</span>
              </div>
              <div className="flex justify-between text-2xs text-text-secondary">
                <span>ضريبة القيمة المضافة (15%):</span>
                <span className="font-mono">{formatCurrency(selectedOrder.tax)}</span>
              </div>
              <div className="flex justify-between text-xs font-black text-text-primary pt-2 border-t border-border">
                <span>المبلغ الإجمالي:</span>
                <span className="font-mono text-primary text-sm">
                  {formatCurrency(selectedOrder.total)}
                </span>
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* Reject / Cancel Confirmation Dialog */}
      <ConfirmationDialog
        isOpen={!!orderToCancel}
        onClose={() => setOrderToCancel(null)}
        onConfirm={handleConfirmCancellation}
        title={
          orderToCancel?.status === "pending"
            ? `رفض الطلب ${orderToCancel?.orderNumber}`
            : `إلغاء الطلب ${orderToCancel?.orderNumber}`
        }
        description={`هل أنت متأكد من رغبتك في إلغاء هذا الطلب؟ سيتم إشعار المطبخ وإيقاف معالجة الوجبات فوراً.`}
        confirmLabel={orderToCancel?.status === "pending" ? "تأكيد الرفض" : "تأكيد الإلغاء"}
        cancelLabel="تراجع"
        variant="danger"
        isLoading={isCancelling}
      />
    </div>
  );
}
