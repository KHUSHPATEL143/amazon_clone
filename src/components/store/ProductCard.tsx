import Link from "next/link";
import { Star } from "lucide-react";
import { WishlistButton } from "@/components/store/WishlistButton";
import type { ProductDTO } from "@/types";

export function ProductCard({ product }: { product: ProductDTO }) {
  const imageUrl = product.images[0] || "/images/logo.svg";

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition-shadow hover:shadow-md">
      <Link href={`/products/${product._id}`} className="relative aspect-[4/3] overflow-hidden bg-gray-100">
        <img
          src={imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute right-2.5 top-2.5">
          <WishlistButton productId={product._id} />
        </div>
        {product.stock === 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-md bg-gray-900/80 px-2 py-0.5 text-xs font-medium text-white">
            Out of Stock
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center justify-between text-xs text-gray-500">
          <span className="capitalize">{product.category}</span>
          <span>{product.brand}</span>
        </div>

        <Link
          href={`/products/${product._id}`}
          className="mt-1 line-clamp-1 text-base font-semibold text-gray-900 hover:text-sky-600"
        >
          {product.name}
        </Link>

        <div className="mt-1.5 flex items-center gap-1 text-xs text-gray-600">
          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
          <span className="font-medium text-gray-800">{product.rating.toFixed(1)}</span>
          <span>({product.numReviews})</span>
        </div>

        <div className="mt-auto flex items-center justify-between pt-4">
          <span className="text-lg font-bold text-gray-900">${product.price.toFixed(2)}</span>
          <Link
            href={`/products/${product._id}`}
            className="rounded-lg bg-gray-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-sky-600"
          >
            View
          </Link>
        </div>
      </div>
    </div>
  );
}
