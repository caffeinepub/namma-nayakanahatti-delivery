import { useEffect, useState } from "react";
import type { SupportTicket } from "../../backend";
import { TicketStatus } from "../../backend";
import { useActor } from "../../hooks/useActor";

const STATUS_COLORS: Record<string, string> = {
  open: "bg-red-100 text-red-700",
  inProgress: "bg-yellow-100 text-yellow-700",
  resolved: "bg-green-100 text-green-700",
};

export default function AdminSupport() {
  const { actor } = useActor();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    if (!actor) return;
    actor.getAllSupportTickets().then((ts) => {
      setTickets(ts.sort((a, b) => Number(b.createdAt - a.createdAt)));
      setLoading(false);
    });
  }, [actor]);

  async function changeStatus(id: bigint, status: TicketStatus) {
    if (!actor) return;
    setUpdating(id.toString());
    await actor.updateTicketStatus(id, status);
    const updated = await actor.getAllSupportTickets();
    setTickets(updated.sort((a, b) => Number(b.createdAt - a.createdAt)));
    setUpdating(null);
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-800 mb-4">Support Tickets</h2>

      {loading ? (
        <div className="text-center py-12 text-gray-400">Loading...</div>
      ) : tickets.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-4xl mb-2">🎟️</p>
          <p className="text-gray-500 text-sm">No support tickets</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => (
            <div
              key={t.id.toString()}
              className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100"
            >
              <div className="flex items-start justify-between mb-2">
                <p className="font-semibold text-gray-800 text-sm flex-1 pr-2">
                  {t.subject}
                </p>
                <span
                  className={`text-xs px-2.5 py-1 rounded-full font-medium flex-shrink-0 ${STATUS_COLORS[t.status] || "bg-gray-100"}`}
                >
                  {t.status}
                </span>
              </div>
              <p className="text-xs text-gray-500 mb-3">{t.description}</p>
              {t.orderId && (
                <p className="text-xs text-gray-400 mb-2">
                  Order #{t.orderId.toString()}
                </p>
              )}

              {t.status !== TicketStatus.resolved && (
                <div className="flex gap-2">
                  {t.status === TicketStatus.open && (
                    <button
                      type="button"
                      onClick={() =>
                        changeStatus(t.id, TicketStatus.inProgress)
                      }
                      disabled={updating === t.id.toString()}
                      className="flex-1 py-2 bg-yellow-100 text-yellow-700 rounded-xl text-xs font-medium"
                    >
                      Mark In Progress
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => changeStatus(t.id, TicketStatus.resolved)}
                    disabled={updating === t.id.toString()}
                    className="flex-1 py-2 bg-green-500 text-white rounded-xl text-xs font-medium disabled:opacity-50"
                  >
                    {updating === t.id.toString() ? "..." : "Resolve"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
