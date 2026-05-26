"use client";
import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { posApi } from "@/lib/api";
import { formatCurrency } from "@/lib/utils";
import { toast } from "sonner";

const MENU = {
  "Room Service": [
    { name: "Jollof Rice & Chicken", price: 4500 },
    { name: "Pounded Yam & Egusi", price: 5500 },
    { name: "Continental Breakfast", price: 3500 },
    { name: "Club Sandwich", price: 3000 },
  ],
  Beverages: [
    { name: "Fresh Juice", price: 1500 },
    { name: "Bottled Water", price: 500 },
    { name: "Soft Drinks", price: 800 },
    { name: "Beer (Large)", price: 2000 },
  ],
  Spa: [
    { name: "Full Body Massage (60min)", price: 25000 },
    { name: "Facial Treatment", price: 15000 },
    { name: "Manicure & Pedicure", price: 10000 },
  ],
};

export default function GuestServicesPage() {
  const [category, setCategory] = useState("Room Service");
  const [cart, setCart] = useState<
    { name: string; price: number; qty: number }[]
  >([]);
  const [roomNumber, setRoomNumber] = useState("");
  const [submitting, setSubmitting] = useState(false);

  function addToCart(item: { name: string; price: number }) {
    setCart((prev) => {
      const existing = prev.find((c) => c.name === item.name);
      if (existing)
        return prev.map((c) =>
          c.name === item.name ? { ...c, qty: c.qty + 1 } : c,
        );
      return [...prev, { ...item, qty: 1 }];
    });
  }

  function removeFromCart(name: string) {
    setCart((prev) => {
      const existing = prev.find((c) => c.name === name);
      if (existing && existing.qty > 1)
        return prev.map((c) =>
          c.name === name ? { ...c, qty: c.qty - 1 } : c,
        );
      return prev.filter((c) => c.name !== name);
    });
  }

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);

  async function placeOrder() {
    if (!cart.length) {
      toast.error("Add at least one item");
      return;
    }
    if (!roomNumber) {
      toast.error("Please enter your room number");
      return;
    }
    setSubmitting(true);
    try {
      await posApi.create({
        category,
        items: cart.map((c) => ({ name: c.name, price: c.price, qty: c.qty })),
        room_number: roomNumber,
      });
      toast.success("Order placed successfully! We'll deliver shortly.");
      setCart([]);
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Order failed");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashboardLayout
      title="Room Service"
      requiredRole={["guest", "staff", "admin"]}
    >
      <div className="text-text-soft grid lg:grid-cols-3 gap-6 fade-in">
        {/* Menu */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {Object.keys(MENU).map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${category === cat ? "bg-accent/30 text-surface/80" : "bg-accent-dark/10 text-gray-400 hover:border-accent border border-[rgba(201,169,110,0.1)]"}`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {(MENU[category as keyof typeof MENU] || []).map((item) => {
              const inCart = cart.find((c) => c.name === item.name);
              return (
                <div
                  key={item.name}
                  className="bg-secondary/35 rounded-xl text-accent/80 border border-[rgba(201,169,110,0.1)] p-4 flex items-center justify-between hover:border-[rgba(201,169,110,0.3)] transition-all"
                >
                  <div>
                    <h4 className="text-white font-medium text-sm">
                      {item.name}
                    </h4>
                    <p className="text-[#C9A96E] font-bold">
                      {formatCurrency(item.price)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {inCart ? (
                      <>
                        <button
                          onClick={() => removeFromCart(item.name)}
                          className="w-8 h-8 bg-[rgba(201,169,110,0.15)] text-[#C9A96E] rounded-full flex items-center justify-center hover:bg-[rgba(201,169,110,0.3)] transition-colors"
                        >
                          −
                        </button>
                        <span className="text-white font-bold w-5 text-center">
                          {inCart.qty}
                        </span>
                        <button
                          onClick={() => addToCart(item)}
                          className="w-8 h-8 bg-[#C9A96E] text-[#1a1a1a] rounded-full flex items-center justify-center font-bold hover:bg-[#E8D5A3] transition-colors"
                        >
                          +
                        </button>
                      </>
                    ) : (
                      <button
                        onClick={() => addToCart(item)}
                        className="w-8 h-8 bg-[#C9A96E] text-[#1a1a1a] rounded-full flex items-center justify-center font-bold hover:bg-[#E8D5A3] transition-colors"
                      >
                        +
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Cart */}
        <div className="bg-accent-dark/10 rounded-xl border border-[rgba(201,169,110,0.2)] p-5 h-fit sticky top-20">
          <h3 className="text-surface/90 font-bold text-lg mb-4">
            🛒 Your Order
          </h3>
          <div>
            <label className="text-secondary-light text-sm block mb-1.5">
              Room Number
            </label>
            <input
              type="text"
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              placeholder="e.g. 201"
              className="w-full text-background input-dark text-sm mb-4"
            />
          </div>
          {cart.length === 0 ? (
            <p className="text-background/80 text-sm text-center py-6">
              Your cart is empty.
              <br />
              Add items from the menu.
            </p>
          ) : (
            <>
              <div className="space-y-3 mb-4">
                {cart.map((item) => (
                  <div
                    key={item.name}
                    className="flex justify-between items-center text-sm"
                  >
                    <span className="text-accent truncate mr-2">
                      {item.name} ×{item.qty}
                    </span>
                    <span className="text-background font-bold flex-shrink-0">
                      {formatCurrency(item.price * item.qty)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-[rgba(255,255,255,0.05)] pt-3 mb-4">
                <div className="flex justify-between text-sm text-surface mb-1">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm text-background/75 mb-2">
                  <span>VAT (7.5%)</span>
                  <span>{formatCurrency(subtotal * 0.075)}</span>
                </div>
                <div className="flex justify-between text-secondary-light font-bold">
                  <span>Total</span>
                  <span className="text-accent/80">
                    {formatCurrency(subtotal * 1.075)}
                  </span>
                </div>
              </div>
              <button
                onClick={placeOrder}
                disabled={submitting}
                className="w-full rounded-xl bg-secondary/50 text-background/80 hover:bg-transparent hover:text-accent hover:border hover:border-accent btn-gold py-3 text-m disabled:opacity-50"
              >
                {submitting ? "Placing order…" : "Place Order"}
              </button>
            </>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
