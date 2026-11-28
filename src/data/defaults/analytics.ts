import type { Order } from "@/types";

export type AnalyticsPeriod =
  | "today"
  | "yesterday"
  | "last7days"
  | "last30days"
  | "custom";

export interface KPIData {
  totalSales: number;
  salesGrowth: number; // percentage
  totalOrders: number;
  ordersGrowth: number;
  averageOrderValue: number;
  aovGrowth: number;
  newOrders: number;
  completedOrders: number;
  completedPercentage: number;
  cancelledOrders: number;
  cancelledPercentage: number;
}

export interface SalesTimelinePoint {
  timeLabel: string;
  sales: number;
  orders: number;
}

export interface CategoryRevenueItem {
  name: string;
  value: number;
  color: string;
}

export interface BestSellerItem {
  id: string;
  name: string;
  category: string;
  salesCount: number;
  revenue: number;
  imageUrl?: string;
}

export interface PeakHourItem {
  hourLabel: string;
  ordersCount: number;
  occupancyRate: number; // percentage
}

export interface PeriodAnalytics {
  kpi: KPIData;
  timeline: SalesTimelinePoint[];
  categories: CategoryRevenueItem[];
  bestSellers: BestSellerItem[];
  peakHours: PeakHourItem[];
}

export function getPeriodAnalytics(orders: Order[], period: AnalyticsPeriod): PeriodAnalytics {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);
  const days = period === "last30days" ? 29 : period === "last7days" ? 6 : period === "yesterday" ? 1 : 0;
  start.setDate(start.getDate() - days);
  if (period === "yesterday") end.setDate(end.getDate() - 1);

  const periodOrders = orders.filter((order) => {
    const date = Date.parse(order.createdAt);
    return date >= start.getTime() && date < end.getTime();
  });
  const completed = periodOrders.filter((order) => order.status === "delivered");
  const cancelled = periodOrders.filter((order) => order.status === "cancelled");
  const totalSales = completed.reduce((total, order) => total + order.total, 0);
  const count = periodOrders.length;
  return {
    kpi: {
      totalSales,
      salesGrowth: 0,
      totalOrders: count,
      ordersGrowth: 0,
      averageOrderValue: completed.length ? totalSales / completed.length : 0,
      aovGrowth: 0,
      newOrders: periodOrders.filter((order) => order.status === "pending").length,
      completedOrders: completed.length,
      completedPercentage: count ? completed.length / count * 100 : 0,
      cancelledOrders: cancelled.length,
      cancelledPercentage: count ? cancelled.length / count * 100 : 0,
    },
    timeline: [],
    categories: [],
    bestSellers: [],
    peakHours: [],
  };
}
