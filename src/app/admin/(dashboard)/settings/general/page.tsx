import { Metadata } from "next";
import { AdminGeneralSettingsView } from "@/components/admin/AdminGeneralSettingsView";

export const metadata: Metadata = {
  title: "الإعدادات العامة للمطعم | لوحة الإدارة",
  description:
    "إدارة هوية المطعم، بيانات التواصل والموقع، ساعات وأيام العمل، وقنوات استلام الطلبات.",
};

export default function AdminGeneralSettingsPage() {
  return <AdminGeneralSettingsView />;
}
