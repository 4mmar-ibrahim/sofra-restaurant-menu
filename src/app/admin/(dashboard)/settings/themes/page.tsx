import { Metadata } from "next";
import { AdminThemeStudioView } from "@/components/admin/AdminThemeStudioView";

export const metadata: Metadata = {
  title: "استوديو تخصيص الثيمات والمظهر | لوحة الإدارة",
  description: "تخصيص كامل مظهر وألوان قائمة الطعام الرقمية، ثيمات بصرية جاهزة، ومحدد ألوان مخصص مع معاينة حية متعددة الأجهزة.",
};

export default function AdminThemesSettingsPage() {
  return <AdminThemeStudioView />;
}
