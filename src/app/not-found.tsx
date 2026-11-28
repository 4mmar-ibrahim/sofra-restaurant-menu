import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { CustomerFooter } from "@/components/customer/CustomerFooter";
import { NotFoundContent } from "@/components/common/NotFoundContent";
import { CartProvider } from "@/lib/context/cart-context";
import { ToastProvider } from "@/components/ui";

export default function GlobalNotFound() {
  return (
    <CartProvider>
      <ToastProvider>
        <div className="min-h-screen flex flex-col bg-background text-text-primary antialiased">
          <CustomerHeader />
          <main className="flex-1 flex items-center justify-center">
            <NotFoundContent />
          </main>
          <CustomerFooter />
        </div>
      </ToastProvider>
    </CartProvider>
  );
}
