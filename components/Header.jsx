"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "@/lib/CartContext";

const categories = [
  { label: "Shoes", value: "shoe" },
  { label: "T-shirts", value: "tshirt" },
  { label: "Shirts", value: "shirt" },
  { label: "Women", value: "women-dress" },
  { label: "Chappal", value: "chappal" },
];

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-5">
        <Link href="/" className="font-display text-xl font-700">
          Shop<span className="text-accent">.</span>
        </Link>

        <nav className="hidden gap-6 text-sm text-muted md:flex">
          {categories.map((cat) => (
            <Link
              key={cat.value}
              href={`/?category=${cat.value}`}
              className="hover:text-ink transition-colors"
            >
              {cat.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4 text-muted">
          <button aria-label="Search" className="hover:text-ink">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="7" />
              <path d="m21 21-4.3-4.3" />
            </svg>
          </button>

          <Link href="/cart" aria-label="Cart" className="relative hover:text-ink">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-600 text-white">
                {count}
              </span>
            )}
          </Link>

          {/* Mobile menu toggle - only visible below md */}
          <button
            aria-label="Menu"
            className="hover:text-ink md:hidden"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              {menuOpen ? (
                <path d="M18 6 6 18M6 6l12 12" />
              ) : (
                <path d="M3 12h18M3 6h18M3 18h18" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile category dropdown */}
      {menuOpen && (
        <nav className="flex flex-col gap-1 border-t border-line bg-white px-4 py-3 md:hidden">
          {categories.map((cat) => (
            <Link
              key={cat.value}
              href={`/?category=${cat.value}`}
              onClick={() => setMenuOpen(false)}
              className="rounded-lg px-2 py-2 text-sm text-ink hover:bg-line/40"
            >
              {cat.label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
