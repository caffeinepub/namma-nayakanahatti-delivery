import { useEffect, useState } from "react";
import type { CartItem } from "../../App";
import type { Product } from "../../backend";
import { useActor } from "../../hooks/useActor";

const CATEGORIES = [
  {
    key: "templeKits",
    icon: "🪔",
    label: "Temple Kits",
    color: "bg-amber-50 border-amber-200",
  },
  {
    key: "groceries",
    icon: "🛒",
    label: "Groceries",
    color: "bg-green-50 border-green-200",
  },
  {
    key: "hotMeals",
    icon: "🍱",
    label: "Hot Meals",
    color: "bg-red-50 border-red-200",
  },
  {
    key: "medicines",
    icon: "💊",
    label: "Medicines",
    color: "bg-blue-50 border-blue-200",
  },
];

type Props = { onCategorySelect: (cat: string) => void; cart: CartItem[] };

export default function CustomerHome({ onCategorySelect }: Props) {
  const { actor } = useActor();
  const [products, setProducts] = useState<Product[]>([]);
  const [profile, setProfile] = useState<{ name: string } | null>(null);

  useEffect(() => {
    if (!actor) return;
    actor.getCallerUserProfile().then((p) => setProfile(p));
    actor
      .getAllProducts()
      .then((ps) => setProducts(ps.filter((p) => p.isAvailable).slice(0, 6)));
  }, [actor]);

  return (
    <div className="px-4 pt-5">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <p className="text-xs text-gray-500">📍 Nayakanahatti</p>
          <h1 className="text-lg font-bold text-gray-800">
            Hi, {profile?.name || "there"} 👋
          </h1>
        </div>
        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center text-xl">
          👤
        </div>
      </div>

      {/* Search bar */}
      <div className="bg-white border border-gray-200 rounded-2xl flex items-center px-4 py-3 mb-5 shadow-sm">
        <span className="text-gray-400 mr-2">🔍</span>
        <span className="text-sm text-gray-400">Search for items...</span>
      </div>

      {/* Categories */}
      <div className="mb-5">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-gray-800">Categories</h2>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat.key}
              onClick={() => onCategorySelect(cat.key)}
              className={`${cat.color} border rounded-2xl p-4 flex flex-col items-center active:scale-95 transition-transform`}
            >
              <span className="text-3xl mb-2">{cat.icon}</span>
              <span className="text-sm font-semibold text-gray-700">
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Featured products */}
      {products.length > 0 && (
        <div className="mb-4">
          <h2 className="text-base font-bold text-gray-800 mb-3">
            Popular Items
          </h2>
          <div className="space-y-3">
            {products.map((p) => (
              <div
                key={p.id.toString()}
                className="bg-white rounded-2xl p-3 flex items-center gap-3 shadow-sm border border-gray-100"
              >
                <div className="w-14 h-14 bg-orange-50 rounded-xl flex items-center justify-center text-2xl">
                  {CATEGORIES.find((c) => c.key === p.category)?.icon || "📦"}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-800">
                    {p.name}
                  </p>
                  <p className="text-xs text-gray-400">
                    {p.description.slice(0, 40)}...
                  </p>
                  <p className="text-sm font-bold text-orange-500 mt-1">
                    ₹{p.price}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onCategorySelect(p.category)}
                  className="bg-orange-500 text-white text-xs px-3 py-1.5 rounded-lg font-medium"
                >
                  Add
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Footer contact */}
      <div className="text-center py-4 text-xs text-gray-400 border-t border-gray-100 mt-2">
        📞 7483314430 &nbsp;|&nbsp; ✉️ kirukumar569@gmail.com
      </div>
    </div>
  );
}
