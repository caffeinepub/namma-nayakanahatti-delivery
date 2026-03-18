import { useEffect, useState } from "react";
import { useActor } from "../../hooks/useActor";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";

export default function AgentEarnings() {
  const { actor } = useActor();
  const { identity } = useInternetIdentity();
  const [stats, setStats] = useState<{
    totalEarnings: number;
    deliveriesCompleted: bigint;
  } | null>(null);
  const [profile, setProfile] = useState<{
    name: string;
    earnings: number;
  } | null>(null);

  useEffect(() => {
    if (!actor || !identity) return;
    const principal = identity.getPrincipal();
    Promise.all([
      actor.getAgentStats(principal),
      actor.getCallerUserProfile(),
    ]).then(([s, p]) => {
      setStats(s);
      if (p) setProfile({ name: p.name, earnings: p.earnings });
    });
  }, [actor, identity]);

  return (
    <div className="px-4 pt-5">
      <h2 className="text-lg font-bold text-gray-800 mb-4">💰 Earnings</h2>

      <div className="bg-gradient-to-r from-orange-400 to-amber-500 rounded-2xl p-5 text-white mb-4">
        <p className="text-sm font-medium opacity-90">Total Earnings</p>
        <p className="text-4xl font-bold mt-1">
          ₹{stats?.totalEarnings ?? profile?.earnings ?? 0}
        </p>
        <p className="text-sm opacity-80 mt-3">
          🚚 {stats?.deliveriesCompleted?.toString() ?? 0} deliveries completed
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-3xl font-bold text-orange-500">
            {stats?.deliveriesCompleted?.toString() ?? 0}
          </p>
          <p className="text-xs text-gray-500 mt-1">Total Deliveries</p>
        </div>
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 text-center">
          <p className="text-3xl font-bold text-green-500">
            ₹
            {stats
              ? Math.round(
                  stats.totalEarnings /
                    Math.max(1, Number(stats.deliveriesCompleted)),
                )
              : 0}
          </p>
          <p className="text-xs text-gray-500 mt-1">Avg. Per Delivery</p>
        </div>
      </div>
    </div>
  );
}
