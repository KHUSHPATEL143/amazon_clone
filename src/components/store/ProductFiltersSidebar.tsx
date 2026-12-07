"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Filter, X } from "lucide-react";

interface CategoryOption {
  name: string;
  subCategories: string[];
}

export function ProductFiltersSidebar({
  categories,
  brands,
}: {
  categories: CategoryOption[];
  brands: string[];
}) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const activeCategory = searchParams.get("category") || "";
  const activeSub = searchParams.get("subCategory") || "";
  const activeBrand = searchParams.get("brand") || "";

  const [minPrice, setMinPrice] = useState(searchParams.get("minPrice") || "");
  const [maxPrice, setMaxPrice] = useState(searchParams.get("maxPrice") || "");

  const applyFilter = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    for (const [key, val] of Object.entries(updates)) {
      if (val) {
        params.set(key, val);
      } else {
        params.delete(key);
      }
    }
    params.delete("page");
    router.push(`/products?${params.toString()}`);
  };

  const handlePriceApply = (e: React.FormEvent) => {
    e.preventDefault();
    applyFilter({
      minPrice: minPrice || null,
      maxPrice: maxPrice || null,
    });
  };

  const clearAll = () => {
    setMinPrice("");
    setMaxPrice("");
    router.push("/products");
  };

  return (
    <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-1.5 text-sm font-semibold text-gray-900">
          <Filter className="h-4 w-4 text-sky-600" />
          Filters
        </h2>
        <button
          type="button"
          onClick={clearAll}
          className="inline-flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-gray-900"
        >
          <X className="h-3 w-3" />
          Reset
        </button>
      </div>

      {/* Categories & Subcategories */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Categories
        </h3>
        <ul className="mt-2 space-y-1">
          <li>
            <button
              type="button"
              onClick={() => applyFilter({ category: null, subCategory: null })}
              className={`w-full rounded-md px-2 py-1 text-left text-sm ${
                !activeCategory
                  ? "bg-sky-50 font-semibold text-sky-700"
                  : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              All Categories
            </button>
          </li>
          {categories.map((cat) => (
            <li key={cat.name}>
              <button
                type="button"
                onClick={() => applyFilter({ category: cat.name, subCategory: null })}
                className={`w-full rounded-md px-2 py-1 text-left text-sm capitalize ${
                  activeCategory === cat.name && !activeSub
                    ? "bg-sky-50 font-semibold text-sky-700"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {cat.name}
              </button>
              {cat.subCategories.length > 0 && (
                <ul className="ml-3 mt-1 space-y-0.5 border-l border-gray-200 pl-2">
                  {cat.subCategories.map((sub) => (
                    <li key={sub}>
                      <button
                        type="button"
                        onClick={() => applyFilter({ category: cat.name, subCategory: sub })}
                        className={`w-full rounded-md px-2 py-1 text-left text-xs capitalize ${
                          activeCategory === cat.name && activeSub === sub
                            ? "bg-sky-50 font-semibold text-sky-700"
                            : "text-gray-600 hover:bg-gray-50"
                        }`}
                      >
                        {sub}
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          ))}
        </ul>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">Brands</h3>
        <ul className="mt-2 space-y-1">
          <li>
            <button
              type="button"
              onClick={() => applyFilter({ brand: null })}
              className={`w-full rounded-md px-2 py-1 text-left text-sm ${
                !activeBrand ? "bg-sky-50 font-semibold text-sky-700" : "text-gray-700 hover:bg-gray-50"
              }`}
            >
              All Brands
            </button>
          </li>
          {brands.map((brand) => (
            <li key={brand}>
              <button
                type="button"
                onClick={() => applyFilter({ brand })}
                className={`w-full rounded-md px-2 py-1 text-left text-sm ${
                  activeBrand.toLowerCase() === brand.toLowerCase()
                    ? "bg-sky-50 font-semibold text-sky-700"
                    : "text-gray-700 hover:bg-gray-50"
                }`}
              >
                {brand}
              </button>
            </li>
          ))}
        </ul>
      </div>

      {/* Price Range */}
      <form onSubmit={handlePriceApply} className="space-y-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-gray-500">
          Price Range ($)
        </h3>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={0}
            placeholder="Min"
            aria-label="Minimum price"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm"
          />
          <span className="text-gray-400">-</span>
          <input
            type="number"
            min={0}
            placeholder="Max"
            aria-label="Maximum price"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-2.5 py-1.5 text-sm"
          />
        </div>
        <button
          type="submit"
          className="w-full rounded-lg border border-gray-300 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-50"
        >
          Apply Price
        </button>
      </form>
    </div>
  );
}
