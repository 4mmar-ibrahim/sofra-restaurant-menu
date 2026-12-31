import type { Metadata, Viewport } from "next";
import { siteConfig } from "@/config/site";
import { ThemeInitializer } from "@/components/ThemeInitializer";
import { GlobalConfirmationDialog } from "@/components/ui/global-confirmation-dialog";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.shortName}`,
  },
  description: siteConfig.description,
  manifest: "/manifest.webmanifest",
  icons: { icon: "/site-icon?v=1" },
};

export const viewport: Viewport = {
  themeColor: "#d97706",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="ar"
      dir="rtl"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col font-sans selection:bg-primary-subtle selection:text-primary">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:right-4 focus:z-50 focus:px-4 focus:py-2.5 focus:bg-primary focus:text-primary-foreground focus:rounded-xl focus:shadow-elevated focus:font-bold focus:text-xs"
        >
          الانتقال مباشرة إلى المحتوى الرئيسي
        </a>
        <ThemeInitializer />
        <GlobalConfirmationDialog />
        {children}
      </body>
    </html>
  );
}
