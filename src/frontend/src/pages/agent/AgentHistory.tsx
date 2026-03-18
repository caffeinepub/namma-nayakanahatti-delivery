import { useEffect, useState } from "react";
import type { Order } from "../../backend";
import { OrderStatus } from "../../backend";
import { useActor } from "../../hooks/useActor";

export default function AgentHistory() {
  const { actor } = useActor();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!actor) return;
    actor.getAgentOrders().then((all) => {
      setOrders(
        all
          .filter((o) => o.status === OrderStatus.delivered)
          .sort((a, b) => Number(b.updatedAt - a.updatedAt)),
      );
      setLoading(false);
    });
  }, [actor]);

  if (loading)
    return <div className="text-center py-20 text-gray-400">Loading...</div>;

  return (
    <div className="px-4 pt-5">
      <h2 className="text-lg font-bold text-gray-800 mb-4">
        📄 Delivery History
      </h2>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">📄</div>
          <p className="text-gray-500 text-sm">No completed deliveries yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id.toString()}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-gray-800 text-sm">
                  Order #{order.id.toString()}
                </p>
                <span className="text-xs bg-green-100 text-green-700 px-2.5 py-1 rounded-full font-medium">
                  ✅ Delivered
                </span>
              </div>
              <p className="text-xs text-gray-400">
                📍 {order.deliveryAddress}
              </p>
              <div className="flex justify-between items-center mt-2">
                <p className="text-xs text-gray-400">
                  {order.items.length} item(s)
                </p>
                <p className="text-sm font-bold text-orange-500">
                  ₹{order.totalAmount}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
