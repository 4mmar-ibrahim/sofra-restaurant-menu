import type { Metadata } from "next";
import { AdminCategoriesView } from "@/components/admin/AdminCategoriesView";

export const metadata: Metadata = {
  title: "إدارة تصنيفات قائمة الطعام | الإدارة",
  description: "إدارة وإضافة وتعديل وترتيب تصنيفات وأقسام المنيو والتحكم في ظهورها للزبائن.",
};

export default function AdminCategoriesPage() {
  return <AdminCategoriesView />;
}
