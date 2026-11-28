"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import {
  Users,
  Search,
  Phone,
  Calendar,
  ShoppingBag,
  TrendingUp,
  FileText,
  Clock,
  ArrowRight,
  ExternalLink,
  Save,
  X,
  Sparkles,
  ChevronRight,
  Award,
} from "lucide-react";
import type { Customer } from "@/types/customer";
import type { Order } from "@/types/order";
import {
  getCustomers,
  getCustomerDetails,
  updateCustomerNotes,
} from "@/lib/services/customer-service";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import { formatCurrency } from "@/lib/utils";

export function AdminCustomersView() {
  const { showToast } = useToast();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTier, setSelectedTier] = useState<"all" | "vip" | "regular" | "new">("all");
  const [sortBy, setSortBy] = useState<"spending" | "orders" | "recent">("recent");

  // Selected Customer Details Modal/Drawer
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [customerDetails, setCustomerDetails] = useState<{
    customer: Customer;
    orders: Order[];
  } | null>(null);
  const [isLoadingDetails, setIsLoadingDetails] = useState(false);
  const [customerNotesInput, setCustomerNotesInput] = useState("");
  const [isSavingNotes, setIsSavingNotes] = useState(false);

  // Load customers
  useEffect(() => {
    let isMounted = true;
    getCustomers().then((list) => {
      if (isMounted) {
        setCustomers(list);
        setIsLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  // Filtered and Sorted Customers
  const filteredCustomers = useMemo(() => {
    return customers
      .filter((c) => {
        // Tier filter
        if (selectedTier === "vip" && c.totalSpent < 1000) return false;
        if (selectedTier === "regular" && (c.totalSpent < 300 || c.totalSpent >= 1000)) return false;
        if (selectedTier === "new" && c.totalSpent >= 300) return false;

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase().trim();
          const nameMatch = c.name.toLowerCase().includes(q);
          const phoneMatch = c.phone?.toLowerCase().includes(q);
          const notesMatch = c.notes?.toLowerCase().includes(q);
          return nameMatch || phoneMatch || notesMatch;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "spending") return b.totalSpent - a.totalSpent;
        if (sortBy === "orders") return b.totalOrders - a.totalOrders;
        // Recent
        const dateA = a.lastOrderDate ? new Date(a.lastOrderDate).getTime() : 0;
        const dateB = b.lastOrderDate ? new Date(b.lastOrderDate).getTime() : 0;
        return dateB - dateA;
      });
  }, [customers, selectedTier, searchQuery, sortBy]);

  // Overall CRM Statistics
  const stats = useMemo(() => {
    const totalCustomers = customers.length;
    const vipCount = customers.filter((c) => c.totalSpent >= 1000).length;
    const totalOrders = customers.reduce((sum, c) => sum + c.totalOrders, 0);
    const totalRevenue = customers.reduce((sum, c) => sum + c.totalSpent, 0);
    const avgSpendPerCustomer = totalCustomers > 0 ? totalRevenue / totalCustomers : 0;

    return {
      totalCustomers,
      vipCount,
      totalOrders,
      totalRevenue,
      avgSpendPerCustomer,
    };
  }, [customers]);

  // Handle open customer details
  const handleOpenDetails = async (cust: Customer) => {
    setSelectedCustomerId(cust.id);
    setIsLoadingDetails(true);
    setCustomerNotesInput(cust.notes || "");

    const details = await getCustomerDetails(cust.id);
    setCustomerDetails(details);
    setIsLoadingDetails(false);
  };

  // Handle save customer notes
  const handleSaveNotes = async () => {
    if (!selectedCustomerId) return;
    setIsSavingNotes(true);
    const res = await updateCustomerNotes(selectedCustomerId, customerNotesInput);
    if (res.success) {
      setCustomers((prev) =>
        prev.map((c) =>
          c.id === selectedCustomerId ? { ...c, notes: customerNotesInput } : c
        )
      );
      if (customerDetails) {
        setCustomerDetails({
          ...customerDetails,
          customer: { ...customerDetails.customer, notes: customerNotesInput },
        });
      }
      showToast({
        title: "تم حفظ الملاحظات",
        description: "تم تحديث ملاحظات وتفضيلات العميل بنجاح.",
        type: "success",
      });
    }
    setIsSavingNotes(false);
  };

  return (
    <div className="space-y-6 pb-20 max-w-7xl mx-auto">
      {/* 1. Header Toolbar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-border">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">
            سجل وإدارة العملاء (Customers CRM)
          </h1>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            سجل شامل للزبائن الدائمين والضيوف، متابعة حجم الإنفاق، تفضيلات الأطباق، وتاريخ جميع الطلبات السابقة.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs px-3 py-1 font-bold text-text-secondary">
            {customers.length} عميل مسجل وضيف
          </Badge>
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Customers */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">إجمالي العملاء والضيوف</span>
              <span className="text-2xl sm:text-3xl font-black text-text-primary mt-1 block">
                {stats.totalCustomers}
              </span>
              <span className="text-2xs text-text-muted mt-0.5 block">
                طلبوا محلياً أو سفري
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-amber-500/10 text-primary flex items-center justify-center shrink-0">
              <Users className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>

        {/* VIP Customers */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">كبار العملاء (VIP)</span>
              <span className="text-2xl sm:text-3xl font-black text-text-primary mt-1 block">
                {stats.vipCount}
              </span>
              <span className="text-2xs text-success font-semibold mt-0.5 flex items-center gap-1">
                <Award className="w-3 h-3" />
                <span>إنفاق أكثر من 1,000 ج.م</span>
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Total Customer Revenue */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">مجموع مشتريات العملاء</span>
              <span className="text-xl sm:text-2xl font-black text-text-primary mt-1 block font-mono">
                {formatCurrency(stats.totalRevenue)}
              </span>
              <span className="text-2xs text-text-muted mt-0.5 block font-mono">
                عبر {stats.totalOrders} طلب مكتمل
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-blue-500/10 text-blue-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>

        {/* Average Spend Per Customer */}
        <Card className="bg-surface border-border shadow-xs">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <span className="text-2xs text-text-muted font-bold block">متوسط إنفاق العميل</span>
              <span className="text-xl sm:text-2xl font-black text-text-primary mt-1 block font-mono">
                {formatCurrency(stats.avgSpendPerCustomer)}
              </span>
              <span className="text-2xs text-text-muted mt-0.5 block">
                القيمة الدورية للعميل الواحد
              </span>
            </div>
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-2xl bg-purple-500/10 text-purple-600 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 3. Filter & Search Toolbar */}
      <Card className="bg-surface border-border shadow-xs">
        <CardContent className="p-3 sm:p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
            {/* Live Search */}
            <div className="relative lg:col-span-2">
              <Search className="w-3.5 h-3.5 absolute right-3 top-3 text-text-muted" />
              <input
                type="text"
                placeholder="ابحث بالاسم، رقم الهاتف، أو الملاحظات..."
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

            {/* Spending Tier Filter */}
            <div className="flex items-center gap-1.5">
              <span className="text-text-muted shrink-0">الشريحة:</span>
              <select
                value={selectedTier}
                onChange={(e) => setSelectedTier(e.target.value as "all" | "vip" | "regular" | "new")}
                className="w-full p-2 rounded-xl bg-surface-secondary border border-border text-text-primary outline-hidden focus:border-primary font-medium"
              >
                <option value="all">كافة الشرائح</option>
                <option value="vip">كبار العملاء VIP (&gt; 1,000 ج.م)</option>
                <option value="regular">عملاء دائمون (300 - 1,000 ج.م)</option>
                <option value="new">عملاء جدد (&lt; 300 ج.م)</option>
              </select>
            </div>

            {/* Sort Order */}
            <div className="flex items-center gap-1.5">
              <span className="text-text-muted shrink-0">الترتيب:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as "spending" | "orders" | "recent")}
                className="w-full p-2 rounded-xl bg-surface-secondary border border-border text-text-primary outline-hidden focus:border-primary font-medium"
              >
                <option value="recent">الأحدث نشاطاً</option>
                <option value="spending">الأعلى إنفاقاً</option>
                <option value="orders">الأكثر طلباً</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 4. Customers List Table (Desktop) / Cards (Mobile) */}
      {isLoading ? (
        <div className="text-center py-16 text-text-muted">
          <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-xs">جاري تحميل سجل العملاء ومطابقة الطلبات...</p>
        </div>
      ) : filteredCustomers.length === 0 ? (
        <Card className="bg-surface border-border text-center py-12 px-4">
          <div className="w-12 h-12 rounded-2xl bg-surface-secondary text-text-muted flex items-center justify-center mx-auto mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-text-primary">لا يوجد عملاء يطابقون البحث</h3>
          <p className="text-xs text-text-muted mt-1 max-w-sm mx-auto">
            لم يتم العثور على أي عميل يطابق معايير الفلترة المحددة حالياً.
          </p>
          <Button
            size="sm"
            onClick={() => {
              setSearchQuery("");
              setSelectedTier("all");
            }}
            variant="outline"
            className="mt-4 text-xs"
          >
            إعادة ضبط الفلاتر
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {/* Desktop Table View */}
          <div className="hidden lg:block overflow-hidden rounded-2xl border border-border bg-surface shadow-xs">
            <table className="w-full text-right text-xs">
              <thead className="bg-surface-secondary/70 border-b border-border text-text-secondary font-bold">
                <tr>
                  <th className="p-3.5">العميل</th>
                  <th className="p-3.5">رقم الهاتف</th>
                  <th className="p-3.5">عدد الطلبات</th>
                  <th className="p-3.5">إجمالي المشتريات</th>
                  <th className="p-3.5">آخر طلب</th>
                  <th className="p-3.5">ملاحظات وتفضيلات</th>
                  <th className="p-3.5 text-left">التفاصيل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredCustomers.map((cust) => {
                  const isVip = cust.totalSpent >= 1000;

                  return (
                    <tr
                      key={cust.id}
                      onClick={() => handleOpenDetails(cust)}
                      className="hover:bg-surface-secondary/40 transition-colors cursor-pointer group"
                    >
                      {/* Name & Avatar */}
                      <td className="p-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs shrink-0">
                            {cust.name.slice(0, 1)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-text-primary block group-hover:text-primary transition-colors">
                                {cust.name}
                              </span>
                              {isVip && (
                                <Badge variant="success" className="text-3xs py-0 px-1.5">
                                  VIP
                                </Badge>
                              )}
                            </div>
                            {cust.favoriteItems && cust.favoriteItems.length > 0 && (
                              <span className="text-3xs text-text-muted block mt-0.5">
                                يفضل: {cust.favoriteItems[0]}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="p-3.5 font-mono text-text-secondary">
                        {cust.phone ? (
                          <div className="flex items-center gap-1" dir="ltr">
                            <Phone className="w-3 h-3 text-text-muted shrink-0" />
                            <span>{cust.phone}</span>
                          </div>
                        ) : (
                          <span className="text-text-muted text-3xs">غير متوفر (طلب طاولة مباشر)</span>
                        )}
                      </td>

                      {/* Orders Count */}
                      <td className="p-3.5 font-bold text-text-primary">
                        <span className="px-2 py-0.5 rounded-md bg-surface-secondary border border-border/80">
                          {cust.totalOrders} طلبات
                        </span>
                      </td>

                      {/* Total Spent */}
                      <td className="p-3.5 font-bold font-mono text-primary text-sm">
                        {formatCurrency(cust.totalSpent)}
                      </td>

                      {/* Last Order Date */}
                      <td className="p-3.5 text-2xs text-text-secondary">
                        {cust.lastOrderDate ? (
                          <div className="flex items-center gap-1">
                            <Clock className="w-3 h-3 text-text-muted" />
                            <span>{cust.lastOrderDate.split("T")[0]}</span>
                          </div>
                        ) : (
                          <span className="text-text-muted">—</span>
                        )}
                      </td>

                      {/* Notes Preview */}
                      <td className="p-3.5 max-w-xs text-text-secondary">
                        {cust.notes ? (
                          <span className="line-clamp-1 text-2xs">
                            {cust.notes}
                          </span>
                        ) : (
                          <span className="text-text-muted text-3xs italic">لا توجد ملاحظات</span>
                        )}
                      </td>

                      {/* Action Arrow */}
                      <td className="p-3.5 text-left">
                        <span className="inline-flex items-center gap-1 text-2xs text-primary font-bold group-hover:underline">
                          <span>سجل الطلبات</span>
                          <ArrowRight className="w-3 h-3 rotate-180" />
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards View */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:hidden gap-3">
            {filteredCustomers.map((cust) => (
              <Card
                key={cust.id}
                onClick={() => handleOpenDetails(cust)}
                className="p-4 space-y-3 bg-surface border-border cursor-pointer hover:border-primary/50 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center text-xs shrink-0">
                      {cust.name.slice(0, 1)}
                    </div>
                    <div>
                      <h4 className="font-bold text-xs text-text-primary">{cust.name}</h4>
                      {cust.phone && (
                        <span className="font-mono text-2xs text-text-muted block" dir="ltr">
                          {cust.phone}
                        </span>
                      )}
                    </div>
                  </div>

                  {cust.totalSpent >= 1000 && (
                    <Badge variant="success" className="text-3xs">VIP</Badge>
                  )}
                </div>

                <div className="pt-2 border-t border-border flex items-center justify-between text-2xs">
                  <div>
                    <span className="text-text-muted block">عدد الطلبات:</span>
                    <span className="font-bold text-text-primary">{cust.totalOrders} طلب</span>
                  </div>
                  <div className="text-left">
                    <span className="text-text-muted block">إجمالي الإنفاق:</span>
                    <span className="font-bold font-mono text-primary">{formatCurrency(cust.totalSpent)}</span>
                  </div>
                </div>

                {cust.notes && (
                  <p className="p-2 rounded-lg bg-surface-secondary text-2xs text-text-secondary line-clamp-2">
                    {cust.notes}
                  </p>
                )}

                <div className="pt-2 border-t border-border/60 flex items-center justify-between text-2xs text-primary font-bold">
                  <span>عرض تفاصيل العميل والطلبات</span>
                  <ChevronRight className="w-4 h-4 rotate-180" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* 5. CUSTOMER DETAILS DRAWER / MODAL */}
      {selectedCustomerId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
          <div className="relative w-full max-w-3xl bg-surface border border-border rounded-3xl shadow-xl overflow-hidden my-6">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-5 border-b border-border bg-surface-secondary/40">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary font-bold text-sm flex items-center justify-center">
                  {customerDetails?.customer.name.slice(0, 1) || "ع"}
                </div>
                <div>
                  <h3 className="text-base font-black text-text-primary flex items-center gap-2">
                    <span>{customerDetails?.customer.name || "تفاصيل العميل"}</span>
                    {customerDetails && customerDetails.customer.totalSpent >= 1000 && (
                      <Badge variant="success" className="text-3xs">عميل VIP</Badge>
                    )}
                  </h3>
                  <span className="text-2xs text-text-muted block font-mono" dir="ltr">
                    {customerDetails?.customer.phone || "طلب طاولة بدون رقم هاتف"}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setSelectedCustomerId(null);
                  setCustomerDetails(null);
                }}
                className="p-1.5 rounded-xl text-text-muted hover:text-text-primary hover:bg-surface-secondary cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            {isLoadingDetails || !customerDetails ? (
              <div className="text-center py-16 text-text-muted">
                <div className="animate-spin w-8 h-8 border-2 border-primary border-t-transparent rounded-full mx-auto mb-3" />
                <p className="text-xs">جاري جلب سجل طلبات العميل...</p>
              </div>
            ) : (
              <div className="p-5 sm:p-6 space-y-5 text-xs max-h-[75vh] overflow-y-auto">
                {/* Financial Summary Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 p-3 rounded-2xl bg-surface-secondary/70 border border-border/80">
                  <div>
                    <span className="text-2xs text-text-muted block">إجمالي الإنفاق:</span>
                    <span className="font-black text-primary text-sm font-mono mt-0.5 block">
                      {formatCurrency(customerDetails.customer.totalSpent)}
                    </span>
                  </div>
                  <div>
                    <span className="text-2xs text-text-muted block">عدد الطلبات:</span>
                    <span className="font-bold text-text-primary text-sm mt-0.5 block">
                      {customerDetails.customer.totalOrders} طلب
                    </span>
                  </div>
                  <div>
                    <span className="text-2xs text-text-muted block">متوسط الطلب:</span>
                    <span className="font-bold text-text-primary text-sm font-mono mt-0.5 block">
                      {formatCurrency(
                        customerDetails.customer.totalOrders > 0
                          ? customerDetails.customer.totalSpent / customerDetails.customer.totalOrders
                          : 0
                      )}
                    </span>
                  </div>
                  <div>
                    <span className="text-2xs text-text-muted block">تاريخ آخر زيارة:</span>
                    <span className="font-medium text-text-secondary text-2xs mt-1 block">
                      {customerDetails.customer.lastOrderDate?.split("T")[0] || "—"}
                    </span>
                  </div>
                </div>

                {/* Favorite Dishes */}
                {customerDetails.customer.favoriteItems && customerDetails.customer.favoriteItems.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="font-bold text-text-primary flex items-center gap-1.5 text-2xs">
                      <Sparkles className="w-3.5 h-3.5 text-primary" />
                      <span>الأطباق الأكثر طلباً من قبل هذا العميل:</span>
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {customerDetails.customer.favoriteItems.map((item, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-surface-secondary border border-border text-2xs font-semibold text-text-secondary"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Customer Notes Box */}
                <div className="space-y-2 p-3.5 rounded-2xl bg-surface-secondary/40 border border-border">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-text-primary flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-primary" />
                      <span>ملاحظات وتفضيلات العميل (خاصة بالإدارة):</span>
                    </span>
                    <Button
                      size="sm"
                      onClick={handleSaveNotes}
                      disabled={isSavingNotes}
                      className="h-7 text-2xs px-3 bg-primary hover:bg-primary-hover text-white font-bold gap-1"
                    >
                      <Save className="w-3 h-3" />
                      <span>{isSavingNotes ? "جاري الحفظ..." : "حفظ الملاحظة"}</span>
                    </Button>
                  </div>
                  <textarea
                    rows={2}
                    value={customerNotesInput}
                    onChange={(e) => setCustomerNotesInput(e.target.value)}
                    placeholder="أدخل ملاحظات خاصة بالعميل (مثل: يفضل طاولة قرب النافذة، يفضل اللحم مشوي جيداً، لديه حساسية من المكسرات...)"
                    className="w-full p-2.5 rounded-xl bg-surface border border-border focus:border-primary text-text-primary outline-hidden text-xs leading-relaxed"
                  />
                </div>

                {/* Order History Timeline */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-text-primary text-sm flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-primary" />
                      <span>سجل وتاريخ طلبات العميل ({customerDetails.orders.length})</span>
                    </span>
                  </div>

                  {customerDetails.orders.length === 0 ? (
                    <div className="text-center py-8 text-text-muted bg-surface-secondary/30 rounded-xl">
                      لا توجد طلبات مسجلة باسم هذا العميل حالياً.
                    </div>
                  ) : (
                    <div className="border border-border rounded-xl overflow-x-auto bg-surface">
                      <table className="w-full text-right text-xs min-w-[500px]">
                        <thead className="bg-surface-secondary/70 border-b border-border text-text-secondary font-bold">
                          <tr>
                            <th className="p-3">رقم الطلب</th>
                            <th className="p-3">التاريخ والوقت</th>
                            <th className="p-3">نوع الطلب</th>
                            <th className="p-3">الإجمالي</th>
                            <th className="p-3">حالة الطلب</th>
                            <th className="p-3 text-left">عرض</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/60">
                          {customerDetails.orders.map((ord) => (
                            <tr key={ord.id} className="hover:bg-surface-secondary/30 transition-colors">
                              <td className="p-3 font-mono font-bold text-primary">
                                {ord.orderNumber}
                              </td>
                              <td className="p-3 text-2xs text-text-secondary">
                                {ord.createdAt.split("T")[0]}
                              </td>
                              <td className="p-3">
                                <Badge variant="outline" className="text-3xs">
                                  {ord.type === "dine_in"
                                    ? `محلي (طاولة ${ord.tableNumber || "—"})`
                                    : "استلام سفري"}
                                </Badge>
                              </td>
                              <td className="p-3 font-bold font-mono text-text-primary">
                                {formatCurrency(ord.total)}
                              </td>
                              <td className="p-3">
                                <Badge
                                  variant={
                                    ord.status === "delivered"
                                      ? "success"
                                      : ord.status === "cancelled"
                                      ? "outline"
                                      : "default"
                                  }
                                  className="text-3xs"
                                >
                                  {ord.status === "delivered"
                                    ? "مكتمل ومستلم"
                                    : ord.status === "cancelled"
                                    ? "ملغي"
                                    : "قيد التحضير"}
                                </Badge>
                              </td>
                              <td className="p-3 text-left">
                                <Link
                                  href={`/admin/orders/${ord.id}`}
                                  className="inline-flex items-center gap-1 text-2xs text-primary font-bold hover:underline"
                                  target="_blank"
                                >
                                  <span>تفاصيل</span>
                                  <ExternalLink className="w-3 h-3" />
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
