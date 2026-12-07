"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/lib/stores/cart.store";
import { syncCartOnLoginAction } from "@/actions/cart.actions";

export function CartSyncManager() {
  const { data: session, status } = useSession();
  const hasHydrated = useCartStore((s) => s.hasHydrated);
  const items = useCartStore((s) => s.items);
  const setItems = useCartStore((s) => s.setItems);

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
    } else if (status === "unauthenticated") {
      syncedUserIdRef.current = null;
    }
  }, [hasHydrated, status, session?.user?.id, items, setItems]);

  return null;
}
