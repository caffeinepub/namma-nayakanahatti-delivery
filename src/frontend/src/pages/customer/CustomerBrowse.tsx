import { useEffect, useState } from "react";
import type { CartItem } from "../../App";
import type { Product } from "../../backend";
import { useActor } from "../../hooks/useActor";

const CATEGORIES = [
  { key: "templeKits", icon: "🪔", label: "Temple Kits" },
  { key: "groceries", icon: "🛒", label: "Groceries" },
  { key: "hotMeals", icon: "🍱", label: "Hot Meals" },
  { key: "medicines", icon: "💊", label: "Medicines" },
];

type Props = {
  initialCategory: string | null;
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
};

export default function CustomerBrowse({
  initialCategory,
  cart,
  setCart,
}: Props) {
  const { actor } = useActor();
  const [selectedCat, setSelectedCat] = useState(
    initialCategory || "templeKits",
  );
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (initialCategory) setSelectedCat(initialCategory);
  }, [initialCategory]);

  useEffect(() => {
    if (!actor) return;
    setLoading(true);
    actor.getAllProducts().then((ps) => {
      setProducts(
        ps.filter((p) => p.isAvailable && p.category === selectedCat),
      );
      setLoading(false);
    });
  }, [actor, selectedCat]);

  function addToCart(p: Product) {
    setCart((prev) => {
      const existing = prev.find((c) => c.productId === p.id);
      if (existing)
        return prev.map((c) =>
          c.productId === p.id ? { ...c, quantity: c.quantity + 1 } : c,
        );
      return [
        ...prev,
        { productId: p.id, quantity: 1, price: p.price, name: p.name },
      ];
    });
  }

  function getQty(id: bigint) {
    return cart.find((c) => c.productId === id)?.quantity || 0;
  }

  function removeFromCart(id: bigint) {
    setCart((prev) =>
      prev
        .map((c) =>
          c.productId === id ? { ...c, quantity: c.quantity - 1 } : c,
        )
        .filter((c) => c.quantity > 0),
    );
  }

  return (
    <div className="px-4 pt-5">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Browse Items</h2>

      {/* Category filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            type="button"
            key={cat.key}
            onClick={() => setSelectedCat(cat.key)}
            className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
              selectedCat === cat.key
                ? "bg-orange-500 text-white border-orange-500"
                : "bg-white text-gray-600 border-gray-200"
            }`}
          >
            <span>{cat.icon}</span> {cat.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : products.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-4xl mb-2">🛍️</p>
          <p className="text-gray-500 text-sm">No items in this category yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((p) => {
            const qty = getQty(p.id);
            return (
              <div
                key={p.id.toString()}
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
              >
                <div className="flex items-start gap-3">
                  <div className="w-16 h-16 bg-orange-50 rounded-xl flex items-center justify-center text-3xl flex-shrink-0">
                    {CATEGORIES.find((c) => c.key === p.category)?.icon}
                  </div>
                  <div className="flex-1">
                    <p className="font-semibold text-gray-800 text-sm">
                      {p.name}
                    </p>
                    <p className="text-xs text-gray-400 mt-0.5">
                      {p.description}
                    </p>
                    <p className="text-orange-500 font-bold text-sm mt-1">
                      ₹{p.price}
                    </p>
                    <p className="text-xs text-gray-400">
                      Stock: {p.stockQuantity.toString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {qty > 0 ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => removeFromCart(p.id)}
                          className="w-7 h-7 bg-orange-100 text-orange-600 rounded-full font-bold text-sm"
                        >
                          -
                        </button>
                        <span className="text-sm font-semibold w-4 text-center">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(p)}
                          className="w-7 h-7 bg-orange-500 text-white rounded-full font-bold text-sm"
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToCart(p)}
                        className="bg-orange-500 text-white text-xs px-4 py-2 rounded-xl font-medium"
                      >
                        Add
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
