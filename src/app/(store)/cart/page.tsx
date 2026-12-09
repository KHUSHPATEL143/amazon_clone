"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Minus, Plus, ShoppingCart, CheckCircle2 } from "lucide-react";
import { useSyncedCart } from "@/hooks/useSyncedCart";

export default function CartPage() {
  const router = useRouter();
  const { status } = useSession();
  const { items, hasHydrated, removeItem, increaseQuantity, decreaseQuantity, clearCart } =
    useSyncedCart();

  if (!hasHydrated) {
    return (
      <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8">
        <div className="h-64 animate-pulse rounded-md bg-white" />
      </div>
    );
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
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
    <div className="bg-[#EAEDED] py-6">
      <div className="mx-auto max-w-[1400px] px-4 sm:px-6 lg:px-8">
        {items.length === 0 ? (
          <div className="rounded-sm bg-white p-8 shadow-xs">
            <div className="flex flex-col items-center py-8 text-center">
              <ShoppingCart className="h-14 w-14 text-gray-300" />
              <h1 className="mt-4 text-2xl font-medium text-[#0F1111]">
                Your Amazon Cart is empty
              </h1>
              <p className="mt-1 text-sm text-[#565959]">
                Shop today&apos;s deals or browse categories to add items to your cart.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/products"
                  className="rounded-full bg-[#FFD814] px-6 py-2 text-sm font-medium text-[#0F1111] hover:bg-[#F7CA00]"
                >
                  Shop Today&apos;s Deals
                </Link>
                {status !== "authenticated" && (
                  <Link
                    href="/login?callbackUrl=/cart"
                    className="rounded-full border border-gray-300 bg-white px-6 py-2 text-sm font-medium text-[#0F1111] hover:bg-gray-50"
                  >
                    Sign in to your account
                  </Link>
                )}
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Shopping Cart Items */}
            <div className="rounded-sm bg-white p-6 shadow-xs lg:col-span-9">
              <div className="flex items-end justify-between border-b border-gray-200 pb-3">
                <div>
                  <h1 className="text-2xl font-medium text-[#0F1111]">Shopping Cart</h1>
                  <button
                    type="button"
                    onClick={clearCart}
                    className="mt-1 text-xs font-medium text-[#007185] hover:text-[#C7511F] hover:underline"
                  >
                    Deselect / clear all items
                  </button>
                </div>
                <span className="hidden text-xs text-[#565959] sm:inline">Price</span>
              </div>

              <div className="divide-y divide-gray-200">
                {items.map((item) => (
                  <div
                    key={`${item.productId}-${item.variant}`}
                    className="flex flex-col gap-4 py-5 sm:flex-row"
                  >
                    <Link
                      href={`/products/${item.productId}`}
                      className="h-28 w-28 shrink-0 overflow-hidden bg-[#F7F7F7] p-2"
                    >
                      <img
                        src={item.image || "/images/logo.svg"}
                        alt={item.name}
                        className="h-full w-full object-contain"
                      />
                    </Link>

                    <div className="flex-1">
                      <Link
                        href={`/products/${item.productId}`}
                        className="text-base font-medium text-[#0F1111] hover:text-[#C7511F]"
                      >
                        {item.name}
                      </Link>
                      <p className="mt-1 text-xs font-medium text-[#007600]">In Stock</p>
                      <p className="mt-0.5 text-xs text-[#565959]">
                        Style: <span className="font-medium text-[#0F1111]">{item.variant}</span>
                      </p>

                      <div className="mt-3 flex flex-wrap items-center gap-3">
                        <div className="inline-flex items-center rounded-full border border-[#D5D9D9] bg-[#F0F2F2] shadow-xs">
                          <button
                            type="button"
                            disabled={item.quantity <= 1}
                            onClick={() => decreaseQuantity(item.productId, item.variant)}
                            aria-label="Decrease quantity"
                            className="px-2.5 py-1 text-[#0F1111] hover:bg-gray-200 disabled:opacity-40"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-7 bg-white px-2 py-0.5 text-center text-xs font-semibold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            disabled={item.quantity >= item.stock}
                            onClick={() => increaseQuantity(item.productId, item.variant)}
                            aria-label="Increase quantity"
                            className="px-2.5 py-1 text-[#0F1111] hover:bg-gray-200 disabled:opacity-40"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-gray-300">|</span>

                        <button
                          type="button"
                          onClick={() => removeItem(item.productId, item.variant)}
                          className="text-xs font-medium text-[#007185] hover:text-[#C7511F] hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="text-lg font-bold text-[#0F1111]">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                      <p className="text-xs text-[#565959]">${item.price.toFixed(2)} each</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="border-t border-gray-200 pt-4 text-right text-lg text-[#0F1111]">
                Subtotal ({totalItems} {totalItems === 1 ? "item" : "items"}):{" "}
                <span className="font-bold">${subtotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Right: Subtotal & Proceed to Checkout Box */}
            <div className="h-fit rounded-sm bg-white p-5 shadow-xs lg:col-span-3">
              {subtotal >= 100 ? (
                <div className="mb-3 flex items-start gap-2 text-xs text-[#007600]">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>Your order qualifies for FREE Shipping!</span>
                </div>
              ) : (
                <p className="mb-3 text-xs text-[#565959]">
                  Add <span className="font-bold text-[#0F1111]">${(100 - subtotal).toFixed(2)}</span>{" "}
                  more to qualify for <span className="font-semibold text-[#007185]">FREE Shipping</span>.
                </p>
              )}

              <div className="text-base text-[#0F1111]">
                Subtotal ({totalItems} {totalItems === 1 ? "item" : "items"}):{" "}
                <span className="font-bold">${subtotal.toFixed(2)}</span>
              </div>

              <div className="mt-2 space-y-1 text-xs text-[#565959]">
                <div className="flex justify-between">
                  <span>Shipping</span>
                  <span>{shippingFee === 0 ? "FREE" : `$${shippingFee.toFixed(2)}`}</span>
                </div>
                <div className="flex justify-between font-bold text-[#0F1111]">
                  <span>Estimated Total</span>
                  <span>${total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCheckout}
                className="mt-4 w-full rounded-full bg-[#FFD814] py-2.5 text-sm font-medium text-[#0F1111] shadow-xs hover:bg-[#F7CA00]"
              >
                Proceed to checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
