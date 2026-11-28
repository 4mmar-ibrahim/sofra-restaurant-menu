import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutView } from "@/components/customer/CheckoutView";
import { siteConfig } from "@/config/site";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export const metadata: Metadata = {
  title: "إتمام الطلب والدفع",
  description: `إتمام طلبك المباشر في ${siteConfig.name} بدون الحاجة لإنشاء حساب.`,
};

function CheckoutFallback() {
  return (
    <div className="max-w-4xl mx-auto py-20 px-4 flex flex-col items-center justify-center space-y-4">
      <LoadingSpinner size="lg" />
      <p className="text-sm text-text-secondary">جاري تجهيز بيانات إتمام الطلب...</p>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense fallback={<CheckoutFallback />}>
      <CheckoutView />
    </Suspense>
  );
}
