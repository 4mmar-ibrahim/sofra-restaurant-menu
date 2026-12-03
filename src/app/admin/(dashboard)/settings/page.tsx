import Link from "next/link";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";
import { Card } from "@/components/ui/card";
import { Settings, Palette, Printer, Globe, ArrowLeft, KeyRound } from "lucide-react";

export default function AdminSettingsHubPage() {
  const sections = [
    {
      title: "تغيير كلمة المرور",
      description: "تغيير كلمة مرور حساب الإدارة الحالي.",
      href: "/admin/settings/account",
      icon: KeyRound,
    },
    {
      title: "الإعدادات العامة (General)",
      description: "اسم المطعم، أرقام التواصل والواتساب، نسبة ضريبة القيمة المضافة، والعملة الافتراضية.",
      href: "/admin/settings/general",
      icon: Settings,
    },
    {
      title: "الهوية والمظهر (Themes & Branding)",
      description: "الألوان الأساسية للمنيو، شعار المطعم، وتفضيلات المظهر المضيء والليلي.",
      href: "/admin/settings/themes",
      icon: Palette,
    },
    {
      title: "تخصيص الفاتورة (Receipt Settings)",
      description: "الرقم الضريبي للمنشأة، الترويسة والرسالة الترحيبية أسفل الفاتورة، ورمز QR.",
      href: "/admin/settings/receipt",
      icon: Printer,
    },
    {
      title: "اللغات والمحاذاة (Localization)",
      description: "اللغة الافتراضية للعميل، تفعيل التبديل بين اللغات، والأرقام اللاتينية/العربية.",
      href: "/admin/settings/localization",
      icon: Globe,
    },
  ];

  return (
    <div className="space-y-6">
      <AdminPageHeader
        title="إعدادات نظام المطعم (System Settings)"
        description="تخصيص كامل لمعلومات المتجر، الفواتير، الهوية البصرية، وقواعد التشغيل."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sections.map((sec) => {
          const Icon = sec.icon;
          return (
            <Link key={sec.href} href={sec.href} className="group">
              <Card className="p-6 h-full border-stone-200 dark:border-stone-800 hover:border-amber-500 hover:shadow-sm transition-all flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center group-hover:scale-105 transition-transform">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-bold text-stone-900 dark:text-stone-100 text-sm group-hover:text-amber-600 transition-colors">
                    {sec.title}
                  </h3>
                  <p className="text-xs text-stone-500 leading-relaxed">
                    {sec.description}
                  </p>
                </div>

                <div className="flex items-center gap-1 text-xs font-semibold text-amber-600 pt-2 border-t border-stone-100 dark:border-stone-800">
                  <span>فتح التعديل</span>
                  <ArrowLeft className="w-3.5 h-3.5" />
                </div>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
