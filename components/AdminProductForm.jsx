"use client";

import { useState } from "react";

const emptyForm = {
  name: "",
  description: "",
  category: "",
  brand: "",
  price: "",
  discountPercent: "0",
  imageUrl: "",
  inStock: true,
  stockCount: "0",
  featured: false,
};

export default function AdminProductForm({ initial, onCancel, onSave }) {
  const [form, setForm] = useState(initial || emptyForm);
  const [saving, setSaving] = useState(false);

  function update(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    await onSave({
      name: form.name,
      description: form.description,
      category: form.category,
      brand: form.brand,
      price: parseFloat(form.price) || 0,
      discountPercent: parseInt(form.discountPercent) || 0,
      imageUrl: form.imageUrl,
      inStock: !!form.inStock,
      stockCount: parseInt(form.stockCount) || 0,
      featured: !!form.featured,
    });
    setSaving(false);
  }

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-ink/40 px-5">
      <form
        onSubmit={handleSubmit}
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-card bg-white p-6"
      >
        <h2 className="mb-5 font-display text-lg font-700 text-ink">
          {initial ? "Edit product" : "Add product"}
        </h2>

        <div className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-500 text-muted">
              Product name
            </label>
            <input
              required
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="Classic running shoe"
              className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-500 text-muted">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => update("description", e.target.value)}
              placeholder="Short description shown on the product page"
              rows={3}
              className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-500 text-muted">
                Category
              </label>
              <input
                required
                value={form.category}
                onChange={(e) => update("category", e.target.value)}
                placeholder="shoe / tshirt / shirt / women-dress"
                className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-500 text-muted">
                Brand
              </label>
              <input
                value={form.brand}
                onChange={(e) => update("brand", e.target.value)}
                placeholder="Nike"
                className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-500 text-muted">
              Image URL
            </label>
            <input
              required
              value={form.imageUrl}
              onChange={(e) => update("imageUrl", e.target.value)}
              placeholder="https://example.com/shoe.jpg"
              className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
            />
            <p className="mt-1 text-xs text-muted">
              Paste a hosted image link (e.g. from Cloudinary, Imgur, or your own storage).
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="mb-1 block text-xs font-500 text-muted">
                Price ($)
              </label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => update("price", e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-500 text-muted">
                Discount %
              </label>
              <input
                type="number"
                min="0"
                max="90"
                value={form.discountPercent}
                onChange={(e) => update("discountPercent", e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-500 text-muted">
                Stock count
              </label>
              <input
                type="number"
                min="0"
                value={form.stockCount}
                onChange={(e) => update("stockCount", e.target.value)}
                className="w-full rounded-lg border border-line px-3 py-2 text-sm outline-none focus:border-accent"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.inStock}
              onChange={(e) => update("inStock", e.target.checked)}
            />
            Available for purchase
          </label>

          <label className="flex items-center gap-2 text-sm text-ink">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => update("featured", e.target.checked)}
            />
            Show as a default pick for first-time visitors
          </label>
        </div>

        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-line px-5 py-2 text-sm font-500 text-ink hover:border-ink"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-accent px-5 py-2 text-sm font-500 text-white hover:bg-accent-hover disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save product"}
          </button>
        </div>
      </form>
    </div>
  );
}
