"use client";

import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";

interface WishlistButtonProps {
  productId: string;
  showLabel?: boolean;
}

export function WishlistButton({ productId, showLabel = false }: WishlistButtonProps) {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const productIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);

  const wishlisted = hasHydrated && productIds.includes(productId);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleWishlist(productId);
      }}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border transition-colors ${
        showLabel ? "px-4 py-2.5 text-sm font-medium" : "p-2"
      } ${
        wishlisted
          ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
          : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
      {showLabel && <span>{wishlisted ? "Saved" : "Wishlist"}</span>}
    </button>
  );
}
