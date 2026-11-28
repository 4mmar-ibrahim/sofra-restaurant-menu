import type { Metadata } from "next";
import { AdminOrdersView } from "@/components/admin/AdminOrdersView";

export const metadata: Metadata = {
  title: "إدارة كافة طلبات المطعم | الإدارة",
  description: "متابعة وإدارة جميع طلبات المطعم اللحظية، وتحديث محطات التحضير بالمطبخ، والطباعة والإلغاء.",
};

export default function AdminOrdersPage() {
  return <AdminOrdersView />;
}
