import { Suspense } from "react";
import type { Metadata } from "next";
import { getOrderByNumber } from "@/lib/services/order-service";
import { OrderTrackerView } from "@/components/customer/OrderTrackerView";
import { siteConfig } from "@/config/site";

interface OrderTrackingPageProps {
  params: Promise<{ orderNumber: string }>;
}

export async function generateMetadata({
  params,
}: OrderTrackingPageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  return {
    title: `متابعة الطلب ${orderNumber}`,
    description: `تابع حالة تحضير وتسليم طلبك رقم ${orderNumber} مباشرة في ${siteConfig.name}.`,
  };
}

async function OrderTrackingContent({ params }: OrderTrackingPageProps) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber);

  return <OrderTrackerView initialOrder={order ?? null} orderNumber={orderNumber} />;
}

function OrderTrackingSkeleton() {
  return (
    <div className="max-w-xl mx-auto p-6 space-y-4 text-center">
      <div className="w-16 h-16 rounded-full bg-surface-secondary mx-auto animate-pulse" />
      <div className="h-6 w-48 bg-surface-secondary rounded-lg mx-auto animate-pulse" />
      <div className="h-4 w-32 bg-surface-secondary rounded-lg mx-auto animate-pulse" />
      <div className="h-64 bg-surface-secondary rounded-2xl animate-pulse mt-4" />
    </div>
  );
}

export default function OrderTrackingPage({
  params,
}: OrderTrackingPageProps) {
  return (
    <Suspense fallback={<OrderTrackingSkeleton />}>
      <OrderTrackingContent params={params} />
    </Suspense>
  );
}
