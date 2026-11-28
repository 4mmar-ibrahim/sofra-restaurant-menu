"use client";

import React, { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  DollarSign,
  ShoppingBag,
  TrendingUp,
  Clock,
  CheckCircle2,
  XCircle,
  Plus,
  ArrowUpRight,
  ChevronRight,
  Filter,
  Download,
  UtensilsCrossed,
  Tag,
  Armchair,
  Activity,
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  getPeriodAnalytics,
  type AnalyticsPeriod,
  type PeriodAnalytics,
} from "@/data/defaults/analytics";
import { initialOrders } from "@/data/defaults/orders";
import { initialActivityLogs } from "@/data/defaults/activity-logs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/components/ui/toast";
import { formatCurrency, formatDate } from "@/lib/utils";
import { getOrderStatusBadge, getOrders } from "@/lib/services/order-service";
import type { Order } from "@/types";

const PERIOD_TABS: { id: AnalyticsPeriod; label: string }[] = [
  { id: "today", label: "اليوم" },
  { id: "yesterday", label: "أمس" },
  { id: "last7days", label: "آخر 7 أيام" },
  { id: "last30days", label: "آخر 30 يوماً" },
];

export function AdminDashboardView() {
  const { showToast } = useToast();
  const [selectedPeriod, setSelectedPeriod] = useState<AnalyticsPeriod>("last7days");
  const [isExporting, setIsExporting] = useState(false);
  const [orders, setOrders] = useState<Order[]>(initialOrders);

  // React 19 recommended hydration guard using useSyncExternalStore
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false
  );

  // Sync dashboard with latest orders
  React.useEffect(() => {
    let isMounted = true;
    const fetchLatest = () => {
      getOrders().then((res) => {
        if (isMounted) setOrders(res);
      });
    };
    fetchLatest();

    const interval = setInterval(fetchLatest, 3000);
    const handleStorage = (e: StorageEvent) => {
      if (e.key?.includes("order")) fetchLatest();
    };
    window.addEventListener("storage", handleStorage);

    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener("storage", handleStorage);
    };
  }, []);

  const data: PeriodAnalytics = getPeriodAnalytics(orders, selectedPeriod);

  const handleExportReport = () => {
    setIsExporting(true);
    const url = URL.createObjectURL(new Blob([JSON.stringify(data.kpi, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `sales-${selectedPeriod}.json`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setIsExporting(false);
    showToast({ title: "تم تجهيز تقرير المبيعات", type: "success" });
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Header & Interactive Filter Bar */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 pb-4 border-b border-border/80">
        <div>
          <nav
            aria-label="مسار التنقل"
            className="flex items-center gap-1.5 text-xs text-text-muted mb-1.5"
          >
            <span className="font-medium">لوحة الإدارة</span>
            <ChevronRight className="w-3.5 h-3.5 rotate-180 text-text-muted/60" />
            <span className="text-text-primary font-bold">نظرة عامة والتحليلات</span>
          </nav>
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-2xl sm:text-3xl font-black text-text-primary tracking-tight">
              لوحة مؤشرات الأداء والتحليلات
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-3xs font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 shadow-2xs">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>مباشر • Live</span>
            </span>
          </div>
          <p className="text-xs sm:text-sm text-text-secondary mt-1">
            متابعة فورية لإجمالي المبيعات، معدل نمو الطلبات، وتوزيع الإيرادات بالسوق المصري (ج.م)
          </p>
        </div>

        {/* Action Controls & Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Period Filter Selector */}
          <div className="p-1 rounded-2xl bg-surface-secondary/70 border border-border/80 flex items-center shadow-xs max-w-full overflow-x-auto scrollbar-none backdrop-blur-xs">
            <Filter className="w-3.5 h-3.5 text-text-muted mr-2 ml-1 shrink-0" />
            <div className="flex items-center gap-1">
              {PERIOD_TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSelectedPeriod(tab.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    selectedPeriod === tab.id
                      ? "bg-primary text-white shadow-xs"
                      : "text-text-secondary hover:text-text-primary hover:bg-surface/80"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {/* Export Button */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              isLoading={isExporting}
              onClick={handleExportReport}
              className="rounded-xl font-bold gap-1.5 px-3.5 whitespace-nowrap shadow-xs shrink-0 border-border/80 hover:bg-surface-secondary"
            >
              <Download className="w-3.5 h-3.5" />
              <span>تصدير التقرير</span>
            </Button>

            {/* New Product Quick Link */}
            <Button asChild size="sm" className="rounded-xl font-bold gap-1.5 px-4 shadow-subtle whitespace-nowrap bg-primary hover:bg-primary-hover text-white shrink-0">
              <Link href="/admin/products/new">
                <Plus className="w-3.5 h-3.5" />
                <span>إضافة صنف</span>
              </Link>
            </Button>
          </div>
        </div>
      </div>

      {/* 6 Key Performance Indicator (KPI) Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {/* 1. Total Sales */}
        <Card className="relative overflow-hidden bg-surface border border-border/80 hover:border-primary/40 shadow-xs hover:shadow-card-hover transition-all duration-200 group rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-text-secondary">إجمالي المبيعات</span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20 shadow-2xs group-hover:scale-105 transition-transform">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-xl sm:text-2xl font-black text-text-primary tabular-nums tracking-tight font-mono">
                {new Intl.NumberFormat("en-US").format(data.kpi.totalSales)}
              </span>
              <span className="text-xs font-bold text-text-muted">
                ج.م
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-3xs font-extrabold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <TrendingUp className="w-2.5 h-2.5" />
                <span>+{data.kpi.salesGrowth}%</span>
              </span>
              <span className="text-3xs text-text-muted truncate">عن الفترة السابقة</span>
            </div>
          </div>
        </Card>

        {/* 2. Total Orders */}
        <Card className="relative overflow-hidden bg-surface border border-border/80 hover:border-blue-500/40 shadow-xs hover:shadow-card-hover transition-all duration-200 group rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-text-secondary">إجمالي الطلبات</span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0 border border-blue-500/20 shadow-2xs group-hover:scale-105 transition-transform">
              <ShoppingBag className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-xl sm:text-2xl font-black text-text-primary tabular-nums tracking-tight font-mono">
                {new Intl.NumberFormat("en-US").format(data.kpi.totalOrders)}
              </span>
              <span className="text-xs font-bold text-text-muted">
                طلب
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-3xs font-extrabold bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
                <TrendingUp className="w-2.5 h-2.5" />
                <span>+{data.kpi.ordersGrowth}%</span>
              </span>
              <span className="text-3xs text-text-muted truncate">نمو الحجم</span>
            </div>
          </div>
        </Card>

        {/* 3. Average Order Value (AOV) */}
        <Card className="relative overflow-hidden bg-surface border border-border/80 hover:border-purple-500/40 shadow-xs hover:shadow-card-hover transition-all duration-200 group rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-text-secondary">متوسط قيمة الطلب</span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0 border border-purple-500/20 shadow-2xs group-hover:scale-105 transition-transform">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-xl sm:text-2xl font-black text-text-primary tabular-nums tracking-tight font-mono">
                {data.kpi.averageOrderValue.toFixed(2)}
              </span>
              <span className="text-xs font-bold text-text-muted">
                ج.م
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-2.5 flex-wrap">
              <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-3xs font-extrabold bg-purple-500/10 text-purple-600 dark:text-purple-400 border border-purple-500/20">
                <TrendingUp className="w-2.5 h-2.5" />
                <span>+{data.kpi.aovGrowth}%</span>
              </span>
              <span className="text-3xs text-text-muted truncate">معدل الإنفاق</span>
            </div>
          </div>
        </Card>

        {/* 4. Active New Orders */}
        <Card className="relative overflow-hidden bg-surface border border-border/80 hover:border-amber-500/40 shadow-xs hover:shadow-card-hover transition-all duration-200 group rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
              </span>
              <span className="text-xs font-bold text-text-secondary truncate">طلبات نشطة</span>
            </div>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/20 shadow-2xs group-hover:scale-105 transition-transform">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-xl sm:text-2xl font-black text-amber-600 dark:text-amber-400 tabular-nums tracking-tight font-mono">
                {data.kpi.newOrders}
              </span>
              <span className="text-xs font-bold text-text-muted">
                طلبات
              </span>
            </div>
            <div className="mt-2.5">
              <span className="inline-flex items-center gap-1 text-3xs font-extrabold text-amber-700 dark:text-amber-300 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                طابور المطبخ الفوري
              </span>
            </div>
          </div>
        </Card>

        {/* 5. Completed Orders */}
        <Card className="relative overflow-hidden bg-surface border border-border/80 hover:border-emerald-500/40 shadow-xs hover:shadow-card-hover transition-all duration-200 group rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-text-secondary">الطلبات المكتملة</span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 border border-emerald-500/20 shadow-2xs group-hover:scale-105 transition-transform">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-xl sm:text-2xl font-black text-emerald-600 dark:text-emerald-400 tabular-nums tracking-tight font-mono">
                {new Intl.NumberFormat("en-US").format(data.kpi.completedOrders)}
              </span>
              <span className="text-xs font-bold text-text-muted">
                طلب
              </span>
            </div>
            <div className="mt-2.5">
              <span className="inline-flex items-center gap-1 text-3xs font-semibold text-text-muted">
                نسبة الإنجاز: <strong className="text-emerald-600 dark:text-emerald-400 font-mono font-bold">{data.kpi.completedPercentage}%</strong>
              </span>
            </div>
          </div>
        </Card>

        {/* 6. Cancelled Orders */}
        <Card className="relative overflow-hidden bg-surface border border-border/80 hover:border-rose-500/40 shadow-xs hover:shadow-card-hover transition-all duration-200 group rounded-2xl p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-text-secondary">الطلبات الملغية</span>
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-rose-500/10 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0 border border-rose-500/20 shadow-2xs group-hover:scale-105 transition-transform">
              <XCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-1.5 flex-wrap">
              <span className="text-xl sm:text-2xl font-black text-rose-600 dark:text-rose-400 tabular-nums tracking-tight font-mono">
                {data.kpi.cancelledOrders}
              </span>
              <span className="text-xs font-bold text-text-muted">
                طلب
              </span>
            </div>
            <div className="mt-2.5">
              <span className="inline-flex items-center gap-1 text-3xs font-semibold text-text-muted">
                نسبة الإلغاء: <strong className="text-rose-600 dark:text-rose-400 font-mono font-bold">{data.kpi.cancelledPercentage}%</strong>
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Primary Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Chart 1: Sales & Orders Overview (8 cols) */}
        <Card className="lg:col-span-8 border-border/80 bg-surface shadow-xs rounded-2xl overflow-hidden">
          <CardHeader className="p-5 sm:p-6 border-b border-border/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-black text-text-primary">
                مسار المبيعات وحجم الطلبات
              </CardTitle>
              <p className="text-xs text-text-muted mt-0.5">
                توزيع الإيرادات اليومية وتكرار الطلبات خلال الفترة المحددة
              </p>
            </div>
            <div className="flex items-center gap-3 text-2xs font-bold text-text-secondary">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-2xs" />
                <span>المبيعات (ج.م)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-stone-400 dark:bg-stone-500 shadow-2xs" />
                <span>الطلبات</span>
              </span>
            </div>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            <div className="h-72 w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={data.timeline}
                    margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#d97706" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#d97706" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border/40" />
                    <XAxis
                      dataKey="timeLabel"
                      stroke="#888888"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      yAxisId="sales"
                      stroke="#888888"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(val) => `${Number(val).toLocaleString()}`}
                    />
                    <YAxis
                      yAxisId="orders"
                      orientation="left"
                      stroke="#888888"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                      hide={true}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const sVal = payload.find((p) => p.dataKey === "sales")?.value;
                          const oVal = payload.find((p) => p.dataKey === "orders")?.value;
                          return (
                            <div className="bg-stone-900/95 dark:bg-stone-900/95 backdrop-blur-md border border-stone-700/80 rounded-xl p-3 shadow-xl text-white min-w-[170px] text-right">
                              <div className="text-2xs font-extrabold text-stone-400 mb-1.5 pb-1 border-b border-stone-800">
                                {label}
                              </div>
                              <div className="flex items-center justify-between gap-3 text-xs mb-1">
                                <span className="text-stone-300 flex items-center gap-1.5">
                                  <span className="w-2 h-2 rounded-full bg-amber-500" />
                                  المبيعات:
                                </span>
                                <span className="font-mono font-bold text-amber-400">
                                  {new Intl.NumberFormat("en-US").format(Number(sVal || 0))} ج.م
                                </span>
                              </div>
                              {oVal !== undefined && (
                                <div className="flex items-center justify-between gap-3 text-xs">
                                  <span className="text-stone-300 flex items-center gap-1.5">
                                    <span className="w-2 h-2 rounded-full bg-stone-400" />
                                    الطلبات:
                                  </span>
                                  <span className="font-mono font-bold text-stone-200">
                                    {oVal} طلب
                                  </span>
                                </div>
                              )}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Area
                      yAxisId="sales"
                      type="monotone"
                      dataKey="sales"
                      stroke="#d97706"
                      strokeWidth={3}
                      fillOpacity={1}
                      fill="url(#colorSales)"
                    />
                    <Bar yAxisId="orders" dataKey="orders" fill="#a8a29e40" radius={[4, 4, 0, 0]} maxBarSize={20} />
                  </AreaChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-text-muted">
                  جاري تحميل الرسم البياني...
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Chart 2: Revenue by Category (4 cols) */}
        <Card className="lg:col-span-4 border-border/80 bg-surface shadow-xs rounded-2xl overflow-hidden flex flex-col justify-between">
          <CardHeader className="p-5 sm:p-6 border-b border-border/70">
            <CardTitle className="text-base font-black text-text-primary">
              توزيع المبيعات حسب التصنيف
            </CardTitle>
            <p className="text-xs text-text-muted mt-0.5">
              نسبة مساهمة كل قسم في الإيراد الكلي
            </p>
          </CardHeader>
          <CardContent className="p-5 sm:p-6 space-y-4">
            <div className="h-56 w-full relative flex items-center justify-center">
              {mounted ? (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={data.categories}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={84}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        {data.categories.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                        ))}
                      </Pie>
                      <Tooltip
                        content={({ active, payload }) => {
                          if (active && payload && payload.length) {
                            const item = payload[0];
                            return (
                              <div className="bg-stone-900/95 backdrop-blur-md border border-stone-700/80 rounded-xl p-2.5 shadow-xl text-white text-right">
                                <div className="text-xs font-bold mb-1 flex items-center gap-1.5">
                                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.payload?.color }} />
                                  <span>{item.name}</span>
                                </div>
                                <div className="font-mono text-xs font-black text-amber-400">
                                  {new Intl.NumberFormat("en-US").format(Number(item.value || 0))} ج.م
                                </div>
                              </div>
                            );
                          }
                          return null;
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Donut Center Overlay */}
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-3xs font-extrabold text-text-muted uppercase tracking-wider">الإجمالي</span>
                    <span className="text-base sm:text-lg font-black text-text-primary font-mono tracking-tight">
                      {new Intl.NumberFormat("en-US").format(data.kpi.totalSales)}
                    </span>
                    <span className="text-3xs font-extrabold text-primary">ج.م</span>
                  </div>
                </>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-text-muted">
                  جاري تحميل الرسم البياني...
                </div>
              )}
            </div>

            {/* Custom Category Legend */}
            <div className="space-y-2.5 pt-2 border-t border-border/60">
              {data.categories.map((cat, idx) => {
                const percent = Math.round((cat.value / (data.kpi.totalSales || 1)) * 100);
                return (
                  <div key={idx} className="flex items-center justify-between text-xs group">
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-md shrink-0 shadow-2xs"
                        style={{ backgroundColor: cat.color }}
                      />
                      <span className="font-bold text-text-primary group-hover:text-primary transition-colors">
                        {cat.name}
                      </span>
                      <span className="text-3xs font-mono font-bold text-text-muted bg-surface-secondary px-1.5 py-0.5 rounded-md">
                        {percent}%
                      </span>
                    </div>
                    <span className="font-mono font-extrabold text-text-secondary">
                      {formatCurrency(cat.value)}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Secondary Charts & Insights: Peak Hours & Best Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Peak Ordering Hours (6 cols) */}
        <Card className="lg:col-span-6 border-border/80 bg-surface shadow-xs rounded-2xl overflow-hidden">
          <CardHeader className="p-5 sm:p-6 border-b border-border/70 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-black text-text-primary">
                أوقات ذروة الطلب وإشغال الصالة
              </CardTitle>
              <p className="text-xs text-text-muted mt-0.5">
                توزيع فترات الذروة خلال ساعات عمل المطعم
              </p>
            </div>
            <Badge variant="outline" className="text-3xs font-extrabold bg-amber-500/10 text-amber-700 dark:text-amber-400 border-amber-500/20 px-2.5 py-1 rounded-full">
              ذروة المساء: 8 - 11 م
            </Badge>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            <div className="h-64 w-full">
              {mounted ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={data.peakHours}
                    margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" className="text-border/40" />
                    <XAxis
                      dataKey="hourLabel"
                      stroke="#888888"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={11}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip
                      content={({ active, payload, label }) => {
                        if (active && payload && payload.length) {
                          const oCount = payload[0]?.value;
                          const occRate = (payload[0]?.payload as { occupancyRate?: number } | undefined)?.occupancyRate;
                          return (
                            <div className="bg-stone-900/95 dark:bg-stone-900/95 backdrop-blur-md border border-stone-700/80 rounded-xl p-2.5 shadow-xl text-white text-right">
                              <div className="text-2xs font-extrabold text-stone-400 mb-1 pb-1 border-b border-stone-800">
                                {label}
                              </div>
                              <div className="text-xs font-bold text-amber-400 flex items-center justify-between gap-3">
                                <span>حجم الطلبات:</span>
                                <span className="font-mono">{oCount} طلب</span>
                              </div>
                              {occRate !== undefined && (
                                <div className="text-2xs text-stone-300 flex items-center justify-between gap-3 mt-1">
                                  <span>نسبة إشغال الصالة:</span>
                                  <span className="font-mono text-emerald-400 font-bold">{occRate}%</span>
                                </div>
                              )}
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                    <Bar dataKey="ordersCount" fill="#d97706" radius={[6, 6, 0, 0]} maxBarSize={32} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="w-full h-full flex items-center justify-center text-xs text-text-muted">
                  جاري تحميل الرسم البياني...
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Best Selling Products (6 cols) */}
        <Card className="lg:col-span-6 border-border/80 bg-surface shadow-xs rounded-2xl overflow-hidden">
          <CardHeader className="p-5 sm:p-6 border-b border-border/70 flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-black text-text-primary">
                الأصناف الأكثر مبيعاً وإيراداً
              </CardTitle>
              <p className="text-xs text-text-muted mt-0.5">
                الأطباق المفضلة لرواد المطعم مرتبة حسب الإيراد المحقق
              </p>
            </div>
            <Link
              href="/admin/products"
              className="text-xs font-bold text-primary hover:underline"
            >
              عرض الكل
            </Link>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            <div className="space-y-3.5">
              {data.bestSellers.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 pb-3 border-b border-border/60 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-6 text-center text-xs font-black text-text-muted font-mono">
                      #{idx + 1}
                    </span>
                    <div className="relative w-11 h-11 rounded-xl overflow-hidden bg-surface-secondary border border-border shrink-0">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          sizes="44px"
                          className="object-cover"
                        />
                      ) : (
                        <UtensilsCrossed className="w-5 h-5 text-text-muted m-auto" />
                      )}
                    </div>
                    <div className="truncate">
                      <span className="font-bold text-xs sm:text-sm text-text-primary block truncate">
                        {item.name}
                      </span>
                      <span className="text-2xs text-text-muted">
                        {item.category} • تم بيع {item.salesCount} وجبة
                      </span>
                    </div>
                  </div>

                  <span className="font-mono font-bold text-xs sm:text-sm text-primary shrink-0">
                    {formatCurrency(item.revenue)}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tables and Feeds: Recent Orders & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Recent Orders Table (8 cols) */}
        <Card className="lg:col-span-8 border-border/80 bg-surface shadow-xs overflow-hidden">
          <CardHeader className="p-5 sm:p-6 border-b border-border flex flex-wrap items-center justify-between gap-3">
            <div>
              <CardTitle className="text-base font-black text-text-primary">
                أحدث الطلبات المباشرة
              </CardTitle>
              <p className="text-xs text-text-muted mt-0.5">
                الطلبات المستلمة عبر رمز QR أو الاستلام من الفرع
              </p>
            </div>
            <Button asChild variant="outline" size="sm" className="min-h-11 rounded-xl text-xs font-bold">
              <Link href="/admin/orders">
                <span>إدارة كافة الطلبات</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <ul className="divide-y divide-border xl:hidden" aria-label="أحدث الطلبات">
              {orders.slice(0, 5).map((order) => {
                const status = getOrderStatusBadge(order.status);
                return (
                  <li key={order.id}>
                    <Link href={`/admin/orders/${order.id}`} className="grid min-h-14 grid-cols-[minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1 px-4 py-3 hover:bg-surface-secondary/60">
                      <span dir="ltr" className="break-all text-right font-mono text-xs font-bold text-primary">{order.orderNumber}</span>
                      <Badge variant={status.variant} className="max-w-full">{status.label}</Badge>
                      <span className="break-words text-xs text-text-secondary">{order.customerName || "عميل سفرة"}</span>
                      <span className="justify-self-end text-xs font-black text-text-primary">{formatCurrency(order.total)}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="hidden overflow-x-auto xl:block">
              <table className="w-full text-xs text-right min-w-[640px]">
                <thead className="bg-surface-secondary/70 text-text-muted border-b border-border uppercase text-2xs font-bold">
                  <tr>
                    <th className="py-3 px-4">رقم الطلب</th>
                    <th className="py-3 px-4">العميل</th>
                    <th className="py-3 px-4">نوع الخدمة</th>
                    <th className="py-3 px-4">الأصناف</th>
                    <th className="py-3 px-4 font-mono">الإجمالي</th>
                    <th className="py-3 px-4">الحالة</th>
                    <th className="py-3 px-4 text-left">الإجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {orders.slice(0, 5).map((ord) => {
                    const statusBadge = getOrderStatusBadge(ord.status);
                    return (
                      <tr key={ord.id} className="hover:bg-surface-secondary/40 transition-colors">
                        <td className="py-3.5 px-4 font-mono font-bold text-primary">
                          {ord.orderNumber}
                        </td>
                        <td className="py-3.5 px-4 font-bold text-text-primary">
                          {ord.customerName || "عميل سفرة"}
                        </td>
                        <td className="py-3.5 px-4 text-text-secondary">
                          {ord.type === "takeaway" ? (
                            "سفري (Takeaway)"
                          ) : (
                            <>
                              طاولة {ord.tableNumber || "01"}
                            </>
                          )}
                        </td>
                        <td className="py-3.5 px-4 text-text-muted">
                          {ord.items.length} أصناف
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="flex items-baseline gap-1 font-mono font-bold text-text-primary whitespace-nowrap">
                            <span className="text-sm font-black tracking-tight">
                              {new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(ord.total)}
                            </span>
                            <span className="text-3xs text-text-muted font-sans font-bold">ج.م</span>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <Badge variant={statusBadge.variant} className="text-2xs">
                            {statusBadge.label}
                          </Badge>
                        </td>
                        <td className="py-3.5 px-4 text-left">
                          <Link
                            href={`/admin/orders/${ord.id}`}
                            className="text-xs font-bold text-primary hover:underline"
                          >
                            عرض التفاصيل
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Recent Audit Activities (4 cols) */}
        <Card className="lg:col-span-4 border-border/80 bg-surface shadow-xs">
          <CardHeader className="p-5 sm:p-6 border-b border-border flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base font-black text-text-primary flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                <span>سجل النشاط الإداري</span>
              </CardTitle>
              <p className="text-xs text-text-muted mt-0.5">
                الإجراءات والعمليات الأخيرة للموظفين
              </p>
            </div>
            <Link
              href="/admin/activity"
              className="text-xs font-bold text-primary hover:underline"
            >
              السجل
            </Link>
          </CardHeader>
          <CardContent className="p-5 sm:p-6">
            <div className="space-y-4">
              {initialActivityLogs.slice(0, 4).map((act) => (
                <div key={act.id} className="space-y-1 pb-3 border-b border-border/50 last:border-b-0 last:pb-0">
                  <div className="flex items-center justify-between text-2xs">
                    <span className="font-bold text-text-primary">{act.userName}</span>
                    <span className="text-text-muted font-mono">{formatDate(act.createdAt)}</span>
                  </div>
                  <p className="text-xs text-text-secondary leading-relaxed">
                    {act.details}
                  </p>
                  <span className="text-2xs text-text-muted font-mono block">
                    IP: {act.ipAddress}
                  </span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions Shortcuts Toolbar */}
      <Card className="border-border/80 bg-surface-secondary/40">
        <CardContent className="p-5 sm:p-6">
          <h3 className="text-xs font-black text-text-muted uppercase tracking-wider mb-3">
            إجراءات واختصارات سريعة
          </h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <Link
              href="/admin/products/new"
              className="p-3.5 rounded-xl bg-surface border border-border hover:border-primary/50 text-right transition-colors flex items-center gap-2.5 group"
            >
              <Plus className="w-4 h-4 text-primary shrink-0" />
              <span className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors">
                إضافة صنف جديد
              </span>
            </Link>

            <Link
              href="/admin/orders"
              className="p-3.5 rounded-xl bg-surface border border-border hover:border-primary/50 text-right transition-colors flex items-center gap-2.5 group"
            >
              <ShoppingBag className="w-4 h-4 text-primary shrink-0" />
              <span className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors">
                شاشة المطبخ والطلبات
              </span>
            </Link>

            <Link
              href="/admin/promotions"
              className="p-3.5 rounded-xl bg-surface border border-border hover:border-primary/50 text-right transition-colors flex items-center gap-2.5 group"
            >
              <Tag className="w-4 h-4 text-primary shrink-0" />
              <span className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors">
                إنشاء كوبون خصم
              </span>
            </Link>

            <Link
              href="/admin/tables"
              className="p-3.5 rounded-xl bg-surface border border-border hover:border-primary/50 text-right transition-colors flex items-center gap-2.5 group"
            >
              <Armchair className="w-4 h-4 text-primary shrink-0" />
              <span className="text-xs font-bold text-text-primary group-hover:text-primary transition-colors">
                إدارة الطاولات ورموز QR
              </span>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
