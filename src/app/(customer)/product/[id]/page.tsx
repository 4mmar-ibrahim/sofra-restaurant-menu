import { Suspense } from "react";
import type { Metadata } from "next";
import { getProductById, getCategoryById } from "@/lib/services/menu-service";
import { ProductCustomizer } from "@/components/customer/ProductCustomizer";
import { ProductClientLoader } from "@/components/customer/ProductClientLoader";
import { siteConfig } from "@/config/site";

interface ProductPageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return {
      title: "الصنف غير موجود",
    };
  }

  return {
    title: `${product.name.ar} | ${siteConfig.name}`,
    description: product.description?.ar || product.description?.en || siteConfig.description,
    openGraph: {
      title: product.name.ar,
      description: product.description?.ar || product.description?.en,
      images: product.imageUrl ? [product.imageUrl] : [],
    },
  };
}

async function ProductContent({ params }: ProductPageProps) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full">
        <ProductClientLoader id={id} />
      </div>
    );
  }

  const category = await getCategoryById(product.categoryId);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full">
      <ProductCustomizer
        product={product}
        categoryName={category?.name.ar}
        categorySlug={category?.id}
      />
    </div>
  );
}

function ProductSkeleton() {
  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 w-full">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="h-80 bg-surface-secondary rounded-3xl animate-pulse" />
        <div className="space-y-4">
          <div className="h-8 w-48 bg-surface-secondary rounded-xl animate-pulse" />
          <div className="h-5 w-32 bg-surface-secondary rounded-lg animate-pulse" />
          <div className="h-24 bg-surface-secondary rounded-2xl animate-pulse" />
        </div>
      </div>
    </div>
  );
}

export default function ProductPage({ params }: ProductPageProps) {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}
