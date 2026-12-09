"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ShoppingCart, Check, Minus, Plus, Lock, Zap } from "lucide-react";
import { useSyncedCart } from "@/hooks/useSyncedCart";
import { WishlistButton } from "@/components/store/WishlistButton";
import type { ProductDTO } from "@/types";

export function ProductDetailsClient({ product }: { product: ProductDTO }) {
  const router = useRouter();
  const pathname = usePathname();
  const { status } = useSession();

  const variants = product.variants.length > 0 ? product.variants : ["Standard"];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const { addItem } = useSyncedCart();
  const isOutOfStock = product.stock <= 0;

  const requireAuthOrRun = (action: () => void) => {
    if (isOutOfStock || status === "loading") return;
    if (status !== "authenticated") {
      router.push(`/login?callbackUrl=${encodeURIComponent(pathname || `/products/${product._id}`)}`);
      return;
    }
    action();
  };

  const buildCartItem = () => ({
    productId: product._id,
    name: product.name,
    price: product.price,
    image: product.images[0] || "/images/logo.svg",
    variant: selectedVariant,
    stock: product.stock,
  });

  const handleAddToCart = () => {
    requireAuthOrRun(() => {
      addItem(buildCartItem(), quantity);
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    });
  };

  const handleBuyNow = () => {
    requireAuthOrRun(() => {
      addItem(buildCartItem(), quantity);
      router.push("/checkout");
    });
  };

  return (
    <div className="space-y-4">
      {/* Variant Selector */}
      <div>
        <label className="block text-xs font-bold text-[#0F1111]">
          Style / Option: <span className="font-normal text-[#565959]">{selectedVariant}</span>
        </label>
        <div className="mt-1.5 flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button
              key={variant}
              type="button"
              onClick={() => setSelectedVariant(variant)}
              className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedVariant === variant
                  ? "border-[#E77600] bg-[#FEF8F2] font-bold text-[#0F1111] ring-1 ring-[#E77600]"
                  : "border-gray-300 bg-white text-[#0F1111] hover:bg-gray-50"
              }`}
            >
              {variant}
            </button>
          ))}
        </div>
      </div>

      {/* Quantity Selector */}
      <div>
        <label className="block text-xs font-bold text-[#0F1111]">Quantity</label>
        <div className="mt-1.5 inline-flex items-center rounded-md border border-gray-300 bg-[#F0F2F2]">
          <button
            type="button"
            disabled={isOutOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="p-2 text-[#0F1111] hover:bg-gray-200 disabled:opacity-40"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <span className="min-w-9 bg-white py-1.5 text-center text-xs font-semibold">
            {quantity}
          </span>
          <button
            type="button"
            disabled={isOutOfStock || quantity >= product.stock}
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            aria-label="Increase quantity"
            className="p-2 text-[#0F1111] hover:bg-gray-200 disabled:opacity-40"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Amazon Buy Box Buttons */}
      <div className="space-y-2.5 pt-1">
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFD814] px-5 py-2.5 text-sm font-medium text-[#0F1111] shadow-xs transition-colors hover:bg-[#F7CA00] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
        >
          {added ? (
            <>
              <Check className="h-4 w-4 text-[#007600]" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingCart className="h-4 w-4" />
              {isOutOfStock ? "Currently unavailable" : "Add to Cart"}
            </>
          )}
        </button>

        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleBuyNow}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#FFA41C] px-5 py-2.5 text-sm font-medium text-[#0F1111] shadow-xs transition-colors hover:bg-[#FA8900] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
        >
          <Zap className="h-4 w-4" />
          Buy Now
        </button>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-[#565959]">
        <Lock className="h-3.5 w-3.5" />
        <span>Secure transaction · Cash on Delivery</span>
      </div>

      <div className="border-t border-gray-200 pt-3">
        <WishlistButton productId={product._id} showLabel />
      </div>
    </div>
  );
}
