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
        className="min-h-dvh flex items-center justify-center p-4 sm:p-6 bg-[#0d0e13] text-stone-100 relative overflow-hidden"
        dir="rtl"
      >
        {/* Ambient flame & gold backdrop glow */}
        <div
          className="pointer-events-none absolute -top-36 -right-32 size-[28rem] rounded-full bg-amber-500/18 blur-[110px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-40 -left-32 size-[30rem] rounded-full bg-red-600/20 blur-[120px]"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(245,179,1,0.08),transparent_55%)]"
          aria-hidden="true"
        />

        <div className="w-full max-w-[420px] relative z-10">{children}</div>
      </div>
    </ToastProvider>
  );
}
