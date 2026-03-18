import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

const APK_DOWNLOAD_URL = "/namma-nayakanahatti-delivery.apk";

export default function LandingPage() {
  const { login } = useInternetIdentity();
  const [showInstallTip, setShowInstallTip] = useState(false);

  function handleDownloadApk() {
    const link = document.createElement("a");
    link.href = APK_DOWNLOAD_URL;
    link.download = "NammaNayakanahatti.apk";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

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

        {/* Download APK Section */}
        <div className="w-full max-w-xs mb-4">
          <button
            type="button"
            onClick={handleDownloadApk}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-semibold py-3 rounded-2xl text-base transition-colors shadow-md flex items-center justify-center gap-2"
          >
            <span>📥</span>
            Download Android App (APK)
          </button>
          <p className="text-xs text-gray-400 mt-1">
            Android 6.0+ required &middot; Enable "Install from unknown sources"
          </p>
        </div>

        {/* PWA Install tip */}
        <div className="w-full max-w-xs mb-6">
          <button
            type="button"
            onClick={() => setShowInstallTip((v) => !v)}
            className="w-full border border-orange-300 text-orange-600 hover:bg-orange-50 font-medium py-2.5 rounded-2xl text-sm transition-colors flex items-center justify-center gap-2"
          >
            <span>📲</span>
            Install as App on Phone
          </button>
          {showInstallTip && (
            <div className="mt-2 bg-white rounded-xl p-3 text-left text-xs text-gray-600 border border-orange-100 shadow-sm space-y-1">
              <p className="font-semibold text-gray-700">How to install:</p>
              <p>
                📱 <strong>Android (Chrome):</strong> Tap the 3-dot menu → "Add
                to Home screen"
              </p>
              <p>
                🍎 <strong>iPhone (Safari):</strong> Tap the Share icon → "Add
                to Home Screen"
              </p>
            </div>
          )}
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
