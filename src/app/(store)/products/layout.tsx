import { Suspense } from "react";
import { getFilterOptions } from "@/lib/services/product.service";
import { ProductFiltersSidebar } from "@/components/store/ProductFiltersSidebar";
import { ProductsLayoutShell } from "@/components/store/ProductsLayoutShell";

export default async function ProductsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  let categories: Awaited<ReturnType<typeof getFilterOptions>>["categories"] = [];
  let brands: Awaited<ReturnType<typeof getFilterOptions>>["brands"] = [];

  try {
    const opts = await getFilterOptions();
    categories = opts.categories;
    brands = opts.brands;
  } catch (err) {
    if (process.env.NEXT_PHASE !== "phase-production-build") {
      throw err;
    }
  }

  return (
    <ProductsLayoutShell
      sidebar={
        <Suspense fallback={<div className="h-64 animate-pulse rounded-xl bg-gray-100" />}>
          <ProductFiltersSidebar categories={categories} brands={brands} />
        </Suspense>
      }
    >
      {children}
    </ProductsLayoutShell>
  );
}
