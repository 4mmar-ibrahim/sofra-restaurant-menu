import type { Metadata } from "next";
import { AdminOffersView } from "@/components/admin/AdminOffersView";

export const metadata: Metadata = {
  title: "إدارة قسم العروض | لوحة الإدارة",
  description: "إضافة وتعديل وحذف العروض الخاصة الظاهرة في قسم العروض بالمنيو.",
};

export default function AdminOffersPage() {
  return <AdminOffersView />;
}
