"use client";

import { useEffect, useState } from "react";
import { gqlFetch } from "@/lib/gqlFetch";
import AdminProductForm from "@/components/AdminProductForm";

const LIST_QUERY = `
  query AdminProductList {
    adminProductList {
      id
      name
      category
      brand
      price
      discountPercent
      imageUrl
      inStock
      stockCount
      featured
    }
  }
`;

const TOGGLE_FEATURED_MUTATION = `
  mutation ToggleFeatured($id: ID!, $featured: Boolean!) {
    toggleFeatured(id: $id, featured: $featured)
  }
`;

const SET_POSITION_MUTATION = `
  mutation SetProductPosition($id: ID!, $position: Int!) {
    setProductPosition(id: $id, position: $position)
  }
`;

const ADD_MUTATION = `
  mutation AddProduct($input: ProductInput!) {
    addProduct(input: $input) { id }
  }
`;

const UPDATE_MUTATION = `
  mutation UpdateProduct($id: ID!, $input: ProductInput!) {
    updateProduct(id: $id, input: $input) { id }
  }
`;

const DELETE_MUTATION = `
  mutation DeleteProduct($id: ID!) {
    deleteProduct(id: $id)
  }
`;

export default function AdminPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);

  async function loadProducts() {
    setLoading(true);
    const data = await gqlFetch(LIST_QUERY);
    setProducts(data.adminProductList);
    setLoading(false);
  }

  useEffect(() => {
    loadProducts();
  }, []);

  async function handleSave(input) {
    if (editingProduct) {
      await gqlFetch(UPDATE_MUTATION, { id: editingProduct.id, input });
    } else {
      await gqlFetch(ADD_MUTATION, { input });
    }
    setFormOpen(false);
    setEditingProduct(null);
    loadProducts();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this product? This can't be undone.")) return;
    await gqlFetch(DELETE_MUTATION, { id });
    loadProducts();
  }

  async function handlePositionChange(id, value) {
    const position = parseInt(value, 10);
    if (!position || position < 1) return;
    await gqlFetch(SET_POSITION_MUTATION, { id, position });
    loadProducts();
  }

  async function handleToggleFeatured(id, current) {
    await gqlFetch(TOGGLE_FEATURED_MUTATION, { id, featured: !current });
    loadProducts();
  }

  return (
    <div className="min-h-screen bg-paper">
      <header className="border-b border-line bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4">
          <h1 className="font-display text-lg font-700 text-ink">
            Product admin
          </h1>
          <button
            onClick={() => {
              setEditingProduct(null);
              setFormOpen(true);
            }}
            className="rounded-full bg-accent px-5 py-2 text-sm font-500 text-white hover:bg-accent-hover"
          >
            + Add product
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-8">
        {loading ? (
          <p className="text-muted">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="text-muted">No products yet. Add your first one.</p>
        ) : (
          <div className="overflow-x-auto rounded-card border border-line bg-white">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-muted">
                  <th className="px-4 py-3">Order</th>
                  <th className="px-4 py-3">Featured</th>
                  <th className="px-4 py-3">Product</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Discount</th>
                  <th className="px-4 py-3">Stock</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3"></th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, index) => (
                  <tr key={p.id} className="border-b border-line last:border-0">
                    <td className="px-4 py-3">
                      <input
                        type="number"
                        min="1"
                        key={`${p.id}-${index}`}
                        defaultValue={index + 1}
                        onBlur={(e) => handlePositionChange(p.id, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") e.target.blur();
                        }}
                        className="w-14 rounded-lg border border-line px-2 py-1 text-center text-sm outline-none focus:border-accent"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => handleToggleFeatured(p.id, p.featured)}
                        aria-label={p.featured ? "Remove from default picks" : "Mark as default pick"}
                        title={p.featured ? "Shown to first-time visitors" : "Not a default pick"}
                        className={`text-lg ${p.featured ? "text-coral" : "text-line hover:text-muted"}`}
                      >
                        {p.featured ? "★" : "☆"}
                      </button>
                    </td>
                    <td className="flex items-center gap-3 px-4 py-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                      <span className="font-500 text-ink">{p.name}</span>
                    </td>
                    <td className="px-4 py-3 capitalize text-muted">{p.category}</td>
                    <td className="px-4 py-3 text-ink">${p.price.toFixed(2)}</td>
                    <td className="px-4 py-3 text-ink">
                      {p.discountPercent > 0 ? `${p.discountPercent}%` : "-"}
                    </td>
                    <td className="px-4 py-3 text-ink">{p.stockCount}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2 py-1 text-xs font-500 ${
                          p.inStock
                            ? "bg-success-light text-success"
                            : "bg-line text-muted"
                        }`}
                      >
                        {p.inStock ? "Available" : "Out of stock"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          setEditingProduct(p);
                          setFormOpen(true);
                        }}
                        className="mr-3 text-accent hover:underline"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-coral hover:underline"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {formOpen && (
        <AdminProductForm
          initial={
            editingProduct
              ? {
                  ...editingProduct,
                  price: String(editingProduct.price),
                  discountPercent: String(editingProduct.discountPercent),
                  stockCount: String(editingProduct.stockCount),
                }
              : null
          }
          onCancel={() => {
            setFormOpen(false);
            setEditingProduct(null);
          }}
          onSave={handleSave}
        />
      )}
    </div>
  );
}
