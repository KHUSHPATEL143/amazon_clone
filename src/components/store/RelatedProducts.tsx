import { getRelatedProducts } from "@/lib/services/product.service";
import { ProductCard } from "@/components/store/ProductCard";
import type { ProductDTO } from "@/types";

export async function RelatedProducts({ product }: { product: ProductDTO }) {
  const related = await getRelatedProducts(product, 4);
  if (related.length === 0) return null;

  return (
    <section className="mt-12 border-t border-gray-200 pt-10">
      <h2 className="text-xl font-bold text-gray-900">Related Products</h2>
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {related.map((item) => (
          <ProductCard key={item._id} product={item} />
        ))}
      </div>
    </section>
  );
}
