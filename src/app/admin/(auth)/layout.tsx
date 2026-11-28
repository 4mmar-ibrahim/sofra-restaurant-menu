import React from "react";
import { ToastProvider } from "@/components/ui/toast";

export default function AdminAuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <ToastProvider>
      <div
        className="admin-scope min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-100 via-slate-50 to-slate-200 dark:from-[#061120] dark:via-[#09182f] dark:to-[#040b15] text-slate-900 dark:text-slate-100 relative overflow-hidden"
        dir="rtl"
      >
        {/* Subtle decorative glow */}
        <div
          className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#18b2ca]/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />
        <div
          className="absolute -bottom-32 -right-32 w-96 h-96 rounded-full bg-[#ff7a00]/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        <div className="w-full max-w-md relative z-10">{children}</div>
      </div>
    </ToastProvider>
  );
}
