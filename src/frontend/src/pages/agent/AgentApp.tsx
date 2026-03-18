import { useState } from "react";
import AgentEarnings from "./AgentEarnings";
import AgentHistory from "./AgentHistory";
import AgentOrders from "./AgentOrders";
import AgentProfile from "./AgentProfile";

export default function AgentApp() {
  const [tab, setTab] = useState<"orders" | "history" | "earnings" | "profile">(
    "orders",
  );

  const navItems = [
    { key: "orders", icon: "📦", label: "Orders" },
    { key: "history", icon: "📄", label: "History" },
    { key: "earnings", icon: "💰", label: "Earnings" },
    { key: "profile", icon: "👤", label: "Profile" },
  ] as const;

  return (
    <div className="app-container">
      <div className="page-content">
        {tab === "orders" && <AgentOrders />}
        {tab === "history" && <AgentHistory />}
        {tab === "earnings" && <AgentEarnings />}
        {tab === "profile" && <AgentProfile />}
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
