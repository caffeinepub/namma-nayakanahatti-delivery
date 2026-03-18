import { useState } from "react";
import type { CartItem } from "../../App";
import CustomerBrowse from "./CustomerBrowse";
import CustomerCart from "./CustomerCart";
import CustomerHome from "./CustomerHome";
import CustomerOrders from "./CustomerOrders";
import CustomerProfile from "./CustomerProfile";

type Props = {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
};

export default function CustomerApp({ cart, setCart }: Props) {
  const [tab, setTab] = useState<
    "home" | "browse" | "cart" | "orders" | "profile"
  >("home");
  const [browseCategory, setBrowseCategory] = useState<string | null>(null);

  const navItems = [
    { key: "home", icon: "🏠", label: "Home" },
    { key: "browse", icon: "🔍", label: "Browse" },
    {
      key: "cart",
      icon: "🛒",
      label: `Cart${cart.length > 0 ? ` (${cart.length})` : ""}`,
    },
    { key: "orders", icon: "📦", label: "Orders" },
    { key: "profile", icon: "👤", label: "Profile" },
  ] as const;

  function handleCategorySelect(cat: string) {
    setBrowseCategory(cat);
    setTab("browse");
  }

  return (
    <div className="app-container">
      <div className="page-content">
        {tab === "home" && (
          <CustomerHome onCategorySelect={handleCategorySelect} cart={cart} />
        )}
        {tab === "browse" && (
          <CustomerBrowse
            initialCategory={browseCategory}
            cart={cart}
            setCart={setCart}
          />
        )}
        {tab === "cart" && (
          <CustomerCart
            cart={cart}
            setCart={setCart}
            onOrderPlaced={() => setTab("orders")}
          />
        )}
        {tab === "orders" && <CustomerOrders />}
        {tab === "profile" && <CustomerProfile />}
      </div>

      <nav className="bottom-nav">
        {navItems.map((item) => (
          <button
            type="button"
            key={item.key}
            onClick={() => setTab(item.key as typeof tab)}
            className={`bottom-nav-item ${
              tab === item.key ? "text-orange-500" : "text-gray-400"
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span className="text-[10px] font-medium">{item.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
