import { Suspense } from "react";
import type { Metadata } from "next";
import { getOrderByNumber } from "@/lib/services/order-service";
import { DigitalReceiptView } from "@/components/customer/DigitalReceiptView";
import { siteConfig } from "@/config/site";

interface ReceiptPageProps {
  params: Promise<{ orderNumber: string }>;
}

export async function generateMetadata({
  params,
}: ReceiptPageProps): Promise<Metadata> {
  const { orderNumber } = await params;
  return {
    title: `فاتورة الطلب ${orderNumber}`,
    description: `الفاتورة الإلكترونية المبسطة للطلب ${orderNumber} الصادرة من ${siteConfig.name}.`,
  };
}

async function ReceiptContent({ params }: ReceiptPageProps) {
  const { orderNumber } = await params;
  const order = await getOrderByNumber(orderNumber);

  return <DigitalReceiptView initialOrder={order ?? null} orderNumber={orderNumber} />;
}

function ReceiptSkeleton() {
  return (
    <div className="max-w-md mx-auto p-6 space-y-4 text-center">
      <div className="w-16 h-16 rounded-full bg-surface-secondary mx-auto animate-pulse" />
      <div className="h-6 w-48 bg-surface-secondary rounded-lg mx-auto animate-pulse" />
      <div className="h-4 w-32 bg-surface-secondary rounded-lg mx-auto animate-pulse" />
      <div className="h-40 bg-surface-secondary rounded-2xl animate-pulse mt-4" />
    </div>
  );
}

export default function ReceiptPage({ params }: ReceiptPageProps) {
  return (
    <Suspense fallback={<ReceiptSkeleton />}>
      <ReceiptContent params={params} />
    </Suspense>
  );
}
