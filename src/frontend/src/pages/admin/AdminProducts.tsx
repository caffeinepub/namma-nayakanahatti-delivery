import { useEffect, useState } from "react";
import type { Product } from "../../backend";
import { CategoryType } from "../../backend";
import { useActor } from "../../hooks/useActor";

const CATEGORIES = [
  { key: CategoryType.templeKits, icon: "🪔", label: "Temple Kits" },
  { key: CategoryType.groceries, icon: "🛒", label: "Groceries" },
  { key: CategoryType.hotMeals, icon: "🍱", label: "Hot Meals" },
  { key: CategoryType.medicines, icon: "💊", label: "Medicines" },
];

const EMPTY_FORM = {
  name: "",
  description: "",
  category: CategoryType.templeKits,
  price: "",
  stock: "",
  imageUrl: "",
  isAvailable: true,
};

export default function AdminProducts() {
  const { actor } = useActor();
  const [products, setProducts] = useState<Product[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState<string>("all");

  async function fetchProducts() {
    if (!actor) return;
    actor.getAllProducts().then(setProducts);
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  useEffect(() => {
    fetchProducts();
  }, [actor]);

  function openAdd() {
    setEditing(null);
    setForm({ ...EMPTY_FORM });
    setShowForm(true);
  }

  function openEdit(p: Product) {
    setEditing(p);
    setForm({
      name: p.name,
      description: p.description,
      category: p.category,
      price: p.price.toString(),
      stock: p.stockQuantity.toString(),
      imageUrl: p.imageUrl,
      isAvailable: p.isAvailable,
    });
    setShowForm(true);
  }

  async function saveProduct() {
    if (!actor) return;
    setSaving(true);
    try {
      if (editing) {
        await actor.updateProduct(
          editing.id,
          form.name,
          form.description,
          form.category as CategoryType,
          Number(form.price),
          BigInt(form.stock || "0"),
          form.isAvailable,
          form.imageUrl,
        );
      } else {
        await actor.addProduct(
          form.name,
          form.description,
          form.category as CategoryType,
          Number(form.price),
          BigInt(form.stock || "0"),
          form.imageUrl,
        );
      }
      await fetchProducts();
      setShowForm(false);
    } catch {
      /* ignore */
    }
    setSaving(false);
  }

  async function deleteProduct(id: bigint) {
    if (!actor || !confirm("Delete this product?")) return;
    await actor.deleteProduct(id);
    await fetchProducts();
  }

  const filtered =
    filterCat === "all"
      ? products
      : products.filter((p) => p.category === filterCat);

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-800">Products</h2>
        <button
          type="button"
          onClick={openAdd}
          className="bg-orange-500 text-white text-xs px-4 py-2 rounded-xl font-medium"
        >
          + Add Product
        </button>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        <button
          type="button"
          onClick={() => setFilterCat("all")}
          className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border ${filterCat === "all" ? "bg-orange-500 text-white border-orange-500" : "bg-white text-gray-600 border-gray-200"}`}
        >
          All
        </button>
        {CATEGORIES.map((c) => (
          <button
            type="button"
            key={c.key}
            onClick={() => setFilterCat(c.key)}
            className={`flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium border ${
              filterCat === c.key
                ? "bg-orange-500 text-white border-orange-500"
                : "bg-white text-gray-600 border-gray-200"
            }`}
          >
            {c.icon} {c.label}
          </button>
        ))}
      </div>

      {/* Add/Edit form */}
      {showForm && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-orange-100 mb-4">
          <h3 className="font-semibold text-gray-700 mb-3">
            {editing ? "Edit Product" : "Add New Product"}
          </h3>
          <div className="space-y-3">
            <input
              value={form.name}
              onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="Product name"
            />
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              className="w-full border border-gray-200 rounded-xl p-3 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-orange-400"
              rows={2}
              placeholder="Description"
            />
            <select
              value={form.category}
              onChange={(e) =>
                setForm((f) => ({
                  ...f,
                  category: e.target.value as CategoryType,
                }))
              }
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            >
              {CATEGORIES.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.icon} {c.label}
                </option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                value={form.price}
                onChange={(e) =>
                  setForm((f) => ({ ...f, price: e.target.value }))
                }
                className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="Price (₹)"
              />
              <input
                type="number"
                value={form.stock}
                onChange={(e) =>
                  setForm((f) => ({ ...f, stock: e.target.value }))
                }
                className="border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="Stock qty"
              />
            </div>
            <input
              value={form.imageUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, imageUrl: e.target.value }))
              }
              className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="Image URL (optional)"
            />
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={form.isAvailable}
                onChange={(e) =>
                  setForm((f) => ({ ...f, isAvailable: e.target.checked }))
                }
                className="rounded"
              />
              Available for ordering
            </label>
          </div>
          <div className="flex gap-2 mt-4">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={saveProduct}
              disabled={saving}
              className="flex-1 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-medium disabled:opacity-50"
            >
              {saving ? "Saving..." : editing ? "Update" : "Add Product"}
            </button>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((p) => (
          <div
            key={p.id.toString()}
            className="bg-white rounded-2xl p-3 shadow-sm border border-gray-100 flex items-center gap-3"
          >
            <div className="w-12 h-12 bg-orange-50 rounded-xl flex items-center justify-center text-2xl flex-shrink-0">
              {CATEGORIES.find((c) => c.key === p.category)?.icon}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">{p.name}</p>
              <p className="text-xs text-gray-400">
                ₹{p.price} · Stock: {p.stockQuantity.toString()}
              </p>
              <span
                className={`text-xs px-2 py-0.5 rounded-full ${p.isAvailable ? "bg-green-100 text-green-600" : "bg-gray-100 text-gray-500"}`}
              >
                {p.isAvailable ? "Available" : "Unavailable"}
              </span>
            </div>
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => openEdit(p)}
                className="text-xs text-blue-500 border border-blue-200 px-2.5 py-1 rounded-lg"
              >
                ✏️ Edit
              </button>
              <button
                type="button"
                onClick={() => deleteProduct(p.id)}
                className="text-xs text-red-500 border border-red-200 px-2.5 py-1 rounded-lg"
              >
                🗑️ Del
              </button>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="text-center text-gray-400 text-sm py-8">
            No products found
          </p>
        )}
      </div>
    </div>
  );
}
