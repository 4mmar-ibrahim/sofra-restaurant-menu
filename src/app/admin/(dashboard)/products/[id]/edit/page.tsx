import { Suspense } from "react";
import { AdminProductEditorLoader } from "@/components/admin/AdminProductEditorLoader";

export const metadata = { title: "تعديل صنف | الإدارة" };

async function ProductContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <AdminProductEditorLoader key={id} id={id} />;
}

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<p className="p-6">جاري تحميل الصنف…</p>}><ProductContent params={params} /></Suspense>;
}
