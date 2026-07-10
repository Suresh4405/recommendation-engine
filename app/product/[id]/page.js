import { notFound } from "next/navigation";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProductActions from "@/components/ProductActions";
import ViewTracker from "@/components/ViewTracker";
import SimilarProducts from "@/components/SimilarProducts";
import RecommendationStrip from "@/components/RecommendationStrip";
import { resolvers } from "@/lib/graphql/resolvers";

export default async function ProductPage({ params }) {
  const [product, similar] = await Promise.all([
    resolvers.Query.product(null, { id: params.id }),
    resolvers.Query.similarProducts(null, { productId: params.id }),
  ]);

  if (!product) notFound();

  const hasDiscount = product.discountPercent > 0;
  const finalPrice = hasDiscount
    ? (product.price * (1 - product.discountPercent / 100)).toFixed(2)
    : product.price.toFixed(2);

  return (
    <div className="min-h-screen">
      <Header />

      <ViewTracker productId={product.id} />

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-5 sm:py-10">
        <div className="grid gap-8 sm:gap-10 md:grid-cols-2">
          <div className="aspect-square overflow-hidden rounded-card bg-line/40">
            <img
              src={product.imageUrl}
              alt={product.name}
              className="h-full w-full object-cover"
            />
          </div>

          <div>
            <p className="mb-1 text-sm capitalize text-muted">
              {product.category} {product.brand ? `· ${product.brand}` : ""}
            </p>
            <h1 className="mb-3 font-display text-xl font-700 text-ink sm:text-2xl">
              {product.name}
            </h1>

            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="text-2xl font-700 text-ink">${finalPrice}</span>
              {hasDiscount && (
                <>
                  <span className="text-base text-muted line-through">
                    ${product.price.toFixed(2)}
                  </span>
                  <span className="rounded-full bg-coral-light px-3 py-1 text-xs font-600 text-coral">
                    {product.discountPercent}% off
                  </span>
                </>
              )}
            </div>

            <p className="mb-6 text-sm leading-relaxed text-muted">
              {product.description || "No description available."}
            </p>

            <div className="mb-6 flex items-center gap-2 text-sm">
              {product.inStock ? (
                <span className="rounded-full bg-success-light px-3 py-1 font-500 text-success">
                  In stock {product.stockCount ? `(${product.stockCount} left)` : ""}
                </span>
              ) : (
                <span className="rounded-full bg-line px-3 py-1 font-500 text-muted">
                  Out of stock
                </span>
              )}
            </div>

            <ProductActions product={product} />
          </div>
        </div>
      </main>

      <SimilarProducts products={similar} />

      <div className="mx-auto max-w-6xl px-4 pb-4 sm:px-5">
        <RecommendationStrip />
      </div>

      <Footer />
    </div>
  );
}
