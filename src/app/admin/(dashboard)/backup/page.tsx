import { Metadata } from "next";
import { AdminBackupView } from "@/components/admin/AdminBackupView";

export const metadata: Metadata = {
  title: "النسخ الاحتياطي واستعادة البيانات | لوحة الإدارة",
  description: "إنشاء، تنزيل، واستعادة لقطات آمنة لقواعد بيانات المطعم، المنيو، والإعدادات.",
};

export default function AdminBackupPage() {
  return <AdminBackupView />;
}
