import Link from "next/link";
import { listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function CategorySlugPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const category = slug[0] ? decodeURIComponent(slug[0]).toLowerCase() : undefined;
  const subCategory = slug[1] ? decodeURIComponent(slug[1]).toLowerCase() : undefined;

  const { products } = await listProducts({
    category,
    subCategory,
    limit: 24,
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <nav className="mb-4 flex items-center gap-2 text-sm text-gray-500">
        <Link href="/categories" className="hover:text-gray-900">
          Categories
        </Link>
        {category && (
          <>
            <span>/</span>
            <Link href={`/categories/${category}`} className="capitalize hover:text-gray-900">
              {category}
            </Link>
          </>
        )}
        {subCategory && (
          <>
            <span>/</span>
            <span className="capitalize font-medium text-gray-900">{subCategory}</span>
          </>
        )}
      </nav>

      <h1 className="text-3xl font-bold capitalize text-gray-900">
        {subCategory ? `${category} — ${subCategory}` : category}
      </h1>

      {products.length === 0 ? (
        <div className="mt-8 rounded-xl border border-gray-200 bg-white p-12 text-center">
          <p className="text-base font-medium text-gray-900">No products in this category yet.</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
          >
            Browse All Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
