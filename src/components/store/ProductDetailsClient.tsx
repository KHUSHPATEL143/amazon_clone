"use client";

import { useState } from "react";
import { ShoppingBag, Check, Minus, Plus } from "lucide-react";
import { useSyncedCart } from "@/hooks/useSyncedCart";
import { WishlistButton } from "@/components/store/WishlistButton";
import type { ProductDTO } from "@/types";

export function ProductDetailsClient({ product }: { product: ProductDTO }) {
  const variants = product.variants.length > 0 ? product.variants : ["Standard"];
  const [selectedVariant, setSelectedVariant] = useState(variants[0]);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const { addItem } = useSyncedCart();
  const isOutOfStock = product.stock <= 0;

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addItem(
      {
        productId: product._id,
        name: product.name,
        price: product.price,
        image: product.images[0] || "/images/logo.svg",
        variant: selectedVariant,
        stock: product.stock,
      },
      quantity
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div className="mt-6 space-y-5">
      {/* Variant Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Select Option</label>
        <div className="mt-2 flex flex-wrap gap-2">
          {variants.map((variant) => (
            <button
              key={variant}
              type="button"
              onClick={() => setSelectedVariant(variant)}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors ${
                selectedVariant === variant
                  ? "border-sky-600 bg-sky-50 text-sky-700"
                  : "border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
              }`}
            >
              {variant}
            </button>
          ))}
        </div>
      </div>

      {/* Quantity Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-700">Quantity</label>
        <div className="mt-2 inline-flex items-center rounded-lg border border-gray-300">
          <button
            type="button"
            disabled={isOutOfStock || quantity <= 1}
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="p-2.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span className="min-w-10 text-center text-sm font-semibold">{quantity}</span>
          <button
            type="button"
            disabled={isOutOfStock || quantity >= product.stock}
            onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
            aria-label="Increase quantity"
            className="p-2.5 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="button"
          disabled={isOutOfStock}
          onClick={handleAddToCart}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-lg bg-sky-600 px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-sky-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" />
              Added to Cart
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              {isOutOfStock ? "Out of Stock" : "Add to Cart"}
            </>
          )}
        </button>

        <WishlistButton productId={product._id} showLabel />
      </div>
    </div>
  );
}
