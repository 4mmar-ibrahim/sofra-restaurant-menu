import { readSharedList, removeCatalogItem, saveSharedTable } from "@/lib/supabase/catalog";
import type { DiningTable, TableStatus } from "@/types/table";
import { initialTables } from "@/data/defaults/tables";
import { getOrders } from "@/lib/services/order-service";

const TABLES_STORAGE_KEY = "sofra_restaurant_tables_v2";

let inMemoryTables: DiningTable[] = [...initialTables];

/**
 * Persists tables list to localStorage and memory.
 */
function persistTables(list: DiningTable[]) {
  inMemoryTables = list;
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(TABLES_STORAGE_KEY, JSON.stringify(list));
    } catch {
      // Ignore storage errors
    }
  }
}

/**
 * Retrieves all dining tables synchronized with live orders occupancy.
 */
async function getSavedTables(): Promise<DiningTable[]> {
  let baseList: DiningTable[] = [...inMemoryTables];

  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(TABLES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          baseList = parsed;
          inMemoryTables = parsed;
        }
      }
    } catch {
      // Storage read error
    }
  }

  return (await readSharedList<DiningTable>("restaurant_tables")) ?? baseList;
}

export async function getOrderableTables() {
  return (await getSavedTables())
    .filter((table) => table.isActive)
    .map(({ id, tableNumber, name }) => ({ id, tableNumber, name }));
}

export async function getTables(): Promise<DiningTable[]> {
  const baseList = await getSavedTables();

  // Cross-reference with live orders to reflect real-time occupancy
  try {
    const orders = await getOrders();
    const activeDineInOrders = orders.filter(
      (o) =>
        o.type === "dine_in" &&
        ["pending", "accepted", "preparing"].includes(o.status) &&
        Boolean(o.tableNumber)
    );

    return baseList.map((table) => {
      const activeOrder = activeDineInOrders.find(
        (o) => o.tableNumber?.trim().toUpperCase() === table.tableNumber.trim().toUpperCase()
      );

      if (activeOrder) {
        return {
          ...table,
          status: "occupied" as TableStatus,
          currentOrderId: activeOrder.id,
        };
      }

      return table;
    });
  } catch {
    return baseList;
  }
}

/**
 * Saves (create or edit) a dining table.
 */
export async function saveTable(
  data: Partial<DiningTable> & { id?: string }
): Promise<{ success: boolean; table?: DiningTable; error?: string }> {
  const list = await getTables();
  const isEditing = Boolean(data.id);
  const now = new Date();

  // 1. Table Number Validation
  const cleanNumber = (data.tableNumber || "").trim().toUpperCase();
  if (!cleanNumber || cleanNumber.length > 30) {
    return { success: false, error: "اكتب رقم طاولة من 1 إلى 30 حرفًا (مثال: T-01)." };
  }

  // Check duplicate table number
  const duplicate = list.find(
    (t) => t.tableNumber.toUpperCase() === cleanNumber && t.id !== data.id
  );
  if (duplicate) {
    return {
      success: false,
      error: `رقم الطاولة "${cleanNumber}" مستخدم بالفعل في قسم آخر.`,
    };
  }

  // 2. Capacity Validation
  const capacity = Number(data.capacity);
  if (isNaN(capacity) || capacity < 1 || capacity > 50) {
    return { success: false, error: "سعة الطاولة يجب أن تتراوح بين مقعد واحد و 50 مقعداً." };
  }

  // 3. Section Validation
  const section = (data.section || "الصالة الرئيسية").trim();

  // Build target QR code URL
  const qrTargetUrl = `${window.location.origin}/menu?${new URLSearchParams({ table: cleanNumber })}`;

  const finalizedTable: DiningTable = {
    id: data.id || `tbl-${Date.now()}`,
    tableNumber: cleanNumber,
    name: data.name?.trim() || `طاولة ${cleanNumber}`,
    section,
    capacity,
    status: (data.status as TableStatus) || "available",
    currentOrderId: data.currentOrderId,
    qrCodeUrl: qrTargetUrl,
    notes: data.notes?.trim() || "",
    isActive: data.isActive !== undefined ? data.isActive : true,
    createdAt: data.createdAt || now.toISOString(),
    updatedAt: now.toISOString(),
  };

  let updatedList: DiningTable[];
  if (isEditing) {
    updatedList = list.map((t) => (t.id === finalizedTable.id ? finalizedTable : t));
  } else {
    updatedList = [...list, finalizedTable];
  }

  await saveSharedTable(finalizedTable);
  persistTables(updatedList);
  return { success: true, table: finalizedTable };
}

/**
 * Deletes a table with safety check for active orders.
 */
export async function deleteTable(
  id: string
): Promise<{ success: boolean; error?: string }> {
  const list = await getTables();
  const target = list.find((t) => t.id === id);

  if (!target) {
    return { success: false, error: "الطاولة غير موجودة." };
  }

  if (target.status === "occupied" && target.currentOrderId) {
    return {
      success: false,
      error: `لا يمكن حذف الطاولة "${target.tableNumber}" لأنها مشغولة بطلب نشط حالياً (${target.currentOrderId}). يرجى إنهاء الطلب أولاً.`,
    };
  }

  const filtered = list.filter((t) => t.id !== id);
  await removeCatalogItem("restaurant_tables", id);
  persistTables(filtered);
  return { success: true };
}

/**
 * Toggles a table's active state.
 */
export async function toggleTableActive(
  id: string
): Promise<{ success: boolean; isActive: boolean }> {
  const list = await getTables();
  const index = list.findIndex((t) => t.id === id);
  if (index === -1) return { success: false, isActive: false };

  const updatedTable = {
    ...list[index],
    isActive: !list[index].isActive,
    updatedAt: new Date().toISOString(),
  };

  const updatedList = [...list];
  updatedList[index] = updatedTable;
  await saveSharedTable(updatedTable);
  persistTables(updatedList);

  return { success: true, isActive: updatedTable.isActive };
}

/**
 * Updates a table's status manually (available, reserved, cleaning).
 */
export async function updateTableStatus(
  id: string,
  status: TableStatus
): Promise<{ success: boolean }> {
  const list = await getTables();
  const index = list.findIndex((t) => t.id === id);
  if (index === -1) return { success: false };

  const updatedList = [...list];
  updatedList[index] = {
    ...list[index],
    status,
    updatedAt: new Date().toISOString(),
  };

  await saveSharedTable(updatedList[index]);
  persistTables(updatedList);
  return { success: true };
}

/**
 * Resets tables to initial mock state.
 */
export async function resetTables(): Promise<DiningTable[]> {
  inMemoryTables = [...initialTables];
  if (typeof window !== "undefined") {
    localStorage.removeItem(TABLES_STORAGE_KEY);
  }
  return inMemoryTables;
}
