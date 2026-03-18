import { useEffect, useState } from "react";
import type { CategoryType } from "../../backend";
import { useActor } from "../../hooks/useActor";

const CAT_ICONS: Record<string, string> = {
  templeKits: "🪔",
  groceries: "🛒",
  hotMeals: "🍱",
  medicines: "💊",
};

const CAT_LABELS: Record<string, string> = {
  templeKits: "Temple Kits",
  groceries: "Groceries",
  hotMeals: "Hot Meals",
  medicines: "Medicines",
};

export default function AdminReports() {
  const { actor } = useActor();
  const [analytics, setAnalytics] = useState<{
    totalOrders: bigint;
    ordersByCategory: [CategoryType, bigint][];
    totalRevenue: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!actor) return;
    actor.getAnalytics().then((a) => {
      setAnalytics(a);
      setLoading(false);
    });
  }, [actor]);

  const maxOrders = analytics
    ? Math.max(1, ...analytics.ordersByCategory.map(([, n]) => Number(n)))
    : 1;

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-800 mb-4">
        📈 Reports & Analytics
      </h2>

      {loading ? (
        <div className="text-center py-12 text-gray-400">
          Loading analytics...
        </div>
      ) : !analytics ? (
        <div className="text-center py-12 text-gray-400">No data available</div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-gradient-to-br from-orange-400 to-amber-500 rounded-2xl p-4 text-white">
              <p className="text-3xl font-bold">
                {analytics.totalOrders.toString()}
              </p>
              <p className="text-sm opacity-80 mt-1">Total Orders</p>
            </div>
            <div className="bg-gradient-to-br from-green-400 to-emerald-500 rounded-2xl p-4 text-white">
              <p className="text-3xl font-bold">₹{analytics.totalRevenue}</p>
              <p className="text-sm opacity-80 mt-1">Total Revenue</p>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100">
            <h3 className="font-semibold text-gray-700 mb-4">
              Orders by Category
            </h3>
            <div className="space-y-3">
              {analytics.ordersByCategory.map(([cat, count]) => (
                <div key={cat}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm text-gray-600">
                      {CAT_ICONS[cat]} {CAT_LABELS[cat] || cat}
                    </span>
                    <span className="text-sm font-semibold text-gray-800">
                      {count.toString()} orders
                    </span>
                  </div>
                  <div className="bg-gray-100 rounded-full h-2">
                    <div
                      className="bg-orange-500 h-2 rounded-full transition-all"
                      style={{
                        width: `${Math.round((Number(count) / maxOrders) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
              {analytics.ordersByCategory.length === 0 && (
                <p className="text-gray-400 text-sm text-center py-4">
                  No order data yet
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
