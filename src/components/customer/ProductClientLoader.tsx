"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { UtensilsCrossed, ArrowRight } from "lucide-react";
import { getProductById, getCategoryById } from "@/lib/services/menu-service";
import type { MenuItem, MenuCategory } from "@/types";
import { ProductCustomizer } from "@/components/customer/ProductCustomizer";
import { Button } from "@/components/ui/button";

export function ProductClientLoader({ id }: { id: string }) {
  const [product, setProduct] = useState<MenuItem | null>(null);
  const [category, setCategory] = useState<MenuCategory | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    getProductById(id).then(async (found) => {
      if (isMounted) {
        if (found) {
          setProduct(found);
          const cat = await getCategoryById(found.categoryId);
          if (isMounted && cat) setCategory(cat);
        }
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 space-y-4">
        <div className="w-10 h-10 border-3 border-primary border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-bold text-text-muted">جاري تحميل تفاصيل الصنف...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-3xl bg-surface-secondary border border-border flex items-center justify-center text-text-muted">
          <UtensilsCrossed className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h2 className="text-lg font-black text-text-primary">الصنف غير متوفر أو تم حذفه</h2>
          <p className="text-xs text-text-muted">لم يتم العثور على هذا الطبق في قائمة الطعام الحالية.</p>
        </div>
        <Button asChild variant="primary" size="sm" className="rounded-xl font-bold gap-1.5">
          <Link href="/menu">
            <ArrowRight className="w-3.5 h-3.5" />
            <span>العودة لقائمة الطعام</span>
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <ProductCustomizer
      product={product}
      categoryName={category?.name.ar}
      categorySlug={category?.id}
    />
  );
}
