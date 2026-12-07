"use client";

import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { saveCartAction } from "@/actions/cart.actions";
import type { CartItemDTO } from "@/types";

export function useSyncedCart() {
  const { status } = useSession();
  const store = useCartStore();

  const persistIfLoggedIn = (nextItems: CartItemDTO[]) => {
    if (status === "authenticated") {
      saveCartAction(
        nextItems.map((i) => ({
          productId: i.productId,
          variant: i.variant,
          quantity: i.quantity,
        }))
      );
    }
  };

  const addItem = (item: Omit<CartItemDTO, "quantity">, quantity = 1) => {
    store.addItem(item, quantity);
    persistIfLoggedIn(useCartStore.getState().items);
  };

  const removeItem = (productId: string, variant: string) => {
    store.removeItem(productId, variant);
    persistIfLoggedIn(useCartStore.getState().items);
  };

  const increaseQuantity = (productId: string, variant: string) => {
    store.increaseQuantity(productId, variant);
    persistIfLoggedIn(useCartStore.getState().items);
  };

  const decreaseQuantity = (productId: string, variant: string) => {
    store.decreaseQuantity(productId, variant);
    persistIfLoggedIn(useCartStore.getState().items);
  };

  const clearCart = () => {
    store.clearCart();
    persistIfLoggedIn([]);
  };

  return {
    items: store.items,
    hasHydrated: store.hasHydrated,
    addItem,
    removeItem,
    increaseQuantity,
    decreaseQuantity,
    clearCart,
  };
}
