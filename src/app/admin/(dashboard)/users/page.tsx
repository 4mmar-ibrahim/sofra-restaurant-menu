import { Metadata } from "next";
import { AdminUsersView } from "@/components/admin/AdminUsersView";

export const metadata: Metadata = {
  title: "إدارة المستخدمين وفريق العمل والصلاحيات | لوحة الإدارة",
  description: "إدارة حسابات طاقم عمل المطعم، توزيع الأدوار القيادية، وتخصيص مصفوفات الأذونات والصلاحيات.",
};

export default function AdminUsersPage() {
  return <AdminUsersView />;
}
