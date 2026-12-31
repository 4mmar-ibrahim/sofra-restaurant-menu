"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, AlertCircle } from "lucide-react";
import type { Order } from "@/types";
import { getOrderById } from "@/lib/services/order-service";
import { AdminOrderDetailsView } from "./AdminOrderDetailsView";
import { Card, CardContent } from "@/components/ui/card";

interface AdminOrderDetailsLoaderProps {
  orderId: string;
}

export function AdminOrderDetailsLoader({ orderId }: AdminOrderDetailsLoaderProps) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const decodedId = decodeURIComponent(orderId);

    setLoading(true);
    setError(null);

    getOrderById(decodedId)
      .then((found) => {
        if (!active) return;
        setOrder(found ?? null);
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        setError("تعذر تحميل بيانات الطلب حالياً. يرجى المحاولة مرة أخرى.");
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return (
      <div className="space-y-4 p-2 sm:p-4" role="status" aria-label="جاري تحميل تفاصيل الطلب">
        <div className="h-9 w-64 rounded-xl bg-surface-secondary animate-pulse" />
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="h-72 rounded-2xl bg-surface-secondary animate-pulse lg:col-span-8" />
          <div className="h-72 rounded-2xl bg-surface-secondary animate-pulse lg:col-span-4" />
        </div>
        <div className="h-48 rounded-2xl bg-surface-secondary animate-pulse" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="mx-auto max-w-xl py-10">
        <Card className="border-border bg-surface shadow-sm">
          <CardContent className="flex flex-col items-center gap-4 p-8 text-center">
            <span className="grid size-14 place-items-center rounded-2xl bg-primary-subtle text-primary border border-primary/25">
              <AlertCircle className="size-7" />
            </span>
            <div className="space-y-1.5">
              <h2 className="text-lg font-black text-text-primary">
                {error ? "حدث خطأ أثناء فتح الطلب" : "الطلب غير موجود"}
              </h2>
              <p className="text-xs text-text-muted leading-relaxed">
                {error ||
                  `لم يتم العثور على طلب بالمعرّف (${decodeURIComponent(orderId)}). قد يكون الطلب محذوفاً أو لم يكتمل تحميله.`}
              </p>
            </div>
            <Link
              href="/admin/orders"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-5 py-2 text-xs font-black text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              <ArrowRight className="size-4" />
              <span>العودة إلى قائمة الطلبات</span>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return <AdminOrderDetailsView initialOrder={order} />;
}
