import Link from "next/link";
import { getFilterOptions } from "@/lib/services/product.service";

export const revalidate = 60;

export default async function CategoriesPage() {
  let categories: Awaited<ReturnType<typeof getFilterOptions>>["categories"] = [];
  try {
    const opts = await getFilterOptions();
    categories = opts.categories;
  } catch (err) {
    if (process.env.NEXT_PHASE !== "phase-production-build") {
      throw err;
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Browse Categories</h1>
      <p className="mt-2 text-sm text-gray-600">
        Explore products by category and subcategory.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => (
          <div key={cat.name} className="rounded-xl border border-gray-200 bg-white p-6">
            <Link
              href={`/categories/${cat.name}`}
              className="text-xl font-bold capitalize text-gray-900 hover:text-sky-600"
            >
              {cat.name}
            </Link>
            <div className="mt-4 flex flex-wrap gap-2">
              {cat.subCategories.map((sub) => (
                <Link
                  key={sub}
                  href={`/categories/${cat.name}/${sub}`}
                  className="rounded-full border border-gray-200 bg-gray-50 px-3 py-1 text-xs font-medium capitalize text-gray-700 hover:border-sky-300 hover:bg-sky-50 hover:text-sky-700"
                >
                  {sub}
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
