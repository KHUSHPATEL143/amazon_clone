import mongoose from "mongoose";
import { connectToDatabase } from "@/lib/mongodb";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { ServiceError } from "@/lib/services/errors";
import type { ProductDTO } from "@/types";

export interface ProductQueryOptions {
  search?: string;
  category?: string;
  subCategory?: string;
  brand?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: string;
  page?: number;
  limit?: number;
  includeInactive?: boolean;
}

export function serializeProduct(doc: unknown): ProductDTO {
  const p = doc as Record<string, unknown>;
  return {
    _id: String(p._id),
    name: String(p.name ?? ""),
    description: String(p.description ?? ""),
    price: Number(p.price ?? 0),
    stock: Number(p.stock ?? 0),
    category: String(p.category ?? ""),
    subCategory: String(p.subCategory ?? ""),
    brand: String(p.brand ?? ""),
    images: Array.isArray(p.images) ? p.images.map(String) : [],
    variants: Array.isArray(p.variants) && p.variants.length > 0 ? p.variants.map(String) : ["Standard"],
    rating: Number(p.rating ?? 0),
    numReviews: Number(p.numReviews ?? 0),
    isActive: Boolean(p.isActive ?? true),
    createdAt: p.createdAt ? new Date(p.createdAt as string | Date).toISOString() : undefined,
  };
}

export async function listProducts(options: ProductQueryOptions = {}) {
  await connectToDatabase();

  const page = Math.max(1, Number(options.page) || 1);
  const limit = Math.min(48, Math.max(1, Number(options.limit) || 12));
  const filter: Record<string, unknown> = {};

  if (!options.includeInactive) {
    filter.isActive = true;
  }
  if (options.category) {
    filter.category = options.category.toLowerCase();
  }
  if (options.subCategory) {
    filter.subCategory = options.subCategory.toLowerCase();
  }
  if (options.brand) {
    filter.brand = { $regex: new RegExp(`^${escapeRegex(options.brand)}$`, "i") };
  }
  if (options.minPrice !== undefined || options.maxPrice !== undefined) {
    const priceFilter: Record<string, number> = {};
    if (options.minPrice !== undefined && !Number.isNaN(options.minPrice)) {
      priceFilter.$gte = options.minPrice;
    }
    if (options.maxPrice !== undefined && !Number.isNaN(options.maxPrice)) {
      priceFilter.$lte = options.maxPrice;
    }
    if (Object.keys(priceFilter).length > 0) {
      filter.price = priceFilter;
    }
  }
  if (options.search?.trim()) {
    const regex = new RegExp(escapeRegex(options.search.trim()), "i");
    filter.$or = [{ name: regex }, { description: regex }, { brand: regex }, { category: regex }];
  }

  let sortObj: Record<string, 1 | -1> = { createdAt: -1 };
  switch (options.sort) {
    case "price_asc":
      sortObj = { price: 1 };
      break;
    case "price_desc":
      sortObj = { price: -1 };
      break;
    case "rating":
      sortObj = { rating: -1, numReviews: -1 };
      break;
    case "newest":
    default:
      sortObj = { createdAt: -1 };
      break;
  }

  const [docs, total] = await Promise.all([
    Product.find(filter)
      .sort(sortObj)
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Product.countDocuments(filter),
  ]);

  return {
    products: docs.map((d) => serializeProduct(d)),
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}

export async function getProductById(
  id: string,
  includeInactive = false
): Promise<ProductDTO | null> {
  if (!mongoose.Types.ObjectId.isValid(id)) return null;
  await connectToDatabase();

  const filter: Record<string, unknown> = { _id: id };
  if (!includeInactive) filter.isActive = true;

  const doc = await Product.findOne(filter).lean();
  if (!doc) return null;
  return serializeProduct(doc);
}

export async function getRelatedProducts(product: ProductDTO, limit = 4): Promise<ProductDTO[]> {
  await connectToDatabase();
  const docs = await Product.find({
    _id: { $ne: product._id },
    category: product.category,
    isActive: true,
  })
    .sort({ rating: -1 })
    .limit(limit)
    .lean();

  return docs.map((d) => serializeProduct(d));
}

export async function getFilterOptions() {
  await connectToDatabase();
  const activeProducts = await Product.find(
    { isActive: true },
    { category: 1, subCategory: 1, brand: 1 }
  ).lean();

  const categoryMap = new Map<string, Set<string>>();
  const brandSet = new Set<string>();

  for (const p of activeProducts) {
    if (!categoryMap.has(p.category)) {
      categoryMap.set(p.category, new Set());
    }
    if (p.subCategory) {
      categoryMap.get(p.category)!.add(p.subCategory);
    }
    if (p.brand) {
      brandSet.add(p.brand);
    }
  }

  const categories = Array.from(categoryMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, subs]) => ({
      name,
      subCategories: Array.from(subs).sort(),
    }));

  return {
    categories,
    brands: Array.from(brandSet).sort(),
  };
}

export interface ProductMutationInput {
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  subCategory: string;
  brand: string;
  images: string[];
  variants: string[];
  isActive?: boolean;
}

export async function createProduct(input: ProductMutationInput): Promise<ProductDTO> {
  await connectToDatabase();
  const created = await Product.create({
    ...input,
    variants: input.variants.length > 0 ? input.variants : ["Standard"],
  });
  return serializeProduct(created.toObject() as unknown as Record<string, unknown>);
}

export async function updateProduct(
  id: string,
  input: Partial<ProductMutationInput>
): Promise<ProductDTO> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID", 400);
  }
  await connectToDatabase();
  const updated = await Product.findByIdAndUpdate(
    id,
    {
      ...input,
      ...(input.variants && input.variants.length === 0 ? { variants: ["Standard"] } : {}),
    },
    { new: true, runValidators: true }
  ).lean();

  if (!updated) {
    throw new ServiceError("Product not found", 404);
  }
  return serializeProduct(updated);
}

export async function deleteProduct(id: string): Promise<{ softDeleted: boolean }> {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new ServiceError("Invalid product ID", 400);
  }
  await connectToDatabase();

  const existing = await Product.findById(id);
  if (!existing) {
    throw new ServiceError("Product not found", 404);
  }

  const hasOrders = await Order.exists({ "items.product": existing._id });
  if (hasOrders) {
    existing.isActive = false;
    await existing.save();
    return { softDeleted: true };
  }

  await existing.deleteOne();
  return { softDeleted: false };
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
