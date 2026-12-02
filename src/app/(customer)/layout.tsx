import { Suspense, type ReactNode } from "react";
import { connection } from "next/server";
import { PublicSettingsProvider } from "@/lib/context/public-settings";
import { getStorefrontSettings } from "@/lib/supabase/storefront-settings";
import { CustomerHeader } from "@/components/customer/CustomerHeader";
import { CustomerFooter } from "@/components/customer/CustomerFooter";
import { MobileBottomNav } from "@/components/customer/MobileBottomNav";
import { PlatformSplashScreen } from "@/components/customer/PlatformSplashScreen";
import { MenuSearchProvider } from "@/lib/context/menu-search";
import { CartProvider } from "@/lib/context/cart-context";
import { ToastProvider } from "@/components/ui";

async function CustomerStorefront({ children }: { children: ReactNode }) {
  await connection();
  const settings = await getStorefrontSettings();

  return (
    <PublicSettingsProvider initial={settings}>
      <CartProvider>
        <ToastProvider>
          <PlatformSplashScreen />
          <MenuSearchProvider>
            <CustomerHeader />
            <main id="main-content" className="customer-menu-paper flex-1 flex flex-col pb-20 md:pb-0">
              {children}
            </main>
          </MenuSearchProvider>
          <CustomerFooter />
          <Suspense fallback={null}><MobileBottomNav /></Suspense>
        </ToastProvider>
      </CartProvider>
    </PublicSettingsProvider>
  );
}

export default function CustomerLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div role="status" className="min-h-dvh bg-neutral-100 dark:bg-neutral-950"><span className="sr-only">جاري تحميل المنيو…</span></div>}>
      <CustomerStorefront>{children}</CustomerStorefront>
    </Suspense>
  );
}
