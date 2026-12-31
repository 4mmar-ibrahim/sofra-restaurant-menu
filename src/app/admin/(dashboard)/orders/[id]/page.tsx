import { Suspense } from "react";
import type { Metadata } from "next";
import { AdminOrderDetailsLoader } from "@/components/admin/AdminOrderDetailsLoader";

interface AdminOrderDetailsPageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = {
  title: "تفاصيل الطلب | الإدارة",
  description: "متابعة تفاصيل الطلب وتحديث حالته وطباعة الفاتورة.",
};

async function OrderDetailsContent({ params }: AdminOrderDetailsPageProps) {
  const { id } = await params;
  return <AdminOrderDetailsLoader orderId={id} />;
}

function OrderDetailsSkeleton() {
  return (
    <div className="space-y-4 p-2 sm:p-4">
      <div className="h-9 w-64 bg-surface-secondary rounded-xl animate-pulse" />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="h-72 bg-surface-secondary rounded-2xl animate-pulse lg:col-span-8" />
        <div className="h-72 bg-surface-secondary rounded-2xl animate-pulse lg:col-span-4" />
      </div>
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
