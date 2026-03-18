import { useEffect, useState } from "react";
import type { Order, SupportTicket } from "../../backend";
import { OrderStatus } from "../../backend";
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

const STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  assignedAgent: "Agent Assigned",
  pickedUp: "Picked Up",
  inTransit: "In Transit",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function CustomerOrders() {
  const { actor } = useActor();
  const [orders, setOrders] = useState<Order[]>([]);
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSupport, setShowSupport] = useState(false);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!actor) return;
    Promise.all([actor.getMyOrders(), actor.getMySupportTickets()]).then(
      ([os, ts]) => {
        setOrders(os.sort((a, b) => Number(b.createdAt - a.createdAt)));
        setTickets(ts);
        setLoading(false);
      },
    );
  }, [actor]);

  async function submitTicket() {
    if (!actor || !subject || !description) return;
    setSubmitting(true);
    await actor.submitSupportTicket(subject, description, null);
    setSubject("");
    setDescription("");
    setShowSupport(false);
    actor.getMySupportTickets().then(setTickets);
    setSubmitting(false);
  }

  return (
    <div className="px-4 pt-5">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-bold text-gray-800">📦 My Orders</h2>
        <button
          type="button"
          onClick={() => setShowSupport(!showSupport)}
          className="text-xs bg-orange-100 text-orange-600 px-3 py-1.5 rounded-lg font-medium"
        >
          {showSupport ? "Hide" : "🎟️ Support"}
        </button>
      </div>

      {showSupport && (
        <div className="bg-white rounded-2xl p-4 mb-4 shadow-sm border border-orange-100">
          <h3 className="font-semibold text-gray-700 mb-3 text-sm">
            Submit Support Ticket
          </h3>
          <input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm mb-2 focus:outline-none focus:ring-2 focus:ring-orange-400"
            placeholder="Subject"
          />
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full border border-gray-200 rounded-xl p-3 text-sm mb-3 resize-none focus:outline-none focus:ring-2 focus:ring-orange-400"
            rows={3}
            placeholder="Describe your issue..."
          />
          <button
            type="button"
            onClick={submitTicket}
            disabled={submitting || !subject || !description}
            className="w-full bg-orange-500 text-white py-2 rounded-xl text-sm font-medium disabled:opacity-50"
          >
            {submitting ? "Submitting..." : "Submit Ticket"}
          </button>
          {tickets.length > 0 && (
            <div className="mt-3">
              <p className="text-xs font-medium text-gray-500 mb-2">
                Your Tickets
              </p>
              {tickets.map((t) => (
                <div
                  key={t.id.toString()}
                  className="bg-gray-50 rounded-xl p-2 mb-1"
                >
                  <p className="text-xs font-semibold text-gray-700">
                    {t.subject}
                  </p>
                  <span className="text-xs text-gray-400">{t.status}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading orders...</div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-4xl mb-2">📦</p>
          <p className="text-gray-500 text-sm">No orders yet</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => (
            <div
              key={order.id.toString()}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
            >
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm font-semibold text-gray-800">
                  Order #{order.id.toString()}
                </p>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium ${STATUS_COLORS[order.status] || "bg-gray-100 text-gray-600"}`}
                >
                  {STATUS_LABELS[order.status] || order.status}
                </span>
              </div>
              <p className="text-xs text-gray-400 mb-1">
                {order.items.length} item(s)
              </p>
              <p className="text-xs text-gray-400 mb-2">
                📍 {order.deliveryAddress}
              </p>
              <div className="flex items-center justify-between">
                <p className="text-sm font-bold text-orange-500">
                  ₹{order.totalAmount}
                </p>
                <p className="text-xs text-gray-400">
                  {order.paymentMethod.toUpperCase()}
                </p>
              </div>
              {order.status === OrderStatus.delivered && (
                <div className="mt-2 bg-green-50 rounded-xl px-3 py-2">
                  <p className="text-xs text-green-600 font-medium">
                    ✅ Delivered successfully!
                  </p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
