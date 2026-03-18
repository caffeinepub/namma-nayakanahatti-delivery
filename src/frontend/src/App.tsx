import { useCallback, useEffect, useState } from "react";
import { UserRole } from "./backend";
import { useActor } from "./hooks/useActor";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import LandingPage from "./pages/LandingPage";
import RegisterPage from "./pages/RegisterPage";
import AdminApp from "./pages/admin/AdminApp";
import AgentApp from "./pages/agent/AgentApp";
import CustomerApp from "./pages/customer/CustomerApp";

export type CartItem = {
  productId: bigint;
  quantity: number;
  price: number;
  name: string;
};

export default function App() {
  const { identity, loginStatus } = useInternetIdentity();
  const { actor, isFetching } = useActor();
  const [appState, setAppState] = useState<
    "loading" | "landing" | "register" | "customer" | "agent" | "admin"
  >("loading");
  const [cart, setCart] = useState<CartItem[]>([]);

  const checkUserState = useCallback(async () => {
    if (!actor || !identity) return;
    try {
      const profile = await actor.getCallerUserProfile();
      if (!profile) {
        setAppState("register");
        return;
      }
      const role = await actor.getCallerUserRole();
      if (role === UserRole.admin) setAppState("admin");
      else if (role === UserRole.guest) setAppState("agent");
      else setAppState("customer");
    } catch {
      setAppState("register");
    }
  }, [actor, identity]);

  useEffect(() => {
    if (loginStatus === "initializing" || isFetching) {
      setAppState("loading");
      return;
    }
    if (!identity) {
      setAppState("landing");
      return;
    }
    if (!actor) return;

    checkUserState();
  }, [identity, actor, loginStatus, isFetching, checkUserState]);

  if (appState === "loading") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FAF7F2]">
        <div className="text-center">
          <div className="text-4xl mb-4">🛵</div>
          <p className="text-orange-500 font-semibold">Loading...</p>
        </div>
      </div>
    );
  }

  if (appState === "landing") return <LandingPage />;
  if (appState === "register")
    return (
      <RegisterPage
        onComplete={() => {
          // Re-check actual role from backend (first user may have gotten admin)
          checkUserState();
        }}
      />
    );
  if (appState === "admin") return <AdminApp />;
  if (appState === "agent") return <AgentApp />;
  return <CustomerApp cart={cart} setCart={setCart} />;
}
