export type TableStatus = "available" | "occupied" | "reserved" | "cleaning";

export interface DiningTable {
  id: string;
  tableNumber: string;
  name?: string; // Optional custom title e.g. "طاولة النخيل"
  section: string; // e.g. "الصالة العائلية" | "التراس الخارجي" | "VIP" | "الصالة الرئيسية"
  capacity: number;
  status: TableStatus;
  currentOrderId?: string;
  qrCodeUrl: string;
  notes?: string;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}
