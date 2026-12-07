"use server";

import { requireUser } from "@/lib/auth-helpers";
import {
  replaceCartForUser,
  syncAndMergeCart,
  type RawCartItemInput,
} from "@/lib/services/cart.service";
import type { CartItemDTO } from "@/types";

export async function syncCartOnLoginAction(
  localItems: RawCartItemInput[]
): Promise<{ success: boolean; items: CartItemDTO[] }> {
  try {
    const user = await requireUser();
    const items = await syncAndMergeCart(user.id, localItems);
    return { success: true, items };
  } catch {
    return { success: false, items: [] };
  }
}

export async function saveCartAction(
  items: RawCartItemInput[]
): Promise<{ success: boolean; items: CartItemDTO[] }> {
  try {
    const user = await requireUser();
    const saved = await replaceCartForUser(user.id, items);
    return { success: true, items: saved };
  } catch {
    return { success: false, items: [] };
  }
}
