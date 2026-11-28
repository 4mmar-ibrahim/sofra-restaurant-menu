import type { Metadata } from "next";
import { CartView } from "@/components/customer/CartView";
import { siteConfig } from "@/config/site";

export const metadata: Metadata = {
  title: "سلة الطلبات",
  description: `راجع محتويات سلة التسوق الخاصة بك في ${siteConfig.name} قبل الانتقال إلى الدفع وتأكيد الطلب.`,
};

export default function CartPage() {
  return <CartView />;
}
