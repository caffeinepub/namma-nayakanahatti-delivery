import { useInternetIdentity } from "../hooks/useInternetIdentity";

export default function LandingPage() {
  const { login } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-gradient-to-b from-orange-50 to-amber-50 flex flex-col">
      <div className="flex-1 flex flex-col items-center justify-center px-6 text-center">
        <div className="text-6xl mb-4">🛵</div>
        <h1 className="text-2xl font-bold text-orange-600 mb-1">
          ನಮ್ಮ ನಾಯಕನಹಟ್ಟಿ ಡೆಲಿವರಿ
        </h1>
        <h2 className="text-lg font-semibold text-gray-700 mb-2">
          Namma Nayakanahatti Delivery
        </h2>
        <p className="text-gray-500 text-sm mb-8 max-w-xs">
          Fast, reliable delivery of groceries, meals, medicines, and temple
          essentials right to your doorstep.
        </p>

        <div className="grid grid-cols-2 gap-3 mb-8 w-full max-w-xs">
          {[
            { icon: "🪔", label: "Temple Kits" },
            { icon: "🛒", label: "Groceries" },
            { icon: "🍱", label: "Hot Meals" },
            { icon: "💊", label: "Medicines" },
          ].map((cat) => (
            <div
              key={cat.label}
              className="bg-white rounded-2xl p-4 flex flex-col items-center shadow-sm border border-orange-100"
            >
              <span className="text-3xl mb-1">{cat.icon}</span>
              <span className="text-xs font-medium text-gray-600">
                {cat.label}
              </span>
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={login}
          className="w-full max-w-xs bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3 rounded-2xl text-base transition-colors shadow-md"
        >
          Login with Internet Identity
        </button>
        <p className="text-xs text-gray-400 mt-3">
          Secure login powered by Internet Computer
        </p>
      </div>

      <footer className="text-center py-4 text-xs text-gray-400">
        📞 7483314430 &nbsp;|&nbsp; ✉️ kirukumar569@gmail.com
      </footer>
    </div>
  );
}
