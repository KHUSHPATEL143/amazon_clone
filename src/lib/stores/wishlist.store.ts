"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface WishlistState {
  productIds: string[];
  hasHydrated: boolean;
  setHasHydrated: (value: boolean) => void;
  setProductIds: (productIds: string[]) => void;
  clearWishlist: () => void;
  addWishlist: (productId: string) => void;
  removeWishlist: (productId: string) => void;
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
}

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      productIds: [],
      hasHydrated: false,
      setHasHydrated: (value) => set({ hasHydrated: value }),
      setProductIds: (productIds) => set({ productIds }),
      clearWishlist: () => set({ productIds: [] }),

      addWishlist: (productId) => {
        if (!get().productIds.includes(productId)) {
          set({ productIds: [...get().productIds, productId] });
        }
      },

      removeWishlist: (productId) => {
        set({
          productIds: get().productIds.filter((id) => id !== productId),
        });
      },

      toggleWishlist: (productId) => {
        if (get().productIds.includes(productId)) {
          get().removeWishlist(productId);
        } else {
          get().addWishlist(productId);
        }
      },

      isWishlisted: (productId) => get().productIds.includes(productId),
    }),
    {
      name: "amazon-wishlist",
      partialize: (state) => ({ productIds: state.productIds }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
