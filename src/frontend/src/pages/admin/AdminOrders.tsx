import type { Principal } from "@icp-sdk/core/principal";
import { useEffect, useState } from "react";
import type { Order, User } from "../../backend";
import { OrderStatus, UserRole } from "../../backend";
import { useActor } from "../../hooks/useActor";

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700",
  confirmed: "bg-blue-100 text-blue-700",
  assignedAgent: "bg-purple-100 text-purple-700",
  pickedUp: "bg-orange-100 text-orange-700",
  inTransit: "bg-orange-200 text-orange-800",
  delivered: "bg-green-100 text-green-700",
  cancelled: "bg-red-100 text-red-700",
};

export default function AdminOrders() {
  const { actor } = useActor();
  const [orders, setOrders] = useState<Order[]>([]);
  const [_agents, setAgents] = useState<User[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [loading, setLoading] = useState(true);
  const [assigning, setAssigning] = useState<string | null>(null);
  const [selectedAgent, setSelectedAgent] = useState<Record<string, string>>(
    {},
  );

  useEffect(() => {
    if (!actor) return;
    Promise.all([actor.getAllOrders(), actor.isCallerAdmin()]).then(([os]) => {
      setOrders(os.sort((a, b) => Number(b.createdAt - a.createdAt)));
      setLoading(false);
    });
    // We can't list all users directly, so agents list will be empty for now
    setAgents([]);
  }, [actor]);

  const filtered =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  async function assignAgent(orderId: bigint, agentPrincipalStr: string) {
    if (!actor || !agentPrincipalStr) return;
    setAssigning(orderId.toString());
    try {
      const { Principal } = await import("@icp-sdk/core/principal");
      const agentPrincipal: Principal = Principal.fromText(agentPrincipalStr);
      await actor.assignAgentToOrder(orderId, agentPrincipal);
      const updated = await actor.getAllOrders();
      setOrders(updated.sort((a, b) => Number(b.createdAt - a.createdAt)));
    } catch {
      /* ignore */
    }
    setAssigning(null);
  }

  async function updateStatus(orderId: bigint, status: OrderStatus) {
    if (!actor) return;
    await actor.updateOrderStatus(orderId, status);
    const updated = await actor.getAllOrders();
    setOrders(updated.sort((a, b) => Number(b.createdAt - a.createdAt)));
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-800 mb-4">Order Management</h2>

      {/* Filter pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-4">
        {[
          "all",
          OrderStatus.pending,
          OrderStatus.confirmed,
          OrderStatus.assignedAgent,
          OrderStatus.inTransit,
          OrderStatus.delivered,
          OrderStatus.cancelled,
        ].map((s) => (
          <button
            type="button"
            key={s}
            onClick={() => setFilter(s)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium border ${
              filter === s
                ? "bg-orange-500 text-white border-orange-500"
                : "bg-white text-gray-600 border-gray-200"
            }`}
          >
            {s === "all" ? "All" : s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 text-gray-400">No orders found</div>
      ) : (
        <div className="space-y-3">
          {filtered.map((order) => (
            <div
              key={order.id.toString()}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="font-semibold text-gray-800">
                  Order #{order.id.toString()}
                </p>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-600"}`}
                >
                  {order.status}
                </span>
              </div>
              <p className="text-xs text-gray-400 mb-1">
                📍 {order.deliveryAddress}
              </p>
              <p className="text-xs text-gray-400 mb-2">
                {order.items.length} items · ₹{order.totalAmount} ·{" "}
                {order.paymentMethod}
              </p>

              {/* Assign agent */}
              {(order.status === OrderStatus.pending ||
                order.status === OrderStatus.confirmed) && (
                <div className="bg-gray-50 rounded-xl p-3 mt-2">
                  <p className="text-xs text-gray-500 mb-2">
                    Assign Delivery Agent (Principal ID)
                  </p>
                  <div className="flex gap-2">
                    <input
                      value={selectedAgent[order.id.toString()] || ""}
                      onChange={(e) =>
                        setSelectedAgent((prev) => ({
                          ...prev,
                          [order.id.toString()]: e.target.value,
                        }))
                      }
                      placeholder="Agent Principal ID"
                      className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-orange-400"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        assignAgent(
                          order.id,
                          selectedAgent[order.id.toString()] || "",
                        )
                      }
                      disabled={assigning === order.id.toString()}
                      className="bg-orange-500 text-white text-xs px-3 py-2 rounded-lg font-medium disabled:opacity-50"
                    >
                      {assigning === order.id.toString() ? "..." : "Assign"}
                    </button>
                  </div>
                </div>
              )}

              {/* Status actions */}
              {order.status === OrderStatus.pending && (
                <button
                  type="button"
                  onClick={() => updateStatus(order.id, OrderStatus.confirmed)}
                  className="mt-2 w-full py-2 bg-blue-500 text-white rounded-xl text-xs font-medium"
                >
                  Confirm Order
                </button>
              )}
              {order.status === OrderStatus.confirmed && (
                <button
                  type="button"
                  onClick={() => updateStatus(order.id, OrderStatus.cancelled)}
                  className="mt-2 w-full py-2 border border-red-200 text-red-500 rounded-xl text-xs font-medium"
                >
                  Cancel Order
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
