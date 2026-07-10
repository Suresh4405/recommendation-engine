import Link from "next/link";

export default function ProductCard({ product }) {
  const hasDiscount = product.discountPercent > 0;
  const finalPrice = hasDiscount
    ? (product.price * (1 - product.discountPercent / 100)).toFixed(2)
    : product.price.toFixed(2);

  return (
    <Link
      href={`/product/${product.id}`}
      className="group block overflow-hidden rounded-card border border-line bg-white transition-shadow hover:shadow-md"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-line/40">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={product.imageUrl}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />

        {hasDiscount && (
          <div className="absolute left-0 top-3 flex items-center">
            <div className="relative bg-coral px-3 py-1 text-xs font-600 text-white">
              {product.discountPercent}% off
              <div className="absolute -right-1.5 top-0 h-full w-3 bg-[radial-gradient(circle_at_0_50%,transparent_4px,theme(colors.coral.DEFAULT)_4.5px)]" />
            </div>
          </div>
        )}

        {!product.inStock && (
          <div className="absolute inset-0 flex items-center justify-center bg-white/70">
            <span className="rounded-full bg-ink px-3 py-1 text-xs font-500 text-white">
              Out of stock
            </span>
          </div>
        )}
      </div>

      <div className="p-3">
        <p className="truncate text-sm font-500 text-ink">{product.name}</p>
        <p className="mb-1 text-xs capitalize text-muted">{product.category}</p>
        <div className="flex items-center gap-2">
          <span className="text-sm font-600 text-ink">${finalPrice}</span>
          {hasDiscount && (
            <span className="text-xs text-muted line-through">
              ${product.price.toFixed(2)}
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
