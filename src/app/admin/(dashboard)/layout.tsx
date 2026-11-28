import React, { Suspense } from "react";
import { AdminShell } from "@/features/admin/shell";
import { ToastProvider } from "@/components/ui/toast";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <Suspense fallback={null}><AdminShell>{children}</AdminShell></Suspense>
    </ToastProvider>
  );
}
