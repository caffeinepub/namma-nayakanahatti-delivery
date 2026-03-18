import { useEffect, useState } from "react";
import type { UserProfile } from "../../backend";
import { useActor } from "../../hooks/useActor";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";

export default function AgentProfile() {
  const { actor } = useActor();
  const { clear } = useInternetIdentity();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    if (!actor) return;
    actor.getCallerUserProfile().then(setProfile);
  }, [actor]);

  async function toggleAvailability() {
    if (!actor || !profile) return;
    setToggling(true);
    const updated = { ...profile, isAvailable: !profile.isAvailable };
    await actor.saveCallerUserProfile(updated);
    setProfile(updated);
    setToggling(false);
  }

  return (
    <div className="px-4 pt-5">
      <h2 className="text-lg font-bold text-gray-800 mb-4">👤 Agent Profile</h2>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center text-3xl">
            🛵
          </div>
          <div>
            <p className="font-bold text-gray-800">
              {profile?.name || "Loading..."}
            </p>
            <p className="text-sm text-gray-400">{profile?.phone}</p>
            {profile?.vehicleType && (
              <p className="text-xs text-orange-500 mt-0.5">
                🚗 {profile.vehicleType}
              </p>
            )}
          </div>
        </div>

        <div className="flex items-center justify-between bg-gray-50 rounded-xl p-3">
          <div>
            <p className="text-sm font-semibold text-gray-700">
              Availability Status
            </p>
            <p className="text-xs text-gray-400">
              {profile?.isAvailable
                ? "Currently available"
                : "Currently offline"}
            </p>
          </div>
          <button
            type="button"
            onClick={toggleAvailability}
            disabled={toggling}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-colors ${
              profile?.isAvailable
                ? "bg-green-500 text-white"
                : "bg-gray-200 text-gray-600"
            } disabled:opacity-50`}
          >
            {profile?.isAvailable ? "Online" : "Offline"}
          </button>
        </div>

        {profile && (
          <div className="mt-4 space-y-2">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>📞</span>
              <span>{profile.phone}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>📍</span>
              <span>{profile.address}</span>
            </div>
          </div>
        )}
      </div>

      <div className="bg-orange-50 rounded-2xl p-4 mb-4 text-center">
        <p className="text-sm font-semibold text-orange-700 mb-1">Need Help?</p>
        <p className="text-xs text-gray-500">📞 7483314430</p>
        <p className="text-xs text-gray-500">✉️ kirukumar569@gmail.com</p>
      </div>

      <button
        type="button"
        onClick={clear}
        className="w-full py-3 border border-red-200 text-red-500 rounded-2xl text-sm font-medium"
      >
        🚪 Logout
      </button>
    </div>
  );
}
