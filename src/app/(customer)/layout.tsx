import { PublicSettingsProvider } from "@/lib/context/public-settings";
import React, { Suspense } from "react";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { CustomerFooter } from "@/components/customer/CustomerFooter";
import { MobileBottomNav } from "@/components/customer/MobileBottomNav";
import { PlatformSplashScreen } from "@/components/customer/PlatformSplashScreen";
import { CartProvider } from "@/lib/context/cart-context";
import { ToastProvider } from "@/components/ui";

export default function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <CartProvider>
      <ToastProvider>
        <PublicSettingsProvider>
        <div className="customer-scope min-h-screen flex flex-col bg-background text-text-primary antialiased">
          <PlatformSplashScreen />
          <CustomerHeader />
          <main id="main-content" className="flex-1 flex flex-col pb-20 md:pb-0">
            {children}
          </main>
          <CustomerFooter />
          <Suspense fallback={null}><MobileBottomNav /></Suspense>
        </div>
        </PublicSettingsProvider>
      </ToastProvider>
    </CartProvider>
  );
}
