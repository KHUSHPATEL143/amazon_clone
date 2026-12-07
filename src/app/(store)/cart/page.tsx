"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useSyncedCart } from "@/hooks/useSyncedCart";

export default function CartPage() {
  const router = useRouter();
  const { status } = useSession();
  const { items, hasHydrated, removeItem, increaseQuantity, decreaseQuantity, clearCart } =
    useSyncedCart();

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-xl bg-gray-100" />
      </div>
    );
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = subtotal === 0 ? 0 : subtotal >= 100 ? 0 : 10;
  const total = subtotal + shippingFee;

  const handleCheckout = () => {
    if (status === "authenticated") {
      router.push("/checkout");
    } else {
      router.push("/login?callbackUrl=/checkout");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-gray-900">Shopping Cart</h1>
        {items.length > 0 && (
          <button
            type="button"
            onClick={clearCart}
            className="text-sm font-medium text-red-600 hover:text-red-700"
          >
            Clear Cart
          </button>
        )}
      </div>

      {items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-gray-200 bg-white p-12 text-center">
          <ShoppingBag className="mx-auto h-12 w-12 text-gray-300" />
          <h2 className="mt-4 text-lg font-semibold text-gray-900">Your cart is empty</h2>
          <p className="mt-1 text-sm text-gray-500">
            Add some items from the store to get started.
          </p>
          <Link
            href="/products"
            className="mt-6 inline-block rounded-lg bg-sky-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-700"
          >
            Browse Products
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Items List */}
          <div className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={`${item.productId}-${item.variant}`}
                className="flex flex-col gap-4 rounded-xl border border-gray-200 bg-white p-4 sm:flex-row sm:items-center"
              >
                <img
                  src={item.image || "/images/logo.svg"}
                  alt={item.name}
                  className="h-20 w-20 rounded-lg object-cover bg-gray-100"
                />

                <div className="flex-1">
                  <Link
                    href={`/products/${item.productId}`}
                    className="font-semibold text-gray-900 hover:text-sky-600"
                  >
                    {item.name}
                  </Link>
                  <p className="text-xs text-gray-500">Option: {item.variant}</p>
                  <p className="mt-1 text-sm font-semibold text-gray-900">
                    ${item.price.toFixed(2)}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <div className="inline-flex items-center rounded-lg border border-gray-300">
                    <button
                      type="button"
                      disabled={item.quantity <= 1}
                      onClick={() => decreaseQuantity(item.productId, item.variant)}
                      aria-label="Decrease quantity"
                      className="p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-8 text-center text-sm font-medium">
                      {item.quantity}
                    </span>
                    <button
                      type="button"
                      disabled={item.quantity >= item.stock}
                      onClick={() => increaseQuantity(item.productId, item.variant)}
                      aria-label="Increase quantity"
                      className="p-2 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <span className="min-w-20 text-right font-semibold text-gray-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>

                  <button
                    type="button"
                    onClick={() => removeItem(item.productId, item.variant)}
                    aria-label="Remove item"
                    className="rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="h-fit rounded-xl border border-gray-200 bg-gray-50 p-6">
            <h2 className="text-lg font-bold text-gray-900">Order Summary</h2>
            <div className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between text-gray-600">
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? "Free" : `$${shippingFee.toFixed(2)}`}</span>
              </div>
              <hr className="my-3 border-gray-200" />
              <div className="flex justify-between text-base font-bold text-gray-900">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCheckout}
              className="mt-6 w-full rounded-lg bg-sky-600 py-3 text-sm font-semibold text-white hover:bg-sky-700"
            >
              Proceed to Checkout
            </button>
            <p className="mt-2 text-center text-xs text-gray-500">
              Payment method: Cash on Delivery
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
