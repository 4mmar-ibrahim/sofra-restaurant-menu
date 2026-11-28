import { Metadata } from "next";
import { AdminReceiptAndFinancialSettingsView } from "@/components/admin/AdminReceiptAndFinancialSettingsView";

export const metadata: Metadata = {
  title: "إعدادات الفاتورة والرسوم المالية | لوحة الإدارة",
  description: "تخصيص كامل للفاتورة الحرارية، نصوص الترويسة والتذييل، الضرائب، ورسوم الخدمة مع معاينة حية تفاعلية.",
};

export default function AdminReceiptSettingsPage() {
  return <AdminReceiptAndFinancialSettingsView initialTab="receipt" />;
}
