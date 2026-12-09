"use client";

import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { toggleWishlistAction } from "@/actions/wishlist.actions";

interface WishlistButtonProps {
  productId: string;
  showLabel?: boolean;
}

export function WishlistButton({ productId, showLabel = false }: WishlistButtonProps) {
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useSession();
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const productIds = useWishlistStore((s) => s.productIds);
  const toggleWishlist = useWishlistStore((s) => s.toggleWishlist);
  const setProductIds = useWishlistStore((s) => s.setProductIds);

  const wishlisted = status === "authenticated" && hasHydrated && productIds.includes(productId);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (status === "loading") return;
    if (status !== "authenticated") {
      router.push(`/login?callbackUrl=${encodeURIComponent(pathname || "/")}`);
      return;
    }

    toggleWishlist(productId);
    const res = await toggleWishlistAction(productId);
    if (res.success) {
      setProductIds(res.productIds);
    }
  };

  return (
    <button
      type="button"
      onClick={handleToggle}
      aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
      className={`inline-flex items-center justify-center gap-1.5 rounded-lg border transition-colors ${
        showLabel ? "w-full px-4 py-2 text-xs font-medium" : "p-2"
      } ${
        wishlisted
          ? "border-rose-200 bg-rose-50 text-rose-600 hover:bg-rose-100"
          : "border-gray-300 bg-white text-gray-600 hover:bg-gray-50 hover:text-gray-900"
      }`}
    >
      <Heart className={`h-4 w-4 ${wishlisted ? "fill-rose-500 text-rose-500" : ""}`} />
      {showLabel && <span>{wishlisted ? "Saved in Wishlist" : "Add to List"}</span>}
    </button>
  );
}
