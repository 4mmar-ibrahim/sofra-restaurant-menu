import { initialOrders } from "@/data/defaults/orders";
import type { Order, OrderStatus, OrderType, CartItem, OrderTimelineEvent } from "@/types";
import { getFinancialAndReceiptSettings } from "@/lib/services/financial-settings-service";
import { calculateOrderFinancials } from "@/lib/services/pricing-engine";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { logActivity } from "@/lib/services/activity-log-service";

export interface CreateOrderPayload {
  id?: string;
  orderNumber?: string;
  customerName: string;
  customerPhone?: string;
  type: OrderType;
  tableNumber?: string;
  notes?: string;
  items: CartItem[];
  subtotal: number;
  discount?: number;
  serviceFee?: number;
  tax: number;
  total: number;
  paymentMethod?: string;
}

interface StoredOrder {
  id: string;
  order_number: string;
  type: OrderType;
  table_number: string | null;
  status: OrderStatus;
  payment_status: Order["paymentStatus"];
  payment_method: string | null;
  items: CartItem[];
  subtotal: number;
  discount: number;
  service_fee: number;
  tax: number;
  total: number;
  customer_name: string;
  customer_phone: string | null;
  customer_notes: string | null;
  created_at: string;
  updated_at: string;
}

export const ORDER_STATUS_FLOW: Record<OrderStatus, OrderStatus[]> = {
  pending: ["confirmed", "preparing", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["delivered", "cancelled"],
  delivered: [],
  cancelled: [],
};

/**
 * Validates whether moving from current status to target status is valid.
 */
export function canTransitionOrderStatus(
  current: OrderStatus,
  target: OrderStatus
): { allowed: boolean; reason?: string } {
  if (current === target) {
    return { allowed: false, reason: "الطلب بالفعل في هذه الحالة." };
  }
  if (current === "cancelled") {
    return { allowed: false, reason: "الطلب ملغي بالفعل ولا يمكن تعديل مساره." };
  }
  if (current === "delivered") {
    return { allowed: false, reason: "الطلب مكتمل وتم تسليمه بنجاح ولا يمكن إعادة فتحه." };
  }

  const allowedNext = ORDER_STATUS_FLOW[current] || [];
  if (!allowedNext.includes(target)) {
    return {
      allowed: false,
      reason: `إجراء غير منطقي: لا يمكن نقل الطلب من "${getOrderStatusBadge(current).label}" إلى "${getOrderStatusBadge(target).label}".`,
    };
  }
  return { allowed: true };
}

/**
 * Generates or retrieves the audit timeline history for an order.
 */
export function getOrderTimeline(order: Order): OrderTimelineEvent[] {
  if (order.timeline && order.timeline.length > 0) {
    return order.timeline;
  }

  const baseTime = new Date(order.createdAt).getTime();
  const formatTime = (offsetMinutes: number) =>
    new Date(baseTime + offsetMinutes * 60 * 1000).toISOString();

  const events: OrderTimelineEvent[] = [
    {
      status: "pending",
      timestamp: order.createdAt,
      title: "تم إنشاء الطلب وتسجيله",
      description:
        order.type === "dine_in"
          ? `طلب صالة مباشر عبر رمز QR (طاولة ${order.tableNumber || "01"})`
          : order.type === "takeaway"
          ? "طلب استلام سفري عبر المنيو الإلكتروني"
          : "طلب توصيل منزلي عبر المنصة",
      performedBy: order.customerName || "العميل",
    },
  ];

  if (["confirmed", "preparing", "ready", "delivered"].includes(order.status)) {
    events.push({
      status: "confirmed",
      timestamp: formatTime(2),
      title: "قبول الطلب من الكاشير",
      description: "تم تأكيد توفر الأصناف وإدراج الطلب في طابور محطات الطهي",
      performedBy: "كاشير الصالة",
    });
  }

  if (["preparing", "ready", "delivered"].includes(order.status)) {
    events.push({
      status: "preparing",
      timestamp: formatTime(6),
      title: "بدء التحضير والطهي بالمطبخ",
      description: "يقوم الشيف بتحضير الوجبات والمقبلات والمشروبات طازجة",
      performedBy: "شيف المطبخ الرئيسي",
    });
  }

  if (["ready", "delivered"].includes(order.status)) {
    events.push({
      status: "ready",
      timestamp: formatTime(20),
      title: "الطلب جاهز للتقديم / الاستلام",
      description: "تم الانتهاء من إعداد الأطباق وتغليفها ونقلها لنقطة التسليم",
      performedBy: "مساعد الشيف",
    });
  }

  if (order.status === "delivered") {
    events.push({
      status: "delivered",
      timestamp: formatTime(28),
      title: "اكتمل الطلب وتم التسليم للعميل",
      description: "تم تقديم الطلب على الطاولة أو تسليمه للعميل وإغلاق الفاتورة",
      performedBy: "كابتن الخدمة",
    });
  }

  if (order.status === "cancelled") {
    events.push({
      status: "cancelled",
      timestamp: order.updatedAt,
      title: "تم إلغاء الطلب",
      description: order.cancelReason || order.notes || "تم إلغاء الطلب من قبل الإدارة",
      performedBy: "مشرف النظام",
    });
  }

  return events;
}

/**
 * Service for getting all orders (merging in-memory mocks with local storage overrides and placed orders).
 */
export async function getOrders(): Promise<Order[]> {
  if (typeof window === "undefined") {
    return initialOrders;
  }

  try {
    const placedStored = localStorage.getItem("sofra_placed_orders_v1");
    const overridesStored = localStorage.getItem("sofra_order_overrides");
    const overrides: Record<string, Partial<Order>> = overridesStored ? JSON.parse(overridesStored) : {};

    let list: Order[] = [...initialOrders];

    if (placedStored) {
      const placed: Order[] = JSON.parse(placedStored);
      const existingIds = new Set(list.map((o) => o.id));
      const newlyPlaced = placed.filter((p) => !existingIds.has(p.id));
      list = [...newlyPlaced, ...list];
    }

    const client = getSupabaseBrowserClient();
    if (client) {
      try {
        const { data: { session } } = await client.auth.getSession();
        if (session) {
          const response = await fetch("/api/orders", {
            headers: { Authorization: `Bearer ${session.access_token}` },
          });
          if (response.ok) {
            const { data }: { data: StoredOrder[] } = await response.json();
            const localById = new Map(list.map((order) => [order.id, order]));
            const serverOrders = data.map((row): Order => ({
              ...localById.get(row.id),
              id: row.id,
              restaurantId: "rest-001",
              orderNumber: row.order_number,
              type: row.type,
              tableNumber: row.table_number ?? undefined,
              status: row.status,
              paymentStatus: row.payment_status,
              paymentMethod: row.payment_method ?? undefined,
              items: row.items,
              subtotal: Number(row.subtotal),
              discount: Number(row.discount),
              serviceFee: Number(row.service_fee),
              tax: Number(row.tax),
              total: Number(row.total),
              customerName: row.customer_name,
              customerPhone: row.customer_phone ?? undefined,
              notes: row.customer_notes ?? undefined,
              createdAt: row.created_at,
              updatedAt: row.updated_at,
            }));
            const serverIds = new Set(serverOrders.map((order) => order.id));
            list = [...serverOrders, ...list.filter((order) => !serverIds.has(order.id))];
          }
        }
      } catch {
        // Keep orders available locally if the connection is interrupted.
      }
    }

    return list.map((order) => {
      const override = overrides[order.id];
      if (override && Date.parse(override.updatedAt ?? "") >= Date.parse(order.updatedAt)) {
        return { ...order, ...override };
      }
      return order;
    });
  } catch {
    return initialOrders;
  }
}

export async function getOrderById(id: string): Promise<Order | undefined> {
  const all = await getOrders();
  return all.find((o) => o.id === id);
}

export async function getOrderByNumber(orderNumber: string): Promise<Order | undefined> {
  const cleanNum = orderNumber.toLowerCase().trim();
  const all = await getOrders();
  const order = all.find((o) => o.orderNumber.toLowerCase() === cleanNum);
  if (order && typeof window !== "undefined" && getSupabaseBrowserClient() && /^ord-[a-f\d]{12}$/i.test(cleanNum)) {
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(order.orderNumber)}`);
      if (response.ok) {
        const { data }: { data: Pick<StoredOrder, "status" | "updated_at"> } = await response.json();
        if (Date.parse(data.updated_at) > Date.parse(order.updatedAt)) {
          return { ...order, status: data.status, updatedAt: data.updated_at, timeline: undefined };
        }
      }
    } catch {
      // Preserve the last known status while offline.
    }
  }
  return order;
}

/**
 * Gets all orders placed by the customer in the current session.
 */
export function getSessionOrders(): Order[] {
  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("sofra_placed_orders_v1");
      if (stored) {
        const list: Order[] = JSON.parse(stored);
        if (Array.isArray(list)) return list;
      }
    } catch {
      // ignore
    }
  }
  return [];
}

/**
 * Gets the most recently placed order from localStorage or fallback.
 */
export function getLastPlacedOrder(): Order | undefined {
  if (typeof window !== "undefined") {
    try {
      const last = localStorage.getItem("sofra_last_placed_order");
      if (last) {
        return JSON.parse(last);
      }
      const stored = localStorage.getItem("sofra_placed_orders_v1");
      if (stored) {
        const list: Order[] = JSON.parse(stored);
        if (list.length > 0) return list[0];
      }
    } catch {
      // ignore
    }
  }
  return initialOrders[0];
}

/**
 * Creates a mock order, prepends to mock store and saves to localStorage.
 */
export async function createMockOrder(payload: CreateOrderPayload): Promise<Order> {
  const uniqueId = payload.id ?? `ord-${crypto.randomUUID()}`;
  const orderNumber = payload.orderNumber ?? `ORD-${uniqueId.slice(4).replaceAll("-", "").slice(0, 12).toUpperCase()}`;
  const now = new Date().toISOString();

  const settings = getFinancialAndReceiptSettings();
  const financials = calculateOrderFinancials({
    subtotal: payload.subtotal,
    discountTotal: payload.discount || 0,
    orderType: payload.type,
    taxSettings: settings.taxes,
    serviceFeeSettings: settings.serviceFee,
    roundingSettings: settings.rounding,
    currency: settings.localization.currencyCode || "EGP",
    currentIsoDate: now,
  });

  const newOrder: Order = {
    id: uniqueId,
    restaurantId: "rest-001",
    orderNumber,
    type: payload.type,
    tableNumber: payload.tableNumber,
    status: "pending",
    paymentStatus: "pending",
    paymentMethod: payload.paymentMethod,
    items: payload.items,
    subtotal: financials.subtotal,
    discount: financials.discountTotal,
    serviceFee: financials.serviceFeeAmount,
    tax: financials.taxAmount,
    total: financials.finalTotal,
    financialSnapshot: financials.snapshot,
    customerName: payload.customerName,
    customerPhone: payload.customerPhone,
    notes: payload.notes,
    createdAt: now,
    updatedAt: now,
  };

  newOrder.timeline = getOrderTimeline(newOrder);

  if (typeof window !== "undefined") {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...payload,
        id: newOrder.id,
        orderNumber: newOrder.orderNumber,
        subtotal: newOrder.subtotal,
        discount: newOrder.discount,
        serviceFee: newOrder.serviceFee,
        tax: newOrder.tax,
        total: newOrder.total,
      }),
    });
    if (!response.ok) throw new Error("Order submission failed");
  }

  initialOrders.unshift(newOrder);

  if (typeof window !== "undefined") {
    try {
      const stored = localStorage.getItem("sofra_placed_orders_v1");
      const list: Order[] = stored ? JSON.parse(stored) : [];
      list.unshift(newOrder);
      localStorage.setItem("sofra_placed_orders_v1", JSON.stringify(list));
      localStorage.setItem("sofra_last_placed_order", JSON.stringify(newOrder));
      window.dispatchEvent(new Event("sofra_order_placed"));

      // Record activity log for newly placed order
      logActivity({
        action: "order_created",
        module: "orders",
        details: `تسجيل طلب ${payload.type === "dine_in" ? "صالة" : "سفري"} جديد (${newOrder.orderNumber}) بقيمة ${newOrder.total} ج.م - العميل: ${newOrder.customerName}`,
        newValue: `order: ${newOrder.orderNumber}, total: ${newOrder.total}, type: ${newOrder.type}`,
        userName: payload.customerName || "عميل سفرة",
        role: "cashier",
      });

    } catch {
      // ignore
    }
  }

  return newOrder;
}

/**
 * Updates order status with logical guard, timeline tracking and persistence.
 */
export async function updateOrderStatus(
  orderId: string,
  nextStatus: OrderStatus,
  cancellationReason?: string
): Promise<Order> {
  const allOrders = await getOrders();
  const targetOrder = allOrders.find((o) => o.id === orderId);

  if (!targetOrder) {
    throw new Error(`الطلب برقم المعرف ${orderId} غير موجود.`);
  }

  const validation = canTransitionOrderStatus(targetOrder.status, nextStatus);
  if (!validation.allowed) {
    throw new Error(validation.reason);
  }

  let now = new Date().toISOString();
  const client = getSupabaseBrowserClient();
  if (client && !initialOrders.some((order) => order.id === orderId && /^ord-\d+$/.test(order.id) && order.id.length < 10)) {
    const { data: { session } } = await client.auth.getSession();
    if (!session) throw new Error("سجّل الدخول لتحديث حالة الطلب.");
    const response = await fetch(`/api/orders/${encodeURIComponent(targetOrder.orderNumber)}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${session.access_token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (!response.ok) throw new Error("تعذّر تحديث حالة الطلب. حدّث الصفحة وحاول مرة أخرى.");
    const { data }: { data: Pick<StoredOrder, "updated_at"> } = await response.json();
    now = data.updated_at;
  }
  const currentTimeline = getOrderTimeline(targetOrder);

  const newTimelineEvent: OrderTimelineEvent = {
    status: nextStatus,
    timestamp: now,
    title:
      nextStatus === "cancelled"
        ? "تم إلغاء الطلب"
        : nextStatus === "confirmed"
        ? "تم قبول الطلب بالمطبخ"
        : nextStatus === "preparing"
        ? "بدء التحضير بالمطبخ"
        : nextStatus === "ready"
        ? "جاهز للتقديم والتسليم"
        : "تم تسليم الطلب بالكامل",
    description:
      nextStatus === "cancelled" && cancellationReason
        ? `سبب الإلغاء: ${cancellationReason}`
        : `تحديث الحالة إلى: ${getOrderStatusBadge(nextStatus).label}`,
    performedBy: "مدير الفرع / الكاشير",
  };

  const updatedOrder: Order = {
    ...targetOrder,
    status: nextStatus,
    updatedAt: now,
    cancelReason: nextStatus === "cancelled" ? cancellationReason : targetOrder.cancelReason,
    timeline: [...currentTimeline, newTimelineEvent],
    ...(nextStatus === "cancelled" && cancellationReason
      ? {
          notes: `${targetOrder.notes ? targetOrder.notes + " | " : ""}سبب الإلغاء: ${cancellationReason}`,
        }
      : {}),
  };

  // 1. Update in-memory reference if present in initialOrders
  const memIdx = initialOrders.findIndex((o) => o.id === orderId);
  if (memIdx !== -1) {
    initialOrders[memIdx] = updatedOrder;
  }

  // 2. Persist in localStorage
  if (typeof window !== "undefined") {
    try {
      const overridesStored = localStorage.getItem("sofra_order_overrides");
      const overrides: Record<string, Partial<Order>> = overridesStored ? JSON.parse(overridesStored) : {};
      overrides[orderId] = {
        status: nextStatus,
        updatedAt: now,
        cancelReason: updatedOrder.cancelReason,
        timeline: updatedOrder.timeline,
        ...(nextStatus === "cancelled" && cancellationReason
          ? { notes: updatedOrder.notes }
          : {}),
      };
      localStorage.setItem("sofra_order_overrides", JSON.stringify(overrides));

      // Also update in sofra_placed_orders_v1 if present
      const placedStored = localStorage.getItem("sofra_placed_orders_v1");
      if (placedStored) {
        const list: Order[] = JSON.parse(placedStored);
        const pIdx = list.findIndex((o) => o.id === orderId);
        if (pIdx !== -1) {
          list[pIdx] = updatedOrder;
          localStorage.setItem("sofra_placed_orders_v1", JSON.stringify(list));
        }
      }

      // Also update last placed order if matched
      const lastStored = localStorage.getItem("sofra_last_placed_order");
      if (lastStored) {
        const parsed: Order = JSON.parse(lastStored);
        if (parsed.id === orderId || parsed.orderNumber === targetOrder.orderNumber) {
          localStorage.setItem("sofra_last_placed_order", JSON.stringify(updatedOrder));
        }
      }

      // Record activity log for status update
      logActivity({
        action: nextStatus === "cancelled" ? "order_cancelled" : "order_status_updated",
        module: "orders",
        details: `تحديث حالة الطلب ${targetOrder.orderNumber} إلى (${getOrderStatusBadge(nextStatus).label})`,
        previousValue: `status: ${targetOrder.status}`,
        newValue: `status: ${nextStatus}${cancellationReason ? `, reason: ${cancellationReason}` : ""}`,
        userName: "مدير الفرع / الكاشير",
        role: "manager",
      });
    } catch {
      // ignore
    }
  }

  return updatedOrder;
}

export function getOrderStatusBadge(status: OrderStatus): {
  label: string;
  variant: "default" | "success" | "warning" | "danger" | "outline";
} {
  switch (status) {
    case "pending":
      return { label: "جديد (قيد المراجعة)", variant: "warning" };
    case "confirmed":
      return { label: "تم القبول بالمطبخ", variant: "default" };
    case "preparing":
      return { label: "جاري التحضير", variant: "warning" };
    case "ready":
      return { label: "جاهز للتسليم", variant: "success" };
    case "delivered":
      return { label: "مكتمل", variant: "success" };
    case "cancelled":
      return { label: "ملغي", variant: "danger" };
    default:
      return { label: status, variant: "outline" };
  }
}
