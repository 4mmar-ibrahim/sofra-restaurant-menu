import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import type { Customer } from "@/types/customer";
import type { Order } from "@/types/order";
import { initialCustomers } from "@/data/defaults/customers";
import { getOrders } from "@/lib/services/order-service";

const CUSTOMER_NOTES_STORAGE_KEY = "sofra_restaurant_customer_notes_v1";

/**
 * Retrieves custom notes map from localStorage.
 */
function getStoredNotesMap(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    const raw = localStorage.getItem(CUSTOMER_NOTES_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

/**
 * Persists customer notes.
 */
export async function updateCustomerNotes(
  customerIdOrPhone: string,
  notes: string
): Promise<{ success: boolean }> {
  if (typeof window === "undefined") return { success: true };
  try {
    const client = getSupabaseBrowserClient();
    if (client) {
      const { error } = await client.from("customer_notes").upsert({ customer_id: customerIdOrPhone, notes });
      if (error) return { success: false };
    }
    const map = getStoredNotesMap();
    map[customerIdOrPhone] = notes;
    localStorage.setItem(CUSTOMER_NOTES_STORAGE_KEY, JSON.stringify(map));
    return { success: true };
  } catch {
    return { success: false };
  }
}

/**
 * Aggregates all customers dynamically from:
 * 1. Base CRM mock customers.
 * 2. All guest and dine-in/takeaway orders in the system.
 * Doesn't require user accounts for customers to appear.
 */
export async function getCustomers(): Promise<Customer[]> {
  const orders = await getOrders();
  const notesMap = getStoredNotesMap();
  if (typeof window !== "undefined") {
    const client = getSupabaseBrowserClient();
    if (client) {
      const { data } = await client.from("customer_notes").select("customer_id, notes");
      for (const note of data ?? []) notesMap[note.customer_id] = note.notes;
    }
  }

  // Map to hold aggregated customers by normalized key (phone or name)
  const customerMap = new Map<string, {
    customer: Customer;
    orderItemsCount: Record<string, number>;
  }>();

  // 1. Seed with base mock customers
  for (const baseCust of initialCustomers) {
    const key = (baseCust.phone || baseCust.name).trim().toLowerCase();
    customerMap.set(key, {
      customer: {
        ...baseCust,
        notes: notesMap[baseCust.id] ?? notesMap[baseCust.phone ?? ""] ?? baseCust.notes ?? "",
      },
      orderItemsCount: {},
    });
  }

  // 2. Aggregate from live orders
  for (const order of orders) {
    const name = order.customerName?.trim();
    const phone = order.customerPhone?.trim();

    // Skip orders without any identifiable customer info
    if (!name && !phone) continue;

    const key = (phone || name || "").toLowerCase();
    let entry = customerMap.get(key);

    if (!entry) {
      // Create new customer record from order data
      const newCust: Customer = {
        id: `cust-gen-${phone ? phone.replace(/\D/g, "") : Math.abs(hashCode(name || ""))}`,
        name: name || "عميل بدون اسم",
        phone: phone || undefined,
        totalOrders: 0,
        totalSpent: 0,
        lastOrderDate: order.createdAt,
        lastOrderId: order.id,
        notes: notesMap[key] || "",
        createdAt: order.createdAt,
      };

      entry = {
        customer: newCust,
        orderItemsCount: {},
      };
      customerMap.set(key, entry);
    }

    // Accumulate metrics
    const cust = entry.customer;
    cust.totalOrders += 1;
    cust.totalSpent = Number((cust.totalSpent + (order.total || 0)).toFixed(2));

    // Update last order date if this order is more recent
    if (!cust.lastOrderDate || new Date(order.createdAt) > new Date(cust.lastOrderDate)) {
      cust.lastOrderDate = order.createdAt;
      cust.lastOrderId = order.id;
    }

    // Track favorite items count
    if (order.items && Array.isArray(order.items)) {
      for (const it of order.items) {
        const itemName = it.item?.name?.ar || it.itemId;
        entry.orderItemsCount[itemName] = (entry.orderItemsCount[itemName] || 0) + it.quantity;
      }
    }
  }

  // Finalize list and compute top favorite items for each customer
  const result: Customer[] = [];
  customerMap.forEach((entry) => {
    const cust = entry.customer;
    const sortedFavorites = Object.entries(entry.orderItemsCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => name);

    cust.favoriteItems = sortedFavorites;
    result.push(cust);
  });

  // Sort by most recent activity or highest spending
  return result.sort((a, b) => {
    const dateA = a.lastOrderDate ? new Date(a.lastOrderDate).getTime() : 0;
    const dateB = b.lastOrderDate ? new Date(b.lastOrderDate).getTime() : 0;
    return dateB - dateA;
  });
}

/**
 * Retrieves full customer details along with their complete order history.
 */
export async function getCustomerDetails(
  idOrPhone: string
): Promise<{ customer: Customer; orders: Order[] } | null> {
  const allCustomers = await getCustomers();
  const orders = await getOrders();

  const customer = allCustomers.find(
    (c) =>
      c.id === idOrPhone ||
      (c.phone && c.phone.trim() === idOrPhone.trim()) ||
      c.name.trim().toLowerCase() === idOrPhone.trim().toLowerCase()
  );

  if (!customer) return null;

  // Filter orders made by this customer
  const customerOrders = orders.filter((o) => {
    if (customer.phone && o.customerPhone) {
      return o.customerPhone.trim() === customer.phone.trim();
    }
    if (o.customerName) {
      return o.customerName.trim().toLowerCase() === customer.name.trim().toLowerCase();
    }
    return false;
  });

  // Sort customer orders newest to oldest
  customerOrders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return {
    customer,
    orders: customerOrders,
  };
}

/**
 * Simple string hash helper for deterministic ID generation.
 */
function hashCode(str: string): number {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = (hash << 5) - hash + str.charCodeAt(i);
    hash |= 0;
  }
  return hash;
}
