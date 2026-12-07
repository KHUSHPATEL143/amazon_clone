import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { getFilterOptions, listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const revalidate = 60;

export default async function HomePage() {
  let featured: Awaited<ReturnType<typeof listProducts>>["products"] = [];
  let newest: Awaited<ReturnType<typeof listProducts>>["products"] = [];
  let categories: Awaited<ReturnType<typeof getFilterOptions>>["categories"] = [];

  try {
    const [f, n, opts] = await Promise.all([
      listProducts({ sort: "rating", limit: 4 }),
      listProducts({ sort: "newest", limit: 4 }),
      getFilterOptions(),
    ]);
    featured = f.products;
    newest = n.products;
    categories = opts.categories;
  } catch (err) {
    if (process.env.NEXT_PHASE !== "phase-production-build") {
      throw err;
    }
  }

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-sky-900 text-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-sky-500/20 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-sky-300">
              Cash on Delivery Available
            </span>
            <h1 className="mt-4 text-4xl font-bold tracking-tight sm:text-5xl">
              Everyday essentials, delivered to your door.
            </h1>
            <p className="mt-4 text-base text-slate-300 sm:text-lg">
              Shop curated electronics, fashion, home goods, and fitness gear with simple Cash on
              Delivery checkout and 7-day easy returns.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-lg bg-sky-500 px-5 py-3 text-sm font-semibold text-white hover:bg-sky-400"
              >
                Shop All Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center rounded-lg border border-slate-600 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-800"
              >
                Browse Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Value Props */}
      <section className="border-b border-gray-200 bg-gray-50">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 py-8 sm:grid-cols-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <Truck className="h-8 w-8 text-sky-600" />
            <div>
              <p className="text-sm font-semibold text-gray-900">Free Shipping Over $100</p>
              <p className="text-xs text-gray-500">Flat $10 delivery below $100</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-8 w-8 text-sky-600" />
            <div>
              <p className="text-sm font-semibold text-gray-900">Cash on Delivery</p>
              <p className="text-xs text-gray-500">Pay only when your order arrives</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw className="h-8 w-8 text-sky-600" />
            <div>
              <p className="text-sm font-semibold text-gray-900">7-Day Easy Returns</p>
              <p className="text-xs text-gray-500">Request returns directly from My Orders</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Shop by Category</h2>
          <Link href="/categories" className="text-sm font-medium text-sky-600 hover:text-sky-700">
            View all
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.name}
              href={`/categories/${cat.name}`}
              className="rounded-xl border border-gray-200 bg-white p-5 transition-colors hover:border-sky-300 hover:bg-sky-50/40"
            >
              <h3 className="text-base font-semibold capitalize text-gray-900">{cat.name}</h3>
              <p className="mt-1 text-xs text-gray-500">
                {cat.subCategories.length} subcategories
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Featured Products</h2>
          <Link
            href="/products?sort=rating"
            className="text-sm font-medium text-sky-600 hover:text-sky-700"
          >
            See all
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {featured.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">New Arrivals</h2>
          <Link
            href="/products?sort=newest"
            className="text-sm font-medium text-sky-600 hover:text-sky-700"
          >
            See all
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {newest.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </div>
      </section>
    </div>
  );
}
