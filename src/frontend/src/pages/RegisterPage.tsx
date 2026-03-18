import { useState } from "react";
import { UserRole } from "../backend";
import { useActor } from "../hooks/useActor";

type Props = { onComplete: () => void };

export default function RegisterPage({ onComplete }: Props) {
  const { actor } = useActor();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [role, setRole] = useState<"customer" | "agent">("customer");
  const [vehicleType, setVehicleType] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!actor) return;
    setLoading(true);
    setError("");
    try {
      const userRole = role === "agent" ? UserRole.guest : UserRole.user;
      await actor.registerUser(
        name,
        phone,
        email,
        address,
        userRole,
        role === "agent" ? vehicleType : null,
      );
      // Re-check actual role assigned by backend (first user gets admin)
      onComplete();
    } catch (err) {
      console.error("Registration error:", err);
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4">
      <div className="w-full max-w-sm bg-white rounded-3xl shadow-sm p-6 border border-orange-100">
        <div className="text-center mb-5">
          <div className="text-4xl mb-2">👤</div>
          <h2 className="text-xl font-bold text-gray-800">
            Create Your Profile
          </h2>
          <p className="text-sm text-gray-500">Tell us a bit about yourself</p>
        </div>

        {/* Admin notice */}
        <div className="mb-4 bg-orange-50 border border-orange-200 rounded-2xl px-4 py-3 text-xs text-orange-700">
          <strong>Note:</strong> The first person to register becomes the Admin
          automatically. Subsequent users register as Customer or Delivery
          Agent.
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <label className="block">
            <span className="text-xs font-medium text-gray-600">
              Full Name *
            </span>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="Your full name"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-gray-600">Phone *</span>
            <input
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="10-digit mobile number"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-gray-600">Email</span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="your@email.com"
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium text-gray-600">
              Delivery Address *
            </span>
            <input
              required
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              className="mt-1 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
              placeholder="Your address in Nayakanahatti"
            />
          </label>

          <div>
            <p className="text-xs font-medium text-gray-600 mb-1">I am a *</p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setRole("customer")}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                  role === "customer"
                    ? "bg-orange-500 text-white border-orange-500"
                    : "border-gray-200 text-gray-600 bg-white"
                }`}
              >
                Customer
              </button>
              <button
                type="button"
                onClick={() => setRole("agent")}
                className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-colors ${
                  role === "agent"
                    ? "bg-orange-500 text-white border-orange-500"
                    : "border-gray-200 text-gray-600 bg-white"
                }`}
              >
                Delivery Agent
              </button>
            </div>
          </div>

          {role === "agent" && (
            <label className="block">
              <span className="text-xs font-medium text-gray-600">
                Vehicle Type *
              </span>
              <input
                required
                value={vehicleType}
                onChange={(e) => setVehicleType(e.target.value)}
                className="mt-1 w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400"
                placeholder="e.g. Bike, Scooter, Bicycle"
              />
            </label>
          )}

          {error && (
            <p
              className="text-red-500 text-xs"
              data-ocid="register.error_state"
            >
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            data-ocid="register.submit_button"
            className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-2xl text-sm transition-colors disabled:opacity-50"
          >
            {loading ? "Creating Profile..." : "Get Started"}
          </button>
        </form>
      </div>
    </div>
  );
}
