import type { Metadata } from "next";
import { AdminDashboardView } from "@/components/admin/AdminDashboardView";

export const metadata: Metadata = {
  title: "لوحة مؤشرات الأداء والتحليلات | الإدارة",
  description: "لوحة تحليلات وإحصائيات متقدمة لمبيعات المطعم، حجم الطلبات، والأصناف الأكثر طلباً.",
};

export default function AdminDashboardPage() {
  return <AdminDashboardView />;
}
