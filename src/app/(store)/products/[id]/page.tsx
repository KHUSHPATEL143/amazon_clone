import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Star, ShieldCheck, Truck } from "lucide-react";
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
  const [whole, cents] = product.price.toFixed(2).split(".");
  const fullStars = Math.round(product.rating);

  return (
    <div className="bg-white">
      <div className="mx-auto max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-4 flex items-center justify-between">
          <BackButton label="Back to results" />
          <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#565959]">
            <Link href={`/categories/${product.category}`} className="capitalize hover:text-[#C7511F] hover:underline">
              {product.category}
            </Link>
            <span>›</span>
            <Link
              href={`/categories/${product.category}/${product.subCategory}`}
              className="capitalize hover:text-[#C7511F] hover:underline"
            >
              {product.subCategory}
            </Link>
          </div>
        </div>

        {/* Classic Amazon 3-Column Product Layout */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Product Image */}
          <div className="lg:col-span-5">
            <div className="overflow-hidden rounded-lg border border-gray-200 bg-[#F7F7F7] p-6">
              <img
                src={mainImage}
                alt={product.name}
                className="aspect-square w-full object-contain"
              />
            </div>
          </div>

          {/* Middle: Product Details */}
          <div className="lg:col-span-4">
            <Link
              href={`/products?brand=${encodeURIComponent(product.brand)}`}
              className="text-xs font-medium text-[#007185] hover:text-[#C7511F] hover:underline"
            >
              Visit the {product.brand} Store
            </Link>

            <h1 className="mt-1 text-2xl font-medium text-[#0F1111]">{product.name}</h1>

            <div className="mt-2 flex items-center gap-2 border-b border-gray-200 pb-3">
              <span className="text-sm font-medium text-[#0F1111]">{product.rating.toFixed(1)}</span>
              <div className="flex items-center">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`h-4 w-4 ${
                      star <= fullStars
                        ? "fill-[#FFA41C] text-[#FFA41C]"
                        : "fill-gray-200 text-gray-200"
                    }`}
                  />
                ))}
              </div>
              <span className="text-xs text-[#007185]">{product.numReviews} ratings</span>
            </div>

            <div className="mt-4 flex items-baseline text-[#0F1111]">
              <span className="text-sm font-medium align-top">$</span>
              <span className="text-3xl font-medium leading-none">{whole}</span>
              <span className="text-sm font-medium align-top">{cents}</span>
            </div>

            <p className="mt-1 text-xs text-[#565959]">
              FREE Returns · Inclusive of all taxes
            </p>

            <div className="mt-5 border-t border-gray-200 pt-4">
              <h2 className="text-sm font-bold text-[#0F1111]">About this item</h2>
              <p className="mt-2 text-sm leading-relaxed text-[#0F1111]">
                {product.description}
              </p>
            </div>
          </div>

          {/* Right: Amazon Buy Box */}
          <div className="lg:col-span-3">
            <div className="rounded-lg border border-gray-300 bg-white p-4 shadow-xs">
              <div className="flex items-baseline text-[#0F1111]">
                <span className="text-xs font-medium align-top">$</span>
                <span className="text-2xl font-medium leading-none">{whole}</span>
                <span className="text-xs font-medium align-top">{cents}</span>
              </div>

              <div className="mt-2 flex items-start gap-1.5 text-xs text-[#565959]">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-[#007185]" />
                <span>
                  {product.price >= 100 ? (
                    <>
                      <span className="font-semibold text-[#007185]">FREE delivery</span> on this item
                    </>
                  ) : (
                    <>Flat $10 delivery (Free over $100)</>
                  )}
                </span>
              </div>

              <div className="mt-3">
                {product.stock > 0 ? (
                  <p className="text-base font-medium text-[#007600]">
                    In Stock ({product.stock} left)
                  </p>
                ) : (
                  <p className="text-base font-medium text-[#B12704]">Currently unavailable.</p>
                )}
              </div>

              <div className="mt-4">
                <ProductDetailsClient product={product} />
              </div>

              <div className="mt-4 space-y-1 border-t border-gray-200 pt-3 text-[11px] text-[#565959]">
                <div className="flex justify-between">
                  <span>Ships from</span>
                  <span className="text-[#0F1111]">Amazon.clone</span>
                </div>
                <div className="flex justify-between">
                  <span>Sold by</span>
                  <span className="text-[#0F1111]">{product.brand}</span>
                </div>
                <div className="flex items-center gap-1 pt-1 text-[#007185]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  <span>7-Day Return Policy</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <Suspense
          fallback={<div className="mt-12 h-40 animate-pulse rounded-xl bg-gray-100" />}
        >
          <ReviewSection productId={product._id} />
        </Suspense>

        <Suspense
          fallback={<div className="mt-12 h-64 animate-pulse rounded-xl bg-gray-100" />}
        >
          <RelatedProducts product={product} />
        </Suspense>
      </div>
    </div>
  );
}
