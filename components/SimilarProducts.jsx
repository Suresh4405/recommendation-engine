import ProductCard from "./ProductCard";

export default function SimilarProducts({ products }) {
  if (!products || products.length === 0) return null;

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-5">
      <h2 className="mb-4 font-display text-base font-700 text-ink">
        Similar products
      </h2>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
