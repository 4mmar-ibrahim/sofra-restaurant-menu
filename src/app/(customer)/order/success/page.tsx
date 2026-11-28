import { Suspense } from "react";
import type { Metadata } from "next";
import { OrderSuccessView } from "@/components/customer/OrderSuccessView";
import { siteConfig } from "@/config/site";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

export const metadata: Metadata = {
  title: "تم استلام الطلب بنجاح",
  description: `تم تأكيد تسجيل طلبك في ${siteConfig.name} وبدأ المطبخ في تحضيره الآن.`,
};

function SuccessFallback() {
  return (
    <div className="max-w-xl mx-auto py-20 px-4 flex flex-col items-center justify-center space-y-4 text-center">
      <LoadingSpinner size="lg" />
      <p className="text-sm text-text-secondary">جاري تأكيد بيانات الطلب...</p>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense fallback={<SuccessFallback />}>
      <OrderSuccessView />
    </Suspense>
  );
}
