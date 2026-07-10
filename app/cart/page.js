"use client";

import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useCart } from "@/lib/CartContext";

export default function CartPage() {
  const { items, removeItem, updateQuantity, total } = useCart();

  return (
    <div className="min-h-screen">
      <Header />
      <main className="mx-auto max-w-3xl px-4 py-8 sm:px-5 sm:py-10">
        <h1 className="mb-6 font-display text-xl font-700 text-ink sm:text-2xl">
          Your cart
        </h1>

        {items.length === 0 ? (
          <p className="text-muted">Your cart is empty.</p>
        ) : (
          <>
            <div className="space-y-4">
              {items.map((item) => {
                const price = item.price * (1 - (item.discountPercent || 0) / 100);
                return (
                  <div
                    key={item.id}
                    className="flex items-center gap-4 rounded-card border border-line p-3"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-16 w-16 rounded-lg object-cover"
                    />
                    <div className="flex-1">
                      <p className="font-500 text-ink">{item.name}</p>
                      <p className="text-sm text-muted">${price.toFixed(2)}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="h-7 w-7 rounded-full border border-line text-ink hover:border-ink"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="h-7 w-7 rounded-full border border-line text-ink hover:border-ink"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() => removeItem(item.id)}
                      className="text-sm text-coral hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-line pt-4">
              <span className="font-500 text-muted">Total</span>
              <span className="text-xl font-700 text-ink">${total.toFixed(2)}</span>
            </div>

            <button className="mt-6 w-full rounded-full bg-accent py-3 font-500 text-white hover:bg-accent-hover sm:w-auto sm:px-10">
              Checkout (demo)
            </button>
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
