import type { Metadata } from "next";
import { getAllCategories } from "@/lib/services/category-service";
import { ProductEditorForm } from "@/components/admin/ProductEditorForm";

export const metadata: Metadata = {
  title: "إضافة صنف جديد | الإدارة",
  description: "نموذج إضافة طبق وصنف جديد إلى قائمة طعام المطعم مع تحديد الأسعار والخيارات.",
};

export default async function AdminNewProductPage() {
  const categories = await getAllCategories();

  return <ProductEditorForm categories={categories} />;
}
