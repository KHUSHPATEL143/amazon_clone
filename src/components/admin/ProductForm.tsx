"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { productSchema, type ProductFormValues } from "@/lib/validations/product";
import { createProductAction, updateProductAction } from "@/actions/product.actions";
import type { ProductDTO } from "@/types";

export function ProductForm({ product }: { product?: ProductDTO }) {
  const router = useRouter();
  const [serverError, setServerError] = useState("");
  const isEditing = Boolean(product);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProductFormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(productSchema) as any,
    defaultValues: {
      name: product?.name ?? "",
      description: product?.description ?? "",
      price: product?.price ?? 0,
      stock: product?.stock ?? 0,
      category: product?.category ?? "",
      subCategory: product?.subCategory ?? "",
      brand: product?.brand ?? "",
      imagesText: product?.images.join(", ") ?? "",
      variantsText: product?.variants.join(", ") ?? "Standard",
      isActive: product?.isActive ?? true,
    },
  });

  const boundUpdate = product ? updateProductAction.bind(null, product._id) : null;

  const onSubmit = async (data: ProductFormValues) => {
    setServerError("");
    const res = boundUpdate
      ? await boundUpdate(data)
      : await createProductAction(data);

    if (!res.success) {
      setServerError(res.message);
      return;
    }

    router.push("/admin/products");
    router.refresh();
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="max-w-2xl space-y-4 rounded-xl border border-slate-200 bg-white p-6"
    >
      <div>
        <label htmlFor="prod-name" className="block text-sm font-medium text-slate-700">
          Product Name
        </label>
        <input
          id="prod-name"
          type="text"
          {...register("name")}
          aria-describedby={errors.name ? "prod-name-error" : undefined}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.name && (
          <p id="prod-name-error" role="alert" className="mt-1 text-xs text-red-600">
            {errors.name.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="prod-desc" className="block text-sm font-medium text-slate-700">
          Description
        </label>
        <textarea
          id="prod-desc"
          rows={3}
          {...register("description")}
          aria-describedby={errors.description ? "prod-desc-error" : undefined}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.description && (
          <p id="prod-desc-error" role="alert" className="mt-1 text-xs text-red-600">
            {errors.description.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div>
          <label htmlFor="prod-price" className="block text-sm font-medium text-slate-700">
            Price ($)
          </label>
          <input
            id="prod-price"
            type="number"
            step="0.01"
            {...register("price")}
            aria-describedby={errors.price ? "prod-price-error" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.price && (
            <p id="prod-price-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-stock" className="block text-sm font-medium text-slate-700">
            Stock
          </label>
          <input
            id="prod-stock"
            type="number"
            {...register("stock")}
            aria-describedby={errors.stock ? "prod-stock-error" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.stock && (
            <p id="prod-stock-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.stock.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-brand" className="block text-sm font-medium text-slate-700">
            Brand
          </label>
          <input
            id="prod-brand"
            type="text"
            {...register("brand")}
            aria-describedby={errors.brand ? "prod-brand-error" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.brand && (
            <p id="prod-brand-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.brand.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="prod-cat" className="block text-sm font-medium text-slate-700">
            Category
          </label>
          <input
            id="prod-cat"
            type="text"
            placeholder="e.g. electronics"
            {...register("category")}
            aria-describedby={errors.category ? "prod-cat-error" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.category && (
            <p id="prod-cat-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.category.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="prod-subcat" className="block text-sm font-medium text-slate-700">
            Subcategory
          </label>
          <input
            id="prod-subcat"
            type="text"
            placeholder="e.g. mobile"
            {...register("subCategory")}
            aria-describedby={errors.subCategory ? "prod-subcat-error" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {errors.subCategory && (
            <p id="prod-subcat-error" role="alert" className="mt-1 text-xs text-red-600">
              {errors.subCategory.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label htmlFor="prod-images" className="block text-sm font-medium text-slate-700">
          Image URLs (comma-separated)
        </label>
        <input
          id="prod-images"
          type="text"
          placeholder="https://images.unsplash.com/..."
          {...register("imagesText")}
          aria-describedby={errors.imagesText ? "prod-images-error" : undefined}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        {errors.imagesText && (
          <p id="prod-images-error" role="alert" className="mt-1 text-xs text-red-600">
            {errors.imagesText.message}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="prod-variants" className="block text-sm font-medium text-slate-700">
          Variants (comma-separated)
        </label>
        <input
          id="prod-variants"
          type="text"
          placeholder="128GB Black, 256GB Silver"
          {...register("variantsText")}
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="prod-active"
          type="checkbox"
          {...register("isActive")}
          className="h-4 w-4 rounded border-slate-300"
        />
        <label htmlFor="prod-active" className="text-sm font-medium text-slate-700">
          Active (visible on storefront)
        </label>
      </div>

      {serverError && (
        <p role="alert" className="text-sm font-medium text-red-600">
          {serverError}
        </p>
      )}

      <div className="flex gap-3 pt-2">
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : isEditing ? "Update Product" : "Create Product"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
