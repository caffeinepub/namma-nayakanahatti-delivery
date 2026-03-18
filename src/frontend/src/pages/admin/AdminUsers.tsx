import type { Principal } from "@icp-sdk/core/principal";
import { useState } from "react";
import { UserRole } from "../../backend";
import { useActor } from "../../hooks/useActor";

export default function AdminUsers() {
  const { actor } = useActor();
  const [principalInput, setPrincipalInput] = useState("");
  const [userInfo, setUserInfo] = useState<{
    name: string;
    phone: string;
    email: string;
    role?: UserRole;
  } | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [roleChanging, setRoleChanging] = useState(false);
  const [selectedRole, setSelectedRole] = useState<UserRole>(UserRole.user);

  async function lookupUser() {
    if (!actor || !principalInput.trim()) return;
    setLoading(true);
    setError("");
    setUserInfo(null);
    try {
      const { Principal } = await import("@icp-sdk/core/principal");
      const p: Principal = Principal.fromText(principalInput.trim());
      const [profile, user] = await Promise.all([
        actor.getUserProfile(p),
        actor.getUser(p),
      ]);
      if (profile) {
        setUserInfo({
          name: profile.name,
          phone: profile.phone,
          email: profile.email,
          role: user.role,
        });
        setSelectedRole(user.role || UserRole.user);
      } else {
        setError("User not found");
      }
    } catch {
      setError("Invalid principal or user not found");
    }
    setLoading(false);
  }

  async function assignRole() {
    if (!actor || !principalInput.trim()) return;
    setRoleChanging(true);
    try {
      const { Principal } = await import("@icp-sdk/core/principal");
      const p: Principal = Principal.fromText(principalInput.trim());
      await actor.assignCallerUserRole(p, selectedRole);
      setUserInfo((prev) => (prev ? { ...prev, role: selectedRole } : prev));
    } catch {
      /* ignore */
    }
    setRoleChanging(false);
  }

  return (
    <div>
      <h2 className="text-lg font-bold text-gray-800 mb-4">User Management</h2>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-4">
        <p className="text-sm font-semibold text-gray-700 mb-3">
          Lookup User by Principal ID
        </p>
        <div className="flex gap-2">
          <input
            value={principalInput}
            onChange={(e) => setPrincipalInput(e.target.value)}
            className="flex-1 border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
            placeholder="User Principal ID"
          />
          <button
            type="button"
            onClick={lookupUser}
            disabled={loading}
            className="bg-orange-500 text-white px-4 py-2.5 rounded-xl text-sm font-medium disabled:opacity-50"
          >
            {loading ? "..." : "Search"}
          </button>
        </div>
        {error && <p className="text-red-500 text-xs mt-2">{error}</p>}
      </div>

      {userInfo && (
        <div className="bg-white rounded-2xl p-4 shadow-sm border border-orange-100">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-orange-100 rounded-xl flex items-center justify-center text-2xl">
              👤
            </div>
            <div>
              <p className="font-semibold text-gray-800">{userInfo.name}</p>
              <p className="text-xs text-gray-400">
                {userInfo.phone} · {userInfo.email}
              </p>
              <span className="text-xs bg-orange-100 text-orange-700 px-2 py-0.5 rounded-full mt-1 inline-block">
                Current: {userInfo.role || "unknown"}
              </span>
            </div>
          </div>

          <div className="bg-gray-50 rounded-xl p-3">
            <p className="text-xs text-gray-500 mb-2">Change Role</p>
            <div className="flex gap-2 mb-3">
              {[UserRole.user, UserRole.guest, UserRole.admin].map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => setSelectedRole(r)}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border ${
                    selectedRole === r
                      ? "bg-orange-500 text-white border-orange-500"
                      : "border-gray-200 text-gray-600"
                  }`}
                >
                  {r === UserRole.user
                    ? "🛍️ Customer"
                    : r === UserRole.guest
                      ? "🛵 Agent"
                      : "🛡️ Admin"}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={assignRole}
              disabled={roleChanging}
              className="w-full py-2.5 bg-orange-500 text-white rounded-xl text-sm font-medium disabled:opacity-50"
            >
              {roleChanging ? "Updating..." : "Update Role"}
            </button>
          </div>
        </div>
      )}

      <div className="mt-4 bg-blue-50 rounded-2xl p-4">
        <p className="text-xs font-semibold text-blue-700 mb-1">
          ℹ️ How to manage users
        </p>
        <p className="text-xs text-gray-500">
          Enter the user's Principal ID (from Internet Identity) to look them up
          and manage their role. Delivery agents use the "Agent" (guest) role.
        </p>
      </div>
    </div>
  );
}
