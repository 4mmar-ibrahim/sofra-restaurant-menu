"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import type { Order } from "@/types";
import { getOrderByNumber } from "@/lib/services/order-service";

export function OrderLookup({ initialOrder, orderNumber, children }: {
  initialOrder: Order | null;
  orderNumber: string;
  children: (order: Order) => ReactNode;
}) {
  const [order, setOrder] = useState<Order | null | undefined>(initialOrder ?? undefined);

  useEffect(() => {
    if (initialOrder) return;
    let active = true;
    getOrderByNumber(orderNumber).then((result) => {
      if (active) setOrder(result ?? null);
    }, () => {
      if (active) setOrder(null);
    });
    return () => { active = false; };
  }, [initialOrder, orderNumber]);

  if (order) return children(order);
  return (
    <div className="mx-auto w-full max-w-lg px-4 py-16 text-center">
      {order === undefined ? (
        <p role="status" className="text-sm text-text-secondary">جاري البحث عن الطلب…</p>
      ) : (
        <>
          <h1 className="text-xl font-black text-text-primary">الطلب غير موجود على هذا الجهاز</h1>
          <p className="mt-2 text-sm text-text-secondary">راجع رقم الطلب أو افتح الرابط من المتصفح اللي أرسلت منه الطلب.</p>
          <Link href="/menu" className="mt-5 inline-flex rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground">
            العودة للمنيو
          </Link>
        </>
      )}
    </div>
  );
}
