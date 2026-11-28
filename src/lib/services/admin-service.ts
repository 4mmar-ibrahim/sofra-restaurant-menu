import {
  initialOrders,
  initialProducts,
  initialCustomers,
  initialTables,
  initialSettings,
} from "@/data/defaults";

export async function getDashboardStats() {
  const totalRevenue = initialOrders.reduce((sum, order) => sum + order.total, 0);
  const activeOrdersCount = initialOrders.filter(
    (o) => o.status === "pending" || o.status === "preparing"
  ).length;
  const occupiedTablesCount = initialTables.filter((t) => t.status === "occupied").length;

  return {
    totalRevenue,
    ordersCount: initialOrders.length,
    activeOrdersCount,
    productsCount: initialProducts.length,
    customersCount: initialCustomers.length,
    tablesCount: initialTables.length,
    occupiedTablesCount,
  };
}

import { getCustomers as getDynamicCustomers } from "@/lib/services/customer-service";
import { getTables as getDynamicTables } from "@/lib/services/table-service";
import { getUsers as getDynamicUsers } from "@/lib/services/user-management-service";
import { getActivityLogs as getDynamicActivityLogs } from "@/lib/services/activity-log-service";
import { getBackups as getDynamicBackups } from "@/lib/services/backup-service";

export async function getTables() {
  return getDynamicTables();
}

export async function getCustomers() {
  return getDynamicCustomers();
}

export async function getAdminUsers() {
  return getDynamicUsers();
}

export async function getActivityLogs() {
  return getDynamicActivityLogs();
}

export async function getBackups() {
  return getDynamicBackups();
}

export async function getSettings() {
  return initialSettings;
}

import { getPromotions as getStoredPromotions } from "@/lib/services/discount-engine";

export async function getPromotions() {
  return getStoredPromotions();
}
