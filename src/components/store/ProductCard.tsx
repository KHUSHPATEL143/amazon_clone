import Link from "next/link";
import { Star, Check } from "lucide-react";
import { WishlistButton } from "@/components/store/WishlistButton";
import type { ProductDTO } from "@/types";

export function ProductCard({ product }: { product: ProductDTO }) {
  const imageUrl = product.images[0] || "/images/logo.svg";
  const [whole, cents] = product.price.toFixed(2).split(".");
  const fullStars = Math.round(product.rating);

  return (
    <div className="group flex flex-col overflow-hidden rounded-sm border border-gray-200 bg-white transition-shadow hover:shadow-md">
      <Link
        href={`/products/${product._id}`}
        className="relative aspect-square overflow-hidden bg-[#F7F7F7] p-4"
      >
        <img
          src={imageUrl}
          alt={product.name}
          className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute right-2.5 top-2.5">
          <WishlistButton productId={product._id} />
        </div>
        {product.stock === 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-sm bg-[#B12704] px-2 py-0.5 text-[11px] font-semibold text-white">
            Currently unavailable
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-3.5">
        <span className="text-[11px] font-medium uppercase tracking-wide text-[#565959]">
          {product.brand}
        </span>

        <Link
          href={`/products/${product._id}`}
          className="mt-0.5 line-clamp-2 text-sm font-medium text-[#0F1111] hover:text-[#C7511F]"
        >
          {product.name}
        </Link>

        {/* Star Rating */}
        <div className="mt-1.5 flex items-center gap-1">
          <div className="flex items-center">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                className={`h-3.5 w-3.5 ${
                  star <= fullStars
                    ? "fill-[#FFA41C] text-[#FFA41C]"
                    : "fill-gray-200 text-gray-200"
                }`}
              />
            ))}
          </div>
          <span className="text-xs text-[#007185]">({product.numReviews})</span>
        </div>

        {/* Amazon Price */}
        <div className="mt-2 flex items-baseline text-[#0F1111]">
          <span className="text-xs font-medium align-top">$</span>
          <span className="text-2xl font-bold leading-none">{whole}</span>
          <span className="text-xs font-medium align-top">{cents}</span>
        </div>

        {/* Prime / COD Delivery Badge */}
        <div className="mt-1.5 flex items-center gap-1 text-xs text-[#565959]">
          <Check className="h-3.5 w-3.5 text-[#007185]" />
          <span>
            {product.price >= 100 ? (
              <strong className="text-[#0F1111]">FREE delivery</strong>
            ) : (
              "Cash on Delivery"
            )}
          </span>
        </div>

        <div className="mt-auto pt-3">
          <Link
            href={`/products/${product._id}`}
            className="block w-full rounded-full bg-[#FFD814] py-1.5 text-center text-xs font-medium text-[#0F1111] shadow-xs hover:bg-[#F7CA00]"
          >
            See options
          </Link>
        </div>
      </div>
    </div>
  );
}
