import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Cart } from "@/models/Cart";
import { Product } from "@/models/Product";
import type { CartItemDTO } from "@/types";

export interface RawCartItemInput {
  productId: string;
  variant: string;
  quantity: number;
}

async function buildCartDTOs(rawItems: RawCartItemInput[]): Promise<{
  dtoItems: CartItemDTO[];
  dbItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[];
}> {
  const validIds = rawItems
    .map((item) => item.productId)
    .filter((id) => mongoose.Types.ObjectId.isValid(id));

  if (validIds.length === 0) {
    return { dtoItems: [], dbItems: [] };
  }

  const products = await Product.find({
    _id: { $in: validIds },
    isActive: true,
  }).lean();

  const productMap = new Map(products.map((p) => [String(p._id), p]));

  // Deduplicate by productId + variant
  const merged = new Map<string, { productId: string; variant: string; quantity: number }>();

  for (const item of rawItems) {
    const product = productMap.get(item.productId);
    if (!product || product.stock <= 0) continue;

    const variant = item.variant?.trim() || "Standard";
    const key = `${item.productId}::${variant}`;
    const existing = merged.get(key);
    const desiredQty = (existing?.quantity ?? 0) + Math.max(1, Math.floor(item.quantity || 1));
    const cappedQty = Math.min(desiredQty, product.stock);

    merged.set(key, {
      productId: item.productId,
      variant,
      quantity: cappedQty,
    });
  }

  const dtoItems: CartItemDTO[] = [];
  const dbItems: { product: mongoose.Types.ObjectId; variant: string; quantity: number }[] = [];

  for (const entry of merged.values()) {
    const product = productMap.get(entry.productId);
    if (!product) continue;

    dtoItems.push({
      productId: entry.productId,
      name: product.name,
      price: product.price,
      image: product.images[0] || "/images/logo.svg",
      variant: entry.variant,
      quantity: entry.quantity,
      stock: product.stock,
    });

    dbItems.push({
      product: new mongoose.Types.ObjectId(entry.productId),
      variant: entry.variant,
      quantity: entry.quantity,
    });
  }

  return { dtoItems, dbItems };
}

export async function getCartForUser(userId: string): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const cart = await Cart.findOne({ user: userId }).lean();
  if (!cart || cart.items.length === 0) return [];

  const rawItems: RawCartItemInput[] = cart.items.map((item) => ({
    productId: String(item.product),
    variant: item.variant,
    quantity: item.quantity,
  }));

  const { dtoItems, dbItems } = await buildCartDTOs(rawItems);

  // Clean up any dropped/inactive items in DB if needed
  if (dbItems.length !== cart.items.length) {
    await Cart.findOneAndUpdate({ user: userId }, { items: dbItems });
  }

  return dtoItems;
}

export async function syncAndMergeCart(
  userId: string,
  localItems: RawCartItemInput[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const existingCart = await Cart.findOne({ user: userId }).lean();

  const existingRaw: RawCartItemInput[] = (existingCart?.items ?? []).map((item) => ({
    productId: String(item.product),
    variant: item.variant,
    quantity: item.quantity,
  }));

  // Combine DB items + local guest items; buildCartDTOs merges quantities and caps at stock
  const combined = [...existingRaw, ...localItems];
  const { dtoItems, dbItems } = await buildCartDTOs(combined);

  await Cart.findOneAndUpdate(
    { user: userId },
    { user: userId, items: dbItems },
    { upsert: true, new: true }
  );

  return dtoItems;
}

export async function replaceCartForUser(
  userId: string,
  items: RawCartItemInput[]
): Promise<CartItemDTO[]> {
  await connectToDatabase();
  const { dtoItems, dbItems } = await buildCartDTOs(items);

  await Cart.findOneAndUpdate(
    { user: userId },
    { user: userId, items: dbItems },
    { upsert: true, new: true }
  );

  return dtoItems;
}
