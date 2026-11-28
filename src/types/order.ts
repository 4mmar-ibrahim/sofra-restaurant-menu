import type { MenuItem } from "./menu";

export type OrderType = "dine_in" | "takeaway" | "delivery";
export type OrderStatus = "pending" | "confirmed" | "preparing" | "ready" | "delivered" | "cancelled";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";

export interface SelectedModifier {
  modifierId: string;
  modifierName: string;
  optionId: string;
  optionName: string;
  price: number;
}

export interface CartItem {
  id?: string;
  itemId: string;
  item: MenuItem;
  quantity: number;
  selectedVariant?: {
    id: string;
    name: string;
    price: number;
  };
  selectedModifiers: SelectedModifier[];
  itemTotal: number;
  specialInstructions?: string;
}

export interface OrderTimelineEvent {
  status: OrderStatus;
  timestamp: string;
  title: string;
  description?: string;
  performedBy?: string;
}

export interface OrderFinancialSnapshot {
  subtotal: number;
  discountTotal: number;
  taxName: string;
  taxRate: number;
  taxType: "inclusive" | "exclusive";
  taxAmount: number;
  serviceFeeName: string;
  serviceFeeType: "percentage" | "fixed";
  serviceFeeRate?: number;
  serviceFeeAmount: number;
  roundingAdjustment?: number;
  roundingMethod?: string;
  total: number;
  currency: string;
  calculatedAt: string;
}

export interface Order {
  id: string;
  restaurantId: string;
  orderNumber: string;
  type: OrderType;
  tableNumber?: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  paymentMethod?: string;
  items: CartItem[];
  subtotal: number;
  discount?: number;
  serviceFee?: number;
  couponCode?: string;
  tax: number;
  total: number;
  financialSnapshot?: OrderFinancialSnapshot;
  customerName?: string;
  customerPhone?: string;
  deliveryAddress?: string;
  notes?: string;
  cancelReason?: string;
  timeline?: OrderTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}
