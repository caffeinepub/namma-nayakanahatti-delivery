import { useEffect, useState } from "react";
import type { Order } from "../../backend";
import { OrderStatus } from "../../backend";
import { useActor } from "../../hooks/useActor";

const ACTIVE_STATUSES = [
  OrderStatus.assignedAgent,
  OrderStatus.pickedUp,
  OrderStatus.inTransit,
];

const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  [OrderStatus.assignedAgent]: OrderStatus.pickedUp,
  [OrderStatus.pickedUp]: OrderStatus.inTransit,
  [OrderStatus.inTransit]: OrderStatus.delivered,
};

const STATUS_LABELS: Record<string, string> = {
  assignedAgent: "New Order - Confirm",
  pickedUp: "Picked Up",
  inTransit: "In Transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const NEXT_ACTION: Partial<Record<string, string>> = {
  assignedAgent: "Mark Picked Up",
  pickedUp: "Mark In Transit",
  inTransit: "Mark Delivered ✅",
};

export default function AgentOrders() {
  const { actor } = useActor();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  async function fetchOrders() {
    if (!actor) return;
    const all = await actor.getAgentOrders();
    setOrders(all.filter((o) => ACTIVE_STATUSES.includes(o.status)));
    setLoading(false);
  }

  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional
  useEffect(() => {
    fetchOrders();
  }, [actor]);

  async function updateStatus(orderId: bigint, newStatus: OrderStatus) {
    if (!actor) return;
    setUpdating(orderId.toString());
    await actor.updateOrderStatus(orderId, newStatus);
    await fetchOrders();
    setUpdating(null);
  }

  async function rejectOrder(orderId: bigint) {
    if (!actor) return;
    setUpdating(orderId.toString());
    await actor.updateOrderStatus(orderId, OrderStatus.cancelled);
    await fetchOrders();
    setUpdating(null);
  }

  if (loading)
    return (
      <div className="text-center py-20 text-gray-400">Loading orders...</div>
    );

  return (
    <div className="px-4 pt-5">
      <h2 className="text-lg font-bold text-gray-800 mb-4">📦 Active Orders</h2>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <div className="text-5xl mb-4">🚦</div>
          <p className="text-gray-500 text-sm">No active orders right now</p>
          <p className="text-gray-400 text-xs mt-1">
            New orders will appear here
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const nextStatus = NEXT_STATUS[order.status];
            const isUpdating = updating === order.id.toString();
            return (
              <div
                key={order.id.toString()}
                className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
              >
                <div className="flex items-center justify-between mb-3">
                  <p className="font-semibold text-gray-800">
                    Order #{order.id.toString()}
                  </p>
                  <span className="text-xs bg-orange-100 text-orange-700 px-2.5 py-1 rounded-full font-medium">
                    {STATUS_LABELS[order.status]}
                  </span>
                </div>

                <div className="bg-gray-50 rounded-xl p-3 mb-3">
                  <p className="text-xs text-gray-500 mb-1">
                    📍 Delivery Address
                  </p>
                  <p className="text-sm text-gray-700 font-medium">
                    {order.deliveryAddress}
                  </p>
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${order.deliveryAddress}, Nayakanahatti`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs text-blue-500 mt-1 inline-block"
                  >
                    🗺️ Open in Google Maps
                  </a>
                </div>

                <div className="flex items-center justify-between mb-3">
                  <p className="text-sm text-gray-600">
                    {order.items.length} item(s)
                  </p>
                  <p className="font-bold text-orange-500">
                    ₹{order.totalAmount}
                  </p>
                </div>

                <div className="text-xs text-gray-400 mb-3 bg-blue-50 rounded-xl p-2">
                  ℹ️ GPS navigation not built-in. Use Google Maps link above for
                  navigation.
                </div>

                <div className="flex gap-2">
                  {order.status === OrderStatus.assignedAgent && (
                    <button
                      type="button"
                      onClick={() => rejectOrder(order.id)}
                      disabled={isUpdating}
                      className="flex-1 py-2.5 border border-red-200 text-red-500 rounded-xl text-sm font-medium disabled:opacity-50"
                    >
                      Reject
                    </button>
                  )}
                  {nextStatus && (
                    <button
                      type="button"
                      onClick={() => updateStatus(order.id, nextStatus)}
                      disabled={isUpdating}
                      className="flex-1 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-semibold disabled:opacity-50"
                    >
                      {isUpdating ? "Updating..." : NEXT_ACTION[order.status]}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
