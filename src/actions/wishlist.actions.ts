"use server";

import mongoose from "mongoose";
import { requireUser } from "@/lib/auth-helpers";
import { connectToDatabase } from "@/lib/mongodb";
import { Wishlist } from "@/models/Wishlist";

export async function getWishlistAction(): Promise<{ success: boolean; productIds: string[] }> {
  try {
    const user = await requireUser();
    await connectToDatabase();
    const doc = await Wishlist.findOne({ user: user.id }).lean();
    const productIds = doc ? doc.products.map((id) => String(id)) : [];
    return { success: true, productIds };
  } catch {
    return { success: false, productIds: [] };
  }
}

export async function toggleWishlistAction(
  productId: string
): Promise<{ success: boolean; productIds: string[] }> {
  try {
    const user = await requireUser();
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return { success: false, productIds: [] };
    }

    await connectToDatabase();
    const existing = await Wishlist.findOne({ user: user.id });

    if (!existing) {
      const created = await Wishlist.create({
        user: user.id,
        products: [new mongoose.Types.ObjectId(productId)],
      });
      return { success: true, productIds: created.products.map((id) => String(id)) };
    }

    const alreadyInList = existing.products.some((id) => String(id) === productId);
    if (alreadyInList) {
      existing.products = existing.products.filter((id) => String(id) !== productId);
    } else {
      existing.products.push(new mongoose.Types.ObjectId(productId));
    }

    await existing.save();
    return { success: true, productIds: existing.products.map((id) => String(id)) };
  } catch {
    return { success: false, productIds: [] };
  }
}

export async function removeWishlistAction(
  productId: string
): Promise<{ success: boolean; productIds: string[] }> {
  try {
    const user = await requireUser();
    if (!mongoose.Types.ObjectId.isValid(productId)) {
      return { success: false, productIds: [] };
    }

    await connectToDatabase();
    const updated = await Wishlist.findOneAndUpdate(
      { user: user.id },
      { $pull: { products: new mongoose.Types.ObjectId(productId) } },
      { new: true }
    ).lean();

    return {
      success: true,
      productIds: updated ? updated.products.map((id) => String(id)) : [],
    };
  } catch {
    return { success: false, productIds: [] };
  }
}
