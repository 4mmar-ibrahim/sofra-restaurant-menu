import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getOrderById } from "@/lib/services/order-service";
import { AdminOrderDetailsView } from "@/components/admin/AdminOrderDetailsView";

interface AdminOrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: AdminOrderDetailsPageProps): Promise<Metadata> {
  const { id } = await params;
  const order = await getOrderById(id);
  if (!order) {
    return { title: "الطلب غير موجود | الإدارة" };
  }
  return {
    title: `تفاصيل الطلب: ${order.orderNumber} | الإدارة`,
    description: `متابعة تفاصيل الطلب رقم ${order.orderNumber} للعميل ${order.customerName || "عميل سفرة"}.`,
  };
}

async function OrderDetailsContent({ params }: AdminOrderDetailsPageProps) {
  const { id } = await params;
  const order = await getOrderById(id);

  if (!order) {
    notFound();
  }

  return <AdminOrderDetailsView initialOrder={order} />;
}

function OrderDetailsSkeleton() {
  return (
    <div className="space-y-4 p-6">
      <div className="h-8 w-64 bg-surface-secondary rounded-xl animate-pulse" />
      <div className="h-64 bg-surface-secondary rounded-2xl animate-pulse" />
    </div>
  );
}

export default function AdminOrderDetailsPage({
  params,
}: AdminOrderDetailsPageProps) {
  return (
    <Suspense fallback={<OrderDetailsSkeleton />}>
      <OrderDetailsContent params={params} />
    </Suspense>
  );
}
