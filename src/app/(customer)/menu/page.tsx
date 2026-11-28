import { getCategories, getProducts } from "@/lib/services/menu-service";
import { MenuCatalog } from "@/components/customer/MenuCatalog";

export const metadata = {
  title: "قائمة الطعام والمأكولات | المنيو الكامل",
  description: "تصفح أشهى المشاوي، المقبلات الشامية، الحلويات الشرقية، والعصائر الطازجة واطلب مباشرة.",
};

export default async function MenuPage() {
  const [categories, products] = await Promise.all([
    getCategories(),
    getProducts(),
  ]);

  return <MenuCatalog categories={categories} products={products} />;
}
