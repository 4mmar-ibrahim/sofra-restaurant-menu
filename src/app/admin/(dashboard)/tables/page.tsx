import { Metadata } from "next";
import { AdminTablesView } from "@/components/admin/AdminTablesView";

export const metadata: Metadata = {
  title: "إدارة الطاولات ورموز QR | لوحة الإدارة",
  description:
    "إدارة وتوزيع طاولات الصالة، تجهيز ومعاينة رموز QR Code للطلب المباشر، ومتابعة الإشغال.",
};

export default function AdminTablesPage() {
  return <AdminTablesView />;
}
