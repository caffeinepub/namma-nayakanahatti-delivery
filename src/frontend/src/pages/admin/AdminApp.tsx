import { useState } from "react";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";
import AdminDashboard from "./AdminDashboard";
import AdminOrders from "./AdminOrders";
import AdminProducts from "./AdminProducts";
import AdminReports from "./AdminReports";
import AdminSupport from "./AdminSupport";
import AdminUsers from "./AdminUsers";

const TABS = [
  { key: "dashboard", icon: "📊", label: "Dashboard" },
  { key: "orders", icon: "📦", label: "Orders" },
  { key: "products", icon: "🛍️", label: "Products" },
  { key: "users", icon: "👥", label: "Users" },
  { key: "support", icon: "🎟️", label: "Support" },
  { key: "reports", icon: "📈", label: "Reports" },
] as const;

export default function AdminApp() {
  const [tab, setTab] = useState<(typeof TABS)[number]["key"]>("dashboard");
  const { clear } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-[#FAF7F2]">
      {/* Top header */}
      <header className="bg-white border-b border-gray-100 px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-sm">
        <div>
          <p className="text-xs text-orange-500 font-medium">Admin Panel</p>
          <h1 className="text-base font-bold text-gray-800">
            Namma Nayakanahatti
          </h1>
        </div>
        <button
          type="button"
          onClick={clear}
          className="text-xs text-red-400 border border-red-200 px-3 py-1.5 rounded-lg"
        >
          🚪 Logout
        </button>
      </header>

      {/* Tab nav */}
      <div className="bg-white border-b border-gray-100 px-4 overflow-x-auto">
        <div className="flex gap-1 py-2 min-w-max">
          {TABS.map((t) => (
            <button
              type="button"
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-colors ${
                tab === t.key
                  ? "bg-orange-500 text-white"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              <span>{t.icon}</span> {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="p-4">
        {tab === "dashboard" && <AdminDashboard />}
        {tab === "orders" && <AdminOrders />}
        {tab === "products" && <AdminProducts />}
        {tab === "users" && <AdminUsers />}
        {tab === "support" && <AdminSupport />}
        {tab === "reports" && <AdminReports />}
      </div>
    </div>
  );
}
