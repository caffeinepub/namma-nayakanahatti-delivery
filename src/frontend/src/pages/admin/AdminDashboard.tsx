import { useEffect, useState } from "react";
import type { Order } from "../../backend";
import { OrderStatus } from "../../backend";
import { useActor } from "../../hooks/useActor";

export default function AdminDashboard() {
  const { actor } = useActor();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!actor) return;
    actor.getAllOrders().then((os) => {
      setOrders(os);
      setLoading(false);
    });
  }, [actor]);

  const pending = orders.filter((o) => o.status === OrderStatus.pending).length;
  const active = orders.filter((o) =>
    [
      OrderStatus.assignedAgent,
      OrderStatus.pickedUp,
      OrderStatus.inTransit,
    ].includes(o.status),
  ).length;
  const delivered = orders.filter(
    (o) => o.status === OrderStatus.delivered,
  ).length;
  const revenue = orders
    .filter((o) => o.status === OrderStatus.delivered)
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const recentOrders = [...orders]
    .sort((a, b) => Number(b.createdAt - a.createdAt))
    .slice(0, 10);

  const STATUS_COLORS: Record<string, string> = {
    pending: "bg-yellow-100 text-yellow-700",
    confirmed: "bg-blue-100 text-blue-700",
    assignedAgent: "bg-purple-100 text-purple-700",
    pickedUp: "bg-orange-100 text-orange-700",
    inTransit: "bg-orange-200 text-orange-800",
    delivered: "bg-green-100 text-green-700",
    cancelled: "bg-red-100 text-red-700",
  };

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-800 mb-4">
        Dashboard Overview
      </h2>

      <div className="grid grid-cols-2 gap-3 mb-5">
        {[
          {
            label: "Total Orders",
            value: orders.length,
            icon: "📦",
            color: "bg-blue-50 border-blue-100",
          },
          {
            label: "Pending",
            value: pending,
            icon: "⏳",
            color: "bg-yellow-50 border-yellow-100",
          },
          {
            label: "Active",
            value: active,
            icon: "🚚",
            color: "bg-orange-50 border-orange-100",
          },
          {
            label: "Revenue",
            value: `₹${revenue}`,
            icon: "💰",
            color: "bg-green-50 border-green-100",
          },
        ].map((m) => (
          <div key={m.label} className={`${m.color} border rounded-2xl p-4`}>
            <p className="text-2xl">{m.icon}</p>
            <p className="text-xl font-bold text-gray-800 mt-1">{m.value}</p>
            <p className="text-xs text-gray-500">{m.label}</p>
          </div>
        ))}
      </div>

      <div className="bg-green-50 border border-green-100 rounded-2xl p-3 mb-5 text-center">
        <p className="text-sm font-semibold text-green-700">
          ✅ {delivered} orders delivered successfully
        </p>
      </div>

      <h3 className="font-semibold text-gray-700 mb-3">Recent Orders</h3>
      {loading ? (
        <div className="text-center py-8 text-gray-400">Loading...</div>
      ) : (
        <div className="space-y-2">
          {recentOrders.map((o) => (
            <div
              key={o.id.toString()}
              className="bg-white rounded-xl p-3 border border-gray-100 flex items-center justify-between"
            >
              <div>
                <p className="text-sm font-semibold text-gray-700">
                  #{o.id.toString()}
                </p>
                <p className="text-xs text-gray-400">
                  {o.items.length} items · ₹{o.totalAmount}
                </p>
              </div>
              <span
                className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[o.status] || "bg-gray-100 text-gray-600"}`}
              >
                {o.status}
              </span>
            </div>
          ))}
          {orders.length === 0 && (
            <p className="text-center text-gray-400 text-sm py-6">
              No orders yet
            </p>
          )}
        </div>
      )}
    </div>
  );
}
