"use client";

import { useEffect, useState } from "react";
import { gqlFetch, getGuestId } from "@/lib/gqlFetch";
import ProductCard from "./ProductCard";

const RECOMMENDATION_COUNT = 6;

const QUERY = `
  query RecommendedProducts($guestId: String, $count: Int) {
    recommendedProducts(guestId: $guestId, count: $count) {
      title
      reason
      products {
        id
        name
        category
        price
        discountPercent
        imageUrl
        inStock
      }
    }
  }
`;

const REASON_STYLE = {
  new_arrival: { icon: "✦", tint: "bg-accent/5", text: "text-accent" },
  discount: { icon: "%", tint: "bg-coral-light", text: "text-coral" },
  same_brand_new: { icon: "✦", tint: "bg-success-light", text: "text-success" },
  category_match: { icon: "↻", tint: "bg-accent/5", text: "text-accent" },
  mixed_interest: { icon: "✦", tint: "bg-accent/5", text: "text-accent" },
};

export default function RecommendationStrip() {
  const [row, setRow] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const guestId = getGuestId();
    gqlFetch(QUERY, { guestId, count: RECOMMENDATION_COUNT })
      .then((data) => setRow(data.recommendedProducts))
      .catch(() => setRow(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="mx-auto mb-10 h-40 max-w-6xl animate-pulse rounded-card bg-line/40" />
    );
  }

  if (!row || row.products.length === 0) return null;

  const style = REASON_STYLE[row.reason] || REASON_STYLE.new_arrival;

  return (
    <section className={`mx-auto mb-10 max-w-6xl rounded-card ${style.tint} p-5`}>
      <div className="mb-4 flex items-center gap-2">
        <span className={`flex h-6 w-6 items-center justify-center rounded-full bg-white text-sm ${style.text}`}>
          {style.icon}
        </span>
        <h2 className={`font-display text-base font-700 ${style.text}`}>
          {row.title}
        </h2>
      </div>

      <div className="scrollbar-hide flex gap-4 overflow-x-auto pb-1">
        {row.products.map((product) => (
          <div key={product.id} className="w-40 shrink-0 sm:w-44">
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </section>
  );
}
