import { Metadata } from "next";
import { AdminCustomersView } from "@/components/admin/AdminCustomersView";

export const metadata: Metadata = {
  title: "سجل وإدارة العملاء (CRM) | لوحة الإدارة",
  description:
    "متابعة سجل العملاء، إجمالي الإنفاق، عدد الطلبات، وتفضيلات الأطباق وقوائم الطلبات السابقة.",
};

export default function AdminCustomersPage() {
  return <AdminCustomersView />;
}
