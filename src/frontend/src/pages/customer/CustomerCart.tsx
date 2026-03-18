import { useState } from "react";
import type { CartItem } from "../../App";
import { PaymentMethod } from "../../backend";
import { useActor } from "../../hooks/useActor";

type Props = {
  cart: CartItem[];
  setCart: React.Dispatch<React.SetStateAction<CartItem[]>>;
  onOrderPlaced: () => void;
};

export default function CustomerCart({ cart, setCart, onOrderPlaced }: Props) {
  const { actor } = useActor();
  const [address, setAddress] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>(PaymentMethod.cash);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const total = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  function updateQty(id: bigint, delta: number) {
    setCart((prev) =>
      prev
        .map((c) =>
          c.productId === id ? { ...c, quantity: c.quantity + delta } : c,
        )
        .filter((c) => c.quantity > 0),
    );
  }

  async function placeOrder() {
    if (!actor || cart.length === 0 || !address) return;
    setLoading(true);
    setError("");
    try {
      await actor.placeOrder(
        cart.map((c) => ({
          productId: c.productId,
          quantity: BigInt(c.quantity),
        })),
        address,
        payment,
      );
      setCart([]);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        onOrderPlaced();
      }, 2000);
    } catch {
      setError("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <div className="text-6xl mb-4">✅</div>
        <h3 className="text-xl font-bold text-green-600">Order Placed!</h3>
        <p className="text-gray-500 text-sm mt-2">
          Your order is being confirmed
        </p>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center px-4">
        <div className="text-5xl mb-4">🛒</div>
        <h3 className="text-lg font-semibold text-gray-700">
          Your cart is empty
        </h3>
        <p className="text-sm text-gray-400 mt-1">
          Browse and add items to start ordering
        </p>
      </div>
    );
  }

  return (
    <div className="px-4 pt-5">
      <h2 className="text-lg font-bold text-gray-800 mb-4">🛒 Your Cart</h2>

      <div className="space-y-3 mb-5">
        {cart.map((item) => (
          <div
            key={item.productId.toString()}
            className="bg-white rounded-2xl p-3 flex items-center gap-3 shadow-sm border border-gray-100"
          >
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-800">{item.name}</p>
              <p className="text-xs text-gray-400">₹{item.price} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateQty(item.productId, -1)}
                className="w-7 h-7 bg-orange-100 text-orange-600 rounded-full font-bold"
              >
                -
              </button>
              <span className="text-sm font-semibold w-4 text-center">
                {item.quantity}
              </span>
              <button
                type="button"
                onClick={() => updateQty(item.productId, 1)}
                className="w-7 h-7 bg-orange-500 text-white rounded-full font-bold"
              >
                +
              </button>
            </div>
            <p className="text-sm font-bold text-orange-500 w-16 text-right">
              ₹{item.price * item.quantity}
            </p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">
          📍 Delivery Address
        </h3>
        <textarea
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full border border-gray-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 resize-none"
          rows={2}
          placeholder="Enter your delivery address"
        />
      </div>

      <div className="bg-white rounded-2xl p-4 shadow-sm border border-gray-100 mb-4">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">
          💳 Payment Method
        </h3>
        <div className="flex gap-2">
          {(
            [
              PaymentMethod.cash,
              PaymentMethod.upi,
              PaymentMethod.card,
            ] as PaymentMethod[]
          ).map((m) => (
            <button
              type="button"
              key={m}
              onClick={() => setPayment(m)}
              className={`flex-1 py-2 rounded-xl text-xs font-medium border ${
                payment === m
                  ? "bg-orange-500 text-white border-orange-500"
                  : "bg-white text-gray-600 border-gray-200"
              }`}
            >
              {m === PaymentMethod.cash
                ? "💵 Cash"
                : m === PaymentMethod.upi
                  ? "📱 UPI"
                  : "💴 Card"}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-orange-50 rounded-2xl p-4 mb-4 flex justify-between items-center">
        <span className="font-semibold text-gray-700">Total Amount</span>
        <span className="text-xl font-bold text-orange-500">₹{total}</span>
      </div>

      {error && <p className="text-red-500 text-xs mb-3">{error}</p>}

      <button
        type="button"
        onClick={placeOrder}
        disabled={loading || !address}
        className="w-full bg-orange-500 hover:bg-orange-600 text-white font-semibold py-3.5 rounded-2xl text-base transition-colors disabled:opacity-50 mb-4"
      >
        {loading ? "Placing Order..." : "Place Order"}
      </button>
    </div>
  );
}
