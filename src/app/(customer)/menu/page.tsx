import { getInitialMenu } from "@/lib/supabase/initial-menu";
import { MenuCatalog } from "@/components/customer/MenuCatalog";

export const metadata = {
  title: "قائمة الطعام والمأكولات | المنيو الكامل",
  description: "تصفح أشهى المشاوي، المقبلات الشامية، الحلويات الشرقية، والعصائر الطازجة واطلب مباشرة.",
};

export default async function MenuPage() {
  const catalog = await getInitialMenu();
  return <MenuCatalog categories={catalog?.categories ?? []} products={catalog?.products ?? []} initialCatalogReady={Boolean(catalog)} />;
}
