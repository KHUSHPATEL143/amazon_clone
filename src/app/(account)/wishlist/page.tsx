"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Trash2, Heart } from "lucide-react";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { removeWishlistAction } from "@/actions/wishlist.actions";
import type { ProductDTO } from "@/types";

export default function WishlistPage() {
  const hasHydrated = useWishlistStore((s) => s.hasHydrated);
  const productIds = useWishlistStore((s) => s.productIds);
  const removeWishlist = useWishlistStore((s) => s.removeWishlist);
  const setProductIds = useWishlistStore((s) => s.setProductIds);

  const handleRemove = async (productId: string) => {
    removeWishlist(productId);
    const res = await removeWishlistAction(productId);
    if (res.success) {
      setProductIds(res.productIds);
    }
  };

  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hasHydrated) return;
    if (productIds.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    Promise.all(
      productIds.map((id) =>
        fetch(`/api/products/${id}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((d) => d?.product ?? null)
          .catch(() => null)
      )
    ).then((results) => {
      if (!active) return;
      setProducts(results.filter(Boolean));
      setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [hasHydrated, productIds]);

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-900">My Wishlist</h1>

      {!hasHydrated || loading ? (
        <div className="mt-6 h-40 animate-pulse rounded-xl bg-gray-100" />
      ) : products.length === 0 ? (
        <div className="mt-6 rounded-xl border border-gray-200 bg-white p-10 text-center">
          <Heart className="mx-auto h-10 w-10 text-gray-300" />
          <p className="mt-3 text-base font-medium text-gray-900">Your wishlist is empty</p>
          <Link
            href="/products"
            className="mt-4 inline-block rounded-lg bg-sky-600 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700"
          >
            Discover Products
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {products.map((product) => (
            <div
              key={product._id}
              className="flex items-center gap-4 rounded-xl border border-gray-200 bg-white p-4"
            >
              <img
                src={product.images[0] || "/images/logo.svg"}
                alt={product.name}
                className="h-20 w-20 rounded-lg object-cover bg-gray-100"
              />
              <div className="flex-1">
                <Link
                  href={`/products/${product._id}`}
                  className="font-semibold text-gray-900 hover:text-sky-600"
                >
                  {product.name}
                </Link>
                <p className="mt-1 text-sm font-bold text-gray-900">
                  ${product.price.toFixed(2)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleRemove(product._id)}
                aria-label="Remove from wishlist"
                className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
