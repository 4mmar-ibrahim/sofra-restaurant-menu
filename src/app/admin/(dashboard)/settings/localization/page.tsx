import { Metadata } from "next";
import { AdminReceiptAndFinancialSettingsView } from "@/components/admin/AdminReceiptAndFinancialSettingsView";

export const metadata: Metadata = {
  title: "إعدادات اللغات والمحاذاة وتوطين المنتجات | لوحة الإدارة",
  description: "تحديد لغات القائمة، المحاذاة، الأرقام المشرقية، وتنسيقات التاريخ والعملة للمطعم.",
};

export default function AdminLocalizationSettingsPage() {
  return <AdminReceiptAndFinancialSettingsView initialTab="localization" />;
}
