import type { Metadata } from "next";
import { AdminProductsView } from "@/components/admin/AdminProductsView";

export const metadata: Metadata = {
  title: "إدارة منتجات وأطباق المطعم | الإدارة",
  description: "إدارة وتعديل وتصنيف قائمة أطباق ومنتجات المطعم وتحديث الأسعار والتوافر والظهور.",
};

export default function AdminProductsPage() {
  return <AdminProductsView />;
}
