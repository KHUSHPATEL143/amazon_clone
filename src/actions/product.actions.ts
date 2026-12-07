"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth-helpers";
import { ServiceError } from "@/lib/services/errors";
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from "@/lib/services/product.service";
import { productSchema, type ProductFormValues } from "@/lib/validations/product";
import { formatZodErrors } from "@/lib/validations/helpers";
import type { ActionResult, ProductDTO } from "@/types";

function parseCommaList(text?: string): string[] {
  return (text || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

function revalidateStorefront(productId?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/categories");
  revalidatePath("/admin");
  revalidatePath("/admin/products");
  if (productId) {
    revalidatePath(`/products/${productId}`);
  }
}

export async function createProductAction(
  input: ProductFormValues
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please check the product fields.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { imagesText, variantsText, ...rest } = parsed.data;
    const product = await createProduct({
      ...rest,
      images: parseCommaList(imagesText),
      variants: parseCommaList(variantsText),
    });

    revalidateStorefront(product._id);
    return { success: true, message: "Product created successfully.", data: product };
  } catch (error) {
    const message = error instanceof ServiceError ? error.message : "Failed to create product.";
    return { success: false, message };
  }
}

export async function updateProductAction(
  id: string,
  input: ProductFormValues
): Promise<ActionResult<ProductDTO>> {
  try {
    await requireAdmin();
    const parsed = productSchema.safeParse(input);
    if (!parsed.success) {
      return {
        success: false,
        message: "Please check the product fields.",
        fieldErrors: formatZodErrors(parsed.error),
      };
    }

    const { imagesText, variantsText, ...rest } = parsed.data;
    const product = await updateProduct(id, {
      ...rest,
      images: parseCommaList(imagesText),
      variants: parseCommaList(variantsText),
    });

    revalidateStorefront(id);
    return { success: true, message: "Product updated successfully.", data: product };
  } catch (error) {
    const message = error instanceof ServiceError ? error.message : "Failed to update product.";
    return { success: false, message };
  }
}

export async function deleteProductAction(id: string): Promise<ActionResult> {
  try {
    await requireAdmin();
    const result = await deleteProduct(id);
    revalidateStorefront(id);

    return {
      success: true,
      message: result.softDeleted
        ? "Product had existing orders, so it was deactivated (hidden from storefront)."
        : "Product deleted permanently.",
    };
  } catch (error) {
    const message = error instanceof ServiceError ? error.message : "Failed to delete product.";
    return { success: false, message };
  }
}
