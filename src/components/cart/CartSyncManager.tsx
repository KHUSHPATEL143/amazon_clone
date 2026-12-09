"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { useWishlistStore } from "@/lib/stores/wishlist.store";
import { syncCartOnLoginAction } from "@/actions/cart.actions";
import { getWishlistAction } from "@/actions/wishlist.actions";

export function CartSyncManager() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const items = useCartStore((s) => s.items);
  const setItems = useCartStore((s) => s.setItems);
  const setWishlistIds = useWishlistStore((s) => s.setProductIds);
  const clearWishlist = useWishlistStore((s) => s.clearWishlist);

  const syncedUserIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!hasHydrated) return;

    const userId = session?.user?.id;
    if (status === "authenticated" && userId) {
      if (syncedUserIdRef.current === userId) return;
      syncedUserIdRef.current = userId;

      const localPayload = items.map((i) => ({
        productId: i.productId,
        variant: i.variant,
        quantity: i.quantity,
      }));

      syncCartOnLoginAction(localPayload).then((res) => {
        if (res.success) {
          setItems(res.items);
        }
      });

      getWishlistAction().then((res) => {
        if (res.success) {
          setWishlistIds(res.productIds);
        }
      });
    } else if (status === "unauthenticated") {
      syncedUserIdRef.current = null;
      clearWishlist();
    }
  }, [hasHydrated, status, session?.user?.id, items, setItems, setWishlistIds, clearWishlist]);

  return null;
}
