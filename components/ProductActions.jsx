"use client";

import { useState } from "react";
import { useCart } from "@/lib/CartContext";

export default function ProductActions({ product }) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  function handleAddToCart() {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  }

  return (
    <div>
      <button
        onClick={handleAddToCart}
        disabled={!product.inStock}
        className="w-full rounded-full bg-accent py-3 font-500 text-white transition-colors hover:bg-accent-hover disabled:opacity-40 sm:w-auto sm:px-10"
      >
        {added ? "Added ✓" : "Add to cart"}
      </button>
      {added && (
        <p className="mt-2 text-sm text-success">Added to your cart.</p>
      )}
    </div>
  );
}
