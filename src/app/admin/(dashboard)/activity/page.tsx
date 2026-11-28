import { Metadata } from "next";
import { AdminActivityLogsView } from "@/components/admin/AdminActivityLogsView";

export const metadata: Metadata = {
  title: "سجل العمليات والنشاطات والتدقيق | لوحة الإدارة",
  description: "متابعة وتدقيق الإجراءات الحساسة، تعديلات الأسعار والمنيو، وتاريخ التغييرات وعناوين IP.",
};

export default function AdminActivityPage() {
  return <AdminActivityLogsView />;
}
