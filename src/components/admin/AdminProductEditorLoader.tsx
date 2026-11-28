"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getAllCategories } from "@/lib/services/category-service";
import { getProductById } from "@/lib/services/product-service";
import type { Category, MenuItem } from "@/types";
import { ProductEditorForm } from "./ProductEditorForm";

export function AdminProductEditorLoader({ id }: { id?: string }) {
  const [data, setData] = useState<{ product?: MenuItem; categories: Category[] }>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([id ? getProductById(id) : undefined, getAllCategories()]).then(
      ([product, categories]) => { if (active) setData({ product, categories }); },
      () => { if (active) setFailed(true); },
    );
    return () => { active = false; };
  }, [id]);

  if (failed || (id && data && !data.product)) return (
    <div className="space-y-3 p-6">
      <h1 className="font-bold">{failed ? "تعذّر تحميل بيانات الصنف" : "الصنف غير موجود"}</h1>
      <Link href="/admin/products" className="text-primary underline">العودة للأصناف</Link>
    </div>
  );

  if (!data) return <p role="status" className="p-6">جاري تحميل بيانات المنيو…</p>;
  return <ProductEditorForm initialProduct={data.product} categories={data.categories} isEditing={Boolean(id)} />;
}
