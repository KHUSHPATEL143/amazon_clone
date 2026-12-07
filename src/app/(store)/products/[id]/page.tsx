import { Suspense } from "react";
import { notFound } from "next/navigation";
import { Star } from "lucide-react";
import { getProductById, listProducts } from "@/lib/services/product.service";
import { ProductDetailsClient } from "@/components/store/ProductDetailsClient";
import { BackButton } from "@/components/store/BackButton";
import { ReviewSection } from "@/components/store/ReviewSection";
import { RelatedProducts } from "@/components/store/RelatedProducts";

export const revalidate = 60;

export async function generateStaticParams() {
  try {
    const { products } = await listProducts({ limit: 8 });
    return products.map((p) => ({ id: p._id }));
  } catch {
    return [];
  }
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductById(id);

  if (!product) {
    notFound();
  }

  const mainImage = product.images[0] || "/images/logo.svg";

  return (
    <div>
      <div className="mb-6">
        <BackButton label="Back to products" />
      </div>

      <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
        {/* Product Image */}
        <div className="overflow-hidden rounded-2xl border border-gray-200 bg-gray-100">
          <img
            src={mainImage}
            alt={product.name}
            className="aspect-square w-full object-cover"
          />
        </div>

        {/* Product Info */}
        <div>
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-sky-600">
            <span>{product.category}</span>
            <span>/</span>
            <span>{product.subCategory}</span>
          </div>

          <h1 className="mt-2 text-3xl font-bold text-gray-900">{product.name}</h1>
          <p className="mt-1 text-sm text-gray-500">Brand: {product.brand}</p>

          <div className="mt-3 flex items-center gap-2">
            <div className="flex items-center gap-1">
              <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="text-sm font-semibold text-gray-900">
                {product.rating.toFixed(1)}
              </span>
            </div>
            <span className="text-sm text-gray-500">({product.numReviews} reviews)</span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span className="text-3xl font-bold text-gray-900">${product.price.toFixed(2)}</span>
            {product.stock > 0 ? (
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                In Stock ({product.stock} left)
              </span>
            ) : (
              <span className="rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-700">
                Out of Stock
              </span>
            )}
          </div>

          <p className="mt-5 text-sm leading-relaxed text-gray-600">{product.description}</p>

          <ProductDetailsClient product={product} />
        </div>
      </div>

      <Suspense
        fallback={
          <div className="mt-12 h-40 animate-pulse rounded-xl bg-gray-100" />
        }
      >
        <ReviewSection productId={product._id} />
      </Suspense>

      <Suspense
        fallback={
          <div className="mt-12 h-64 animate-pulse rounded-xl bg-gray-100" />
        }
      >
        <RelatedProducts product={product} />
      </Suspense>
    </div>
  );
}
