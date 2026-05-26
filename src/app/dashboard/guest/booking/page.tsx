"use client";
import { useState, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { roomsApi, bookingsApi, couponsApi } from "@/lib/api";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function GuestBookingPage() {
  const { user } = useAuth();
  const router = useRouter();
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRoom, setSelectedRoom] = useState<any>(null);
  const [form, setForm] = useState({
    check_in: "",
    check_out: "",
    guests: 1,
    special_requests: "",
    coupon_code: "",
  });
  const [discount, setDiscount] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState(1);

  useEffect(() => {
    roomsApi
      .getAll({ status: "available" })
      .then((r) => setRooms(r.data.data || r.data.rooms || []))
      .catch(() => setRooms([]))
      .finally(() => setLoading(false));
  }, []);

  const nights =
    form.check_in && form.check_out
      ? Math.max(
          0,
          Math.ceil(
            (new Date(form.check_out).getTime() -
              new Date(form.check_in).getTime()) /
              86400000,
          ),
        )
      : 0;
  const subtotal = selectedRoom ? selectedRoom.price_per_night * nights : 0;
  const total = Math.max(0, subtotal - discount);

  async function applyCoupon() {
    if (!form.coupon_code) return;
    try {
      const r = await couponsApi.validate(form.coupon_code, subtotal);
      setDiscount(r.data.discount_amount || 0);
      toast.success(r.data.message || "Coupon applied!");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Invalid coupon");
      setDiscount(0);
    }
  }

  async function handleBook() {
    if (!selectedRoom || !form.check_in || !form.check_out || nights < 1) {
      toast.error("Please fill all required fields");
      return;
    }
    setSubmitting(true);
    try {
      const res = await bookingsApi.create({
        room_id: selectedRoom.id,
        room_number: selectedRoom.room_number,
        room_type: selectedRoom.type,
        check_in: form.check_in,
        check_out: form.check_out,
        nights,
        guests: form.guests,
        amount: total,
        special_requests: form.special_requests,
        coupon_code: form.coupon_code || undefined,
        guest_name: user?.name,
        guest_email: user?.email,
      });
      toast.success("Booking confirmed! Redirecting to payment…");
      router.push("/payment");
    } catch (err: any) {
      toast.error(err.response?.data?.message || "Booking failed");
    } finally {
      setSubmitting(false);
    }
  }

  const today = new Date().toISOString().split("T")[0];

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Book a Room</h1>
          <p className="text-gray-400 text-sm mt-1">
            Select a room and choose your dates
          </p>
        </div>

        {/* Step indicator */}
        <div className="flex items-center gap-2">
          {["Select Room", "Choose Dates", "Confirm"].map((s, i) => (
            <div key={s} className="flex items-center gap-2 flex-1">
              <div
                className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0 ${step > i + 1 ? "bg-green-500 text-white" : step === i + 1 ? "bg-[#C9A96E] text-[#1a1a1a]" : "bg-[#2c2c2c] text-gray-500"}`}
              >
                {step > i + 1 ? "✓" : i + 1}
              </div>
              <span
                className={`text-xs hidden md:block ${step === i + 1 ? "text-white" : "text-gray-500"}`}
              >
                {s}
              </span>
              {i < 2 && (
                <div
                  className={`h-0.5 flex-1 ${step > i + 1 ? "bg-green-500" : "bg-[#2c2c2c]"}`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Step 1: Room Selection */}
        {step === 1 && (
          <div>
            <h2 className="text-base font-semibold text-white mb-4">
              Available Rooms
            </h2>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Array(4)
                  .fill(0)
                  .map((_, i) => (
                    <div
                      key={i}
                      className="bg-[#1a1a1a] rounded-xl h-48 animate-pulse"
                    />
                  ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rooms.map((room) => (
                  <button
                    key={room.id}
                    onClick={() => {
                      setSelectedRoom(room);
                      setStep(2);
                    }}
                    className={`bg-[#1a1a1a] border rounded-xl p-5 text-left hover:border-[#C9A96E] transition-all ${selectedRoom?.id === room.id ? "border-[#C9A96E]" : "border-[rgba(201,169,110,0.1)]"}`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="text-white font-bold">
                          Room {room.room_number}
                        </div>
                        <div className="text-gray-400 text-xs capitalize mt-0.5">
                          {room.type} · Floor {room.floor}
                        </div>
                      </div>
                      <span className="bg-green-500/20 text-green-400 border border-green-500/30 text-xs px-2 py-0.5 rounded-full">
                        Available
                      </span>
                    </div>
                    <div className="text-[#C9A96E] font-bold text-lg mb-2">
                      ₦{Number(room.price_per_night).toLocaleString()}
                      <span className="text-gray-500 font-normal text-xs">
                        /night
                      </span>
                    </div>
                    <div className="text-gray-500 text-xs">
                      👥 Max {room.max_occupancy} guests
                    </div>
                    {room.description && (
                      <div className="text-gray-500 text-xs mt-1 truncate">
                        {room.description}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            )}
            {!loading && rooms.length === 0 && (
              <div className="text-center py-16 text-gray-500">
                <div className="text-4xl mb-3">😔</div>
                <p>No available rooms at the moment.</p>
              </div>
            )}
          </div>
        )}

        {/* Step 2: Dates */}
        {step === 2 && selectedRoom && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="space-y-5">
              <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.2)] rounded-2xl p-5">
                <div className="text-[#C9A96E] text-xs font-bold uppercase tracking-widest mb-3">
                  Selected Room
                </div>
                <div className="text-white font-bold text-lg">
                  Room {selectedRoom.room_number}
                </div>
                <div className="text-gray-400 text-sm capitalize">
                  {selectedRoom.type} · Floor {selectedRoom.floor}
                </div>
                <div className="text-[#C9A96E] font-bold mt-2">
                  ₦{Number(selectedRoom.price_per_night).toLocaleString()}/night
                </div>
                <button
                  onClick={() => setStep(1)}
                  className="text-gray-500 text-xs mt-3 hover:text-[#C9A96E]"
                >
                  ← Change room
                </button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="check-in"
                    className="text-gray-400 text-xs block mb-1.5"
                  >
                    Check-in *
                  </label>
                  <input
                    id="check-in"
                    type="date"
                    min={today}
                    value={form.check_in}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, check_in: e.target.value }))
                    }
                    className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A96E]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="check-out"
                    className="text-gray-400 text-xs block mb-1.5"
                  >
                    Check-out *
                  </label>
                  <input
                    id="check-out"
                    type="date"
                    min={form.check_in || today}
                    value={form.check_out}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, check_out: e.target.value }))
                    }
                    className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A96E]"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="guests"
                  className="text-gray-400 text-xs block mb-1.5"
                >
                  Number of Guests
                </label>
                <select
                  id="guests"
                  value={form.guests}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, guests: +e.target.value }))
                  }
                  className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-xl px-4 py-3 text-sm focus:outline-none"
                >
                  {Array.from(
                    { length: selectedRoom.max_occupancy },
                    (_, i) => i + 1,
                  ).map((n) => (
                    <option key={n} value={n}>
                      {n} Guest{n > 1 ? "s" : ""}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="special-requests"
                  className="text-gray-400 text-xs block mb-1.5"
                >
                  Special Requests
                </label>
                <textarea
                  id="special-requests"
                  value={form.special_requests}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, special_requests: e.target.value }))
                  }
                  rows={3}
                  placeholder="e.g. Late check-in, extra pillows, baby cot…"
                  className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A96E] placeholder-gray-600 resize-none"
                />
              </div>
              <div className="flex gap-2">
                <label htmlFor="coupon-code" className="sr-only">
                  Coupon code
                </label>
                <input
                  id="coupon-code"
                  value={form.coupon_code}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      coupon_code: e.target.value.toUpperCase(),
                    }))
                  }
                  placeholder="Coupon code"
                  aria-label="Coupon code"
                  className="flex-1 bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A96E] placeholder-gray-600"
                />
                <button
                  onClick={applyCoupon}
                  className="bg-[rgba(201,169,110,0.15)] border border-[rgba(201,169,110,0.3)] text-[#C9A96E] px-4 py-3 rounded-xl text-sm font-medium hover:bg-[rgba(201,169,110,0.25)] transition-all"
                >
                  Apply
                </button>
              </div>
            </div>
            {/* Summary */}
            <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.15)] rounded-2xl p-6 h-fit">
              <h3 className="text-white font-semibold mb-4">Booking Summary</h3>
              <div className="space-y-3 text-sm mb-5">
                <div className="flex justify-between">
                  <span className="text-gray-400">Room</span>
                  <span className="text-white">
                    Room {selectedRoom.room_number}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Rate</span>
                  <span className="text-white">
                    ₦{Number(selectedRoom.price_per_night).toLocaleString()}
                    /night
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Nights</span>
                  <span className="text-white">{nights || "—"}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-400">Subtotal</span>
                  <span className="text-white">
                    ₦{subtotal.toLocaleString()}
                  </span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-green-400">
                    <span>Discount</span>
                    <span>−₦{discount.toLocaleString()}</span>
                  </div>
                )}
                <div className="border-t border-[rgba(255,255,255,0.06)] pt-3">
                  <div className="flex justify-between text-lg font-bold text-[#C9A96E]">
                    <span>Total</span>
                    <span>₦{total.toLocaleString()}</span>
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  if (!form.check_in || !form.check_out || nights < 1) {
                    toast.error("Select valid dates");
                    return;
                  }
                  setStep(3);
                }}
                className="w-full bg-[#C9A96E] text-[#1a1a1a] font-bold py-3.5 rounded-xl hover:bg-[#E8D5A3] transition-all"
              >
                Continue to Confirm →
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Confirm */}
        {step === 3 && selectedRoom && (
          <div className="max-w-md mx-auto">
            <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.2)] rounded-2xl p-7 space-y-5">
              <h2 className="text-white font-bold text-lg">Confirm Booking</h2>
              <div className="space-y-3 text-sm">
                {[
                  {
                    label: "Room",
                    value: `Room ${selectedRoom.room_number} (${selectedRoom.type})`,
                  },
                  { label: "Guest", value: user?.name },
                  { label: "Check-in", value: form.check_in },
                  { label: "Check-out", value: form.check_out },
                  { label: "Nights", value: nights },
                  { label: "Guests", value: form.guests },
                  {
                    label: "Total Amount",
                    value: `₦${total.toLocaleString()}`,
                  },
                ].map((f) => (
                  <div key={f.label} className="flex justify-between">
                    <span className="text-gray-400">{f.label}</span>
                    <span className="text-white font-medium">{f.value}</span>
                  </div>
                ))}
              </div>
              {form.special_requests && (
                <div className="bg-[#2c2c2c] rounded-xl p-3 text-sm text-gray-300">
                  {form.special_requests}
                </div>
              )}
              <p className="text-gray-500 text-xs">
                By confirming, you agree to our cancellation policy and terms of
                service.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 border border-gray-700 text-gray-400 py-3.5 rounded-xl text-sm hover:border-gray-500 transition-all"
                >
                  ← Back
                </button>
                <button
                  onClick={handleBook}
                  disabled={submitting}
                  className="flex-1 bg-[#C9A96E] text-[#1a1a1a] font-bold py-3.5 rounded-xl hover:bg-[#E8D5A3] disabled:opacity-50 transition-all"
                >
                  {submitting ? "Booking…" : "Confirm & Pay"}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
