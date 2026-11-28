import { Metadata } from "next";
import { AdminPromotionsView } from "@/components/admin/AdminPromotionsView";

export const metadata: Metadata = {
  title: "إدارة أكواد الخصم والعروض الترويجية | لوحة الإدارة",
  description:
    "إدارة العروض الترويجية، أكواد الخصم، تحديد الاستهداف والقيود، ومتابعة إحصائيات التوفير.",
};

export default function AdminPromotionsPage() {
  return <AdminPromotionsView />;
}
