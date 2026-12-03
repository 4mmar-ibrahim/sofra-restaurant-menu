import { Suspense } from "react";
import { getCategoryById } from "@/lib/services/menu-service";
import { getInitialMenu } from "@/lib/supabase/initial-menu";
import { MenuCatalog } from "@/components/customer/MenuCatalog";

interface CategoryPageProps {
  params: Promise<{ category: string }>;
}

export async function generateMetadata({ params }: CategoryPageProps) {
  const { category: categoryId } = await params;
  const category = await getCategoryById(categoryId);

  if (!category) return {};

  return {
    title: `${category.name.ar} | قائمة طعام سفرة`,
    description: `استكشف أشهى أصناف قسم ${category.name.ar} واطلب مباشرة.`,
  };
}

async function CategoryContent({ params }: CategoryPageProps) {
  const { category: categoryId } = await params;
  const catalog = await getInitialMenu();

  return (
    <MenuCatalog
      categories={catalog?.categories ?? []}
      products={catalog?.products ?? []}
      initialCatalogReady={Boolean(catalog)}
      initialCategory={categoryId}
    />
  );
}

function CategorySkeleton() {
  return (
    <div className="max-w-7xl mx-auto p-6 space-y-6">
      <div className="h-8 w-48 bg-surface-secondary rounded-xl animate-pulse" />
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="h-48 bg-surface-secondary rounded-2xl animate-pulse" />
        ))}
      </div>
    </div>
  );
}

export default function CategoryPage({ params }: CategoryPageProps) {
  return (
    <Suspense fallback={<CategorySkeleton />}>
      <CategoryContent params={params} />
    </Suspense>
  );
}
