import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Order, OrderStatus, OrderTimelineEvent } from "@/types";
import { initialOrders } from "@/data/defaults/orders";
import {
  canTransitionOrderStatus,
  getOrderStatusBadge,
  getOrderTimeline,
  CreateOrderPayload,
} from "@/lib/services/order-service";
import { getFinancialAndReceiptSettings } from "@/lib/services/financial-settings-service";
import { calculateOrderFinancials } from "@/lib/services/pricing-engine";

export interface OrderStoreState {
  orders: Order[];
  lastPlacedOrder: Order | null;

  placeOrder: (payload: CreateOrderPayload) => Promise<Order>;
  updateOrderStatus: (
    orderNumber: string,
    newStatus: OrderStatus,
    reason?: string,
    actor?: string
  ) => Promise<{ success: boolean; error?: string; order?: Order }>;
  getOrderByNumber: (orderNumber: string) => Order | undefined;
  getOrdersByCustomer: (phone?: string) => Order[];
  syncWithMocks: () => void;
}

export const useOrderStore = create<OrderStoreState>()(
  persist(
    (set, get) => ({
      orders: initialOrders,
      lastPlacedOrder: null,

      syncWithMocks: () => {
        // Ensure mock orders are available if storage is empty
        const current = get().orders;
        if (current.length === 0) {
          set({ orders: initialOrders });
        }
      },

      placeOrder: async (payload: CreateOrderPayload) => {
        const settings = getFinancialAndReceiptSettings();
        const nowIso = new Date().toISOString();
        const randId = Math.floor(1000 + Math.random() * 9000);
        const orderNumber = `ORD-${randId}`;

        // Compute immutable financial snapshot
        const financials = calculateOrderFinancials({
          subtotal: payload.subtotal,
          discountTotal: payload.discount || 0,
          orderType: payload.type,
          taxSettings: settings.taxes,
          serviceFeeSettings: settings.serviceFee,
          roundingSettings: settings.rounding,
          currency: settings.localization.currencyCode || "EGP",
          currentIsoDate: nowIso,
        });

        const initialTimeline: OrderTimelineEvent[] = [
          {
            status: "pending",
            timestamp: nowIso,
            title: "تم إنشاء الطلب وتسجيله",
            description:
              payload.type === "dine_in"
                ? `طلب صالة مباشر عبر رمز QR (طاولة ${payload.tableNumber || "01"})`
                : payload.type === "takeaway"
                ? "طلب استلام سفري عبر المنيو الإلكتروني"
                : "طلب توصيل منزلي عبر المنصة",
            performedBy: payload.customerName || "العميل",
          },
        ];

        const newOrder: Order = {
          id: `ord-dyn-${randId}`,
          restaurantId: "rest-001",
          orderNumber,
          type: payload.type,
          tableNumber: payload.tableNumber,
          status: "pending",
          paymentStatus: "paid",
          paymentMethod: payload.paymentMethod || "دفع إلكتروني (بطاقة بنكية)",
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
          timeline: initialTimeline,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        const updatedOrders = [newOrder, ...get().orders];
        set({ orders: updatedOrders, lastPlacedOrder: newOrder });

        // Dispatch browser event for cross-component hydration
        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("sofra-order-placed", { detail: newOrder })
          );
        }

        return newOrder;
      },

      updateOrderStatus: async (orderNumber, newStatus, reason, actor = "مدير النظام") => {
        const order = get().orders.find(
          (o) => o.orderNumber.toLowerCase() === orderNumber.toLowerCase()
        );

        if (!order) {
          return { success: false, error: "الطلب غير موجود في النظام." };
        }

        const check = canTransitionOrderStatus(order.status, newStatus);
        if (!check.allowed) {
          return { success: false, error: check.reason };
        }

        const nowIso = new Date().toISOString();
        const currentTimeline = getOrderTimeline(order);
        const statusMeta = getOrderStatusBadge(newStatus);

        const newTimelineEvent: OrderTimelineEvent = {
          status: newStatus,
          timestamp: nowIso,
          title: `تغيير الحالة إلى ${statusMeta.label}`,
          description:
            reason ||
            (newStatus === "cancelled"
              ? "تم إلغاء الطلب بناءً على تعليمات الإدارة"
              : `تم تحويل الطلب بنجاح إلى مرحلة (${statusMeta.label})`),
          performedBy: actor,
        };

        const updatedOrder: Order = {
          ...order,
          status: newStatus,
          cancelReason: newStatus === "cancelled" ? reason || order.cancelReason : order.cancelReason,
          timeline: [...currentTimeline, newTimelineEvent],
          updatedAt: nowIso,
        };

        const updatedOrders = get().orders.map((o) =>
          o.orderNumber.toLowerCase() === orderNumber.toLowerCase() ? updatedOrder : o
        );

        set({ orders: updatedOrders });

        if (get().lastPlacedOrder?.orderNumber.toLowerCase() === orderNumber.toLowerCase()) {
          set({ lastPlacedOrder: updatedOrder });
        }

        if (typeof window !== "undefined") {
          window.dispatchEvent(
            new CustomEvent("sofra-order-status-updated", { detail: updatedOrder })
          );
        }

        return { success: true, order: updatedOrder };
      },

      getOrderByNumber: (orderNumber) => {
        return get().orders.find(
          (o) => o.orderNumber.toLowerCase() === orderNumber.toLowerCase()
        );
      },

      getOrdersByCustomer: (phone) => {
        if (!phone) return [];
        return get().orders.filter((o) => o.customerPhone && o.customerPhone.includes(phone));
      },
    }),
    {
      name: "sofra_orders_zustand_v1",
      partialize: (state) => ({
        orders: state.orders,
        lastPlacedOrder: state.lastPlacedOrder,
      }),
    }
  )
);
