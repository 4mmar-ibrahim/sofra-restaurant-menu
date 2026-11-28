import type { Metadata } from "next";
import { AdminLoginView } from "@/components/admin/AdminLoginView";

export const metadata: Metadata = {
  title: "تسجيل دخول لوحة الإدارة | سفرة | Sofra",
  description: "بوابة تسجيل الدخول الآمنة للوحة إدارة وتحكم مطعم سفرة.",
};

export default function AdminLoginPage() {
  return <AdminLoginView />;
}
