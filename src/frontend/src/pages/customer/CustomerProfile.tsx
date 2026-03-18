import { useEffect, useState } from "react";
import type { UserProfile } from "../../backend";
import { useActor } from "../../hooks/useActor";
import { useInternetIdentity } from "../../hooks/useInternetIdentity";

export default function CustomerProfile() {
  const { actor } = useActor();
  const { clear } = useInternetIdentity();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    address: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!actor) return;
    actor.getCallerUserProfile().then((p) => {
      if (p) {
        setProfile(p);
        setForm({
          name: p.name,
          phone: p.phone,
          email: p.email,
          address: p.address,
        });
      }
    });
  }, [actor]);

  async function saveProfile() {
    if (!actor || !profile) return;
    setSaving(true);
    await actor.saveCallerUserProfile({ ...profile, ...form });
    setProfile((prev) => (prev ? { ...prev, ...form } : prev));
    setEditing(false);
    setSaving(false);
  }

  return (
    <div className="px-4 pt-5">
      <h2 className="text-lg font-bold text-gray-800 mb-4">👤 My Profile</h2>

      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 mb-4">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-16 h-16 bg-orange-100 rounded-2xl flex items-center justify-center text-3xl">
            👤
          </div>
          <div>
            <p className="font-bold text-gray-800">
              {profile?.name || "Loading..."}
            </p>
            <p className="text-sm text-gray-400">{profile?.phone}</p>
          </div>
        </div>

        {editing ? (
          <div className="space-y-3">
            {(["name", "phone", "email", "address"] as const).map((field) => (
              <label key={field} className="block">
                <span className="text-xs text-gray-500 capitalize">
                  {field}
                </span>
                <input
                  value={form[field]}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, [field]: e.target.value }))
                  }
                  className="mt-1 w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                />
              </label>
            ))}
            <div className="flex gap-2 mt-3">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-600"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={saveProfile}
                disabled={saving}
                className="flex-1 py-2.5 bg-orange-500 text-white rounded-xl text-sm font-medium disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-2">
            {profile &&
              [
                { icon: "📧", val: profile.email || "Not set" },
                { icon: "📍", val: profile.address },
              ].map(({ icon, val }) => (
                <div
                  key={val}
                  className="flex items-center gap-2 text-sm text-gray-600"
                >
                  <span>{icon}</span> <span>{val}</span>
                </div>
              ))}
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="mt-3 w-full py-2.5 border border-orange-300 text-orange-500 rounded-xl text-sm font-medium"
            >
              Edit Profile
            </button>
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
