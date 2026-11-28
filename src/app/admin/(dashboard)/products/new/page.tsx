import type { Metadata } from "next";
import { AdminProductEditorLoader } from "@/components/admin/AdminProductEditorLoader";

export const metadata: Metadata = {
  title: "إضافة صنف جديد | الإدارة",
  description: "نموذج إضافة طبق وصنف جديد إلى قائمة طعام المطعم مع تحديد الأسعار والخيارات.",
};

export default function AdminNewProductPage() {
  return <AdminProductEditorLoader />;
}
