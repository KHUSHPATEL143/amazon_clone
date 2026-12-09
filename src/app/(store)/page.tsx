import Link from "next/link";
import { ArrowRight, ShieldCheck, Truck, RotateCcw } from "lucide-react";
import { getFilterOptions, listProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";

export const dynamic = "force-dynamic";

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
    <div className="bg-[#EAEDED] pb-12">
      {/* Amazon Hero Banner with bottom fade into #EAEDED */}
      <section className="relative overflow-hidden bg-gradient-to-r from-[#131921] via-[#232F3E] to-[#0F3D5E] text-white">
        <div className="mx-auto max-w-[1500px] px-4 pb-32 pt-10 sm:px-6 sm:pb-40 sm:pt-14 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-block rounded-sm bg-[#FEBD69] px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider text-[#0F1111]">
              Great Deals Everyday
            </span>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-5xl">
              Shop electronics, fashion, home &amp; fitness.
            </h1>
            <p className="mt-3 text-sm text-gray-200 sm:text-base">
              Fast delivery, Cash on Delivery checkout, and 7-day easy returns on everything you need.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/products"
                className="inline-flex items-center gap-2 rounded-full bg-[#FFD814] px-6 py-2.5 text-sm font-semibold text-[#0F1111] hover:bg-[#F7CA00]"
              >
                Shop Today&apos;s Deals
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/categories"
                className="inline-flex items-center rounded-full border border-gray-400 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/10"
              >
                Browse Categories
              </Link>
            </div>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#EAEDED] to-transparent" />
      </section>

      {/* Overlapping 4-Column Category Cards (Signature Amazon Layout) */}
      <section className="relative z-10 mx-auto -mt-24 max-w-[1500px] px-4 sm:-mt-28 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {categories.slice(0, 4).map((cat, idx) => {
            const previewProduct = featured[idx] || newest[idx] || featured[0];
            return (
              <div
                key={cat.name}
                className="flex flex-col justify-between bg-white p-5 shadow-xs"
              >
                <div>
                  <h2 className="text-lg font-bold capitalize text-[#0F1111]">
                    Deals in {cat.name}
                  </h2>
                  <p className="mt-0.5 text-xs text-[#565959]">
                    {cat.subCategories.length} subcategories available
                  </p>
                  {previewProduct && (
                    <Link
                      href={`/categories/${cat.name}`}
                      className="mt-3 block aspect-[4/3] overflow-hidden bg-[#F7F7F7] p-3"
                    >
                      <img
                        src={previewProduct.images[0] || "/images/logo.svg"}
                        alt={cat.name}
                        className="h-full w-full object-contain transition-transform duration-300 hover:scale-105"
                      />
                    </Link>
                  )}
                </div>
                <Link
                  href={`/categories/${cat.name}`}
                  className="mt-4 inline-block text-xs font-medium text-[#007185] hover:text-[#C7511F] hover:underline"
                >
                  Shop {cat.name}
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Value Props Strip */}
      <section className="mx-auto mt-6 max-w-[1500px] px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-4 bg-white p-5 shadow-xs sm:grid-cols-3">
          <div className="flex items-center gap-3">
            <Truck className="h-7 w-7 text-[#007185]" />
            <div>
              <p className="text-sm font-bold text-[#0F1111]">Free Delivery Over $100</p>
              <p className="text-xs text-[#565959]">Flat $10 shipping below $100</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <ShieldCheck className="h-7 w-7 text-[#007185]" />
            <div>
              <p className="text-sm font-bold text-[#0F1111]">Cash on Delivery</p>
              <p className="text-xs text-[#565959]">Pay safely when your order arrives</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <RotateCcw className="h-7 w-7 text-[#007185]" />
            <div>
              <p className="text-sm font-bold text-[#0F1111]">7-Day Easy Returns</p>
              <p className="text-xs text-[#565959]">Request returns from Your Orders</p>
            </div>
          </div>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="mx-auto mt-6 max-w-[1500px] px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <h2 className="text-xl font-bold text-[#0F1111]">Best Sellers</h2>
            <Link
              href="/products?sort=rating"
              className="text-xs font-medium text-[#007185] hover:text-[#C7511F] hover:underline"
            >
              See more
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* New Releases */}
      <section className="mx-auto mt-6 max-w-[1500px] px-4 sm:px-6 lg:px-8">
        <div className="bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between border-b border-gray-200 pb-3">
            <h2 className="text-xl font-bold text-[#0F1111]">New Releases</h2>
            <Link
              href="/products?sort=newest"
              className="text-xs font-medium text-[#007185] hover:text-[#C7511F] hover:underline"
            >
              See more
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {newest.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
