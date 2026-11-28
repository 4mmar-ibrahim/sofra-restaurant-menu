import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProductById } from "@/lib/services/product-service";
import { getAllCategories } from "@/lib/services/category-service";
import { ProductEditorForm } from "@/components/admin/ProductEditorForm";

interface AdminEditProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: AdminEditProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);
  if (!product) {
    return { title: "الصنف غير موجود | الإدارة" };
  }
  return {
    title: `تعديل صنف: ${product.name.ar} | الإدارة`,
    description: `تعديل الأسعار والخيارات والمكونات لطبق ${product.name.ar}.`,
  };
}

async function EditProductContent({ params }: AdminEditProductPageProps) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    getProductById(id),
    getAllCategories(),
  ]);

  if (!product) {
    notFound();
  }

  return (
    <ProductEditorForm
      initialProduct={product}
      categories={categories}
      isEditing
    />
  );
}

function EditProductSkeleton() {
  return (
    <div className="space-y-6 max-w-5xl mx-auto p-6">
      <div className="h-8 w-48 bg-surface-secondary rounded-xl animate-pulse" />
      <div className="h-96 bg-surface-secondary rounded-2xl animate-pulse" />
    </div>
  );
}

export default function AdminEditProductPage({
  params,
}: AdminEditProductPageProps) {
  return (
    <Suspense fallback={<EditProductSkeleton />}>
      <EditProductContent params={params} />
    </Suspense>
  );
}
