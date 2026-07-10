"use client";

import { useEffect, useState } from "react";
import { gqlFetch } from "@/lib/gqlFetch";
import ProductCard from "./ProductCard";

const QUERY = `
  query Products($first: Int, $after: String, $category: String) {
    products(first: $first, after: $after, category: $category) {
      edges {
        cursor
        node {
          id
          name
          category
          price
          discountPercent
          imageUrl
          inStock
        }
      }
      pageInfo {
        endCursor
        hasNextPage
      }
    }
  }
`;

export default function ProductGrid({ category }) {
  const [products, setProducts] = useState([]);
  const [endCursor, setEndCursor] = useState(null);
  const [hasNextPage, setHasNextPage] = useState(true);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  async function loadPage(after) {
    setLoading(true);
    const data = await gqlFetch(QUERY, { first: 12, after, category });
    const newProducts = data.products.edges.map((e) => e.node);
    setProducts((prev) => (after ? [...prev, ...newProducts] : newProducts));
    setEndCursor(data.products.pageInfo.endCursor);
    setHasNextPage(data.products.pageInfo.hasNextPage);
    setLoading(false);
    setInitialLoading(false);
  }

  // Reset and reload whenever the category filter changes
  useEffect(() => {
    setProducts([]);
    setEndCursor(null);
    setInitialLoading(true);
    loadPage(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [category]);

  return (
    <section className="mx-auto max-w-6xl px-5">
      <h2 className="mb-4 font-display text-base font-700 text-ink">
        All products
      </h2>

      {initialLoading ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[4/5] animate-pulse rounded-card bg-line/40" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {products.length === 0 && (
            <p className="py-12 text-center text-muted">No products found.</p>
          )}

          {hasNextPage && (
            <div className="mt-8 flex justify-center">
              <button
                onClick={() => loadPage(endCursor)}
                disabled={loading}
                className="rounded-full border border-line px-6 py-2 text-sm font-500 text-ink transition-colors hover:border-ink disabled:opacity-50"
              >
                {loading ? "Loading..." : "Load more"}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
