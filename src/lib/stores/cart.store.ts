"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { CartItemDTO } from "@/types";

interface CartState {
  items: CartItemDTO[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setItems: (items: CartItemDTO[]) => void;
  addItem: (item: Omit<CartItemDTO, "quantity">, quantity?: number) => void;
  removeItem: (productId: string, variant: string) => void;
  increaseQuantity: (productId: string, variant: string) => void;
  decreaseQuantity: (productId: string, variant: string) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      setItems: (items) => set({ items }),

      addItem: (newItem, quantity = 1) => {
        const items = get().items;
        const maxStock = Math.max(0, newItem.stock);
        if (maxStock === 0) return;

        const existingIndex = items.findIndex(
          (i) => i.productId === newItem.productId && i.variant === newItem.variant
        );

        if (existingIndex > -1) {
          const updated = [...items];
          const current = updated[existingIndex];
          const nextQty = Math.min(current.quantity + quantity, maxStock);
          updated[existingIndex] = { ...current, quantity: nextQty, stock: maxStock };
          set({ items: updated });
        } else {
          const nextQty = Math.min(Math.max(1, quantity), maxStock);
          set({
            items: [...items, { ...newItem, quantity: nextQty }],
          });
        }
      },

      removeItem: (productId, variant) => {
        set({
          items: get().items.filter(
            (i) => !(i.productId === productId && i.variant === variant)
          ),
        });
      },

      increaseQuantity: (productId, variant) => {
        set({
          items: get().items.map((item) => {
            if (item.productId === productId && item.variant === variant) {
              return {
                ...item,
                quantity: Math.min(item.quantity + 1, item.stock),
              };
            }
            return item;
          }),
        });
      },

      decreaseQuantity: (productId, variant) => {
        set({
          items: get().items.map((item) => {
            if (item.productId === productId && item.variant === variant) {
              return {
                ...item,
                quantity: Math.max(1, item.quantity - 1),
              };
            }
            return item;
          }),
        });
      },

      clearCart: () => set({ items: [] }),
    }),
    {
      name: "shopnext-cart",
      partialize: (state) => ({ items: state.items }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
