"use client";
import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import {
  Calendar,
  Clock,
  BedDouble,
  XCircle,
  Star,
  ChevronRight,
} from "lucide-react";
import { toast } from "sonner";

const ALL_BOOKINGS = [
  {
    id: "BK-001",
    room: "Deluxe Suite 204",
    type: "Deluxe Suite",
    floor: 2,
    checkIn: "2025-01-10",
    checkOut: "2025-01-13",
    nights: 3,
    amount: 225000,
    status: "confirmed",
    paid: true,
  },
  {
    id: "BK-002",
    room: "Standard Room 110",
    type: "Standard Room",
    floor: 1,
    checkIn: "2025-02-14",
    checkOut: "2025-02-16",
    nights: 2,
    amount: 90000,
    status: "pending",
    paid: false,
  },
  {
    id: "BK-003",
    room: "Presidential Suite 501",
    type: "Presidential Suite",
    floor: 5,
    checkIn: "2024-12-20",
    checkOut: "2024-12-25",
    nights: 5,
    amount: 750000,
    status: "completed",
    paid: true,
  },
  {
    id: "BK-004",
    room: "Standard Room 115",
    type: "Standard Room",
    floor: 1,
    checkIn: "2024-11-10",
    checkOut: "2024-11-12",
    nights: 2,
    amount: 90000,
    status: "completed",
    paid: true,
  },
  {
    id: "BK-005",
    room: "Executive Room 312",
    type: "Executive Room",
    floor: 3,
    checkIn: "2024-10-05",
    checkOut: "2024-10-07",
    nights: 2,
    amount: 90000,
    status: "cancelled",
    paid: false,
  },
];

const statusVariant = {
  confirmed: "success",
  pending: "warning",
  completed: "default",
  cancelled: "danger",
} as const;
type BookingStatus = keyof typeof statusVariant;

export default function GuestBookingsPage() {
  const [filter, setFilter] = useState<"all" | BookingStatus>("all");
  const [viewing, setViewing] = useState<(typeof ALL_BOOKINGS)[0] | null>(null);
  const [cancelling, setCancelling] = useState(false);

  const filtered = ALL_BOOKINGS.filter(
    (b) => filter === "all" || b.status === filter,
  );

  const handleCancel = async (id: string) => {
    setCancelling(true);
    await new Promise((r) => setTimeout(r, 1000));
    setCancelling(false);
    setViewing(null);
    toast.success(
      "Booking cancelled. Refund will be processed in 5–7 business days.",
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">My Bookings</h1>
          <p className="text-text-soft text-sm mt-0.5">
            {ALL_BOOKINGS.length} total bookings
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-5 bg-text-soft p-1 rounded-lg w-fit flex-wrap">
          {(
            ["all", "confirmed", "pending", "completed", "cancelled"] as const
          ).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md text-accent text-sm font-medium capitalize transition-colors ${filter === f ? "bg-amber-600/25 text-white" : "text-secondary hover:text-accent"}`}
            >
              {f}{" "}
              {f === "all"
                ? `(${ALL_BOOKINGS.length})`
                : `(${ALL_BOOKINGS.filter((b) => b.status === f).length})`}
            </button>
          ))}
        </div>

        {/* Booking Cards */}
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-accent border border-gray-700 rounded-xl p-12 text-center text-gray-500">
              <BedDouble size={40} className="mx-auto mb-3 opacity-40" />
              <p>No {filter !== "all" ? filter : ""} bookings found</p>
            </div>
          ) : (
            filtered.map((b) => (
              <div
                key={b.id}
                className="bg-gray-900 border border-gray-700 rounded-xl p-5 hover:border-accent transition-colors"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="text-white font-semibold">{b.room}</h3>
                      <Badge variant={statusVariant[b.status as BookingStatus]}>
                        {b.status}
                      </Badge>
                      {b.paid && <Badge variant="success">Paid</Badge>}
                      {!b.paid && b.status !== "cancelled" && (
                        <Badge variant="warning">Unpaid</Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-accent mt-2">
                      <span className="flex items-center gap-1.5">
                        <Calendar size={13} />{" "}
                        {new Date(b.checkIn).toLocaleDateString()} →{" "}
                        {new Date(b.checkOut).toLocaleDateString()}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock size={13} /> {b.nights} night
                        {b.nights !== 1 ? "s" : ""}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <BedDouble size={13} /> Floor {b.floor}
                      </span>
                    </div>
                    <p className="text-surface2 text-xs mt-2 font-mono">
                      {b.id}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2 shrink-0">
                    <p className="text-surface/80 font-bold text-lg">
                      ₦{b.amount.toLocaleString()}
                    </p>
                    <button
                      onClick={() => setViewing(b)}
                      className="text-sm text-surface/60 hover:text-accent transition-colors flex items-center gap-1"
                    >
                      Details <ChevronRight size={14} />
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-700/50">
                  {b.status === "confirmed" || b.status === "pending" ? (
                    <>
                      {!b.paid && (
                        <a
                          href={`/payment?amount=${b.amount}&ref=${b.id}&desc=Room+Booking+${b.room}`}
                          className="bg-secondary/30 px-3 py-2 text-xs text-surface hover:border hover:border-accent hover:text-accent rounded-lg transition-colors"
                        >
                          Pay Now
                        </a>
                      )}
                      <button
                        onClick={() => setViewing(b)}
                        className="px-3 py-1.5 text-xs border border-red-700/50 text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"
                      >
                        Cancel Booking
                      </button>
                    </>
                  ) : b.status === "completed" ? (
                    <button className="px-3 py-1.5 border border-surface bg-secondary/20 text-sm text-surface/80 hover:border hover:border-accent hover:text-accent rounded-lg transition-colors flex items-center gap-1">
                      <Star size={12} /> Leave Review
                    </button>
                  ) : null}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Detail Modal */}
        <Modal
          open={!!viewing}
          onClose={() => setViewing(null)}
          title="Booking Details"
          size="md"
          footer={
            viewing &&
            (viewing.status === "confirmed" || viewing.status === "pending") ? (
              <button
                onClick={() => handleCancel(viewing.id)}
                disabled={cancelling}
                className="px-4 py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-60"
              >
                {cancelling ? (
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <XCircle size={14} />
                )}
                {cancelling ? "Cancelling…" : "Cancel Booking"}
              </button>
            ) : undefined
          }
        >
          {viewing && (
            <div className="bg-accent-dark/10 rounded-xl space-y-4">
              <div className="rounded-xl p-4">
                <h3 className="text-white font-semibold">{viewing.room}</h3>
                <p className="text-text-soft text-sm">
                  {viewing.type} · Floor {viewing.floor}
                </p>
              </div>
              <div className=" grid grid-cols-2 gap-3">
                {[
                  { label: "Booking ID", value: viewing.id },
                  { label: "Status", value: viewing.status },
                  {
                    label: "Check-In",
                    value: new Date(viewing.checkIn).toLocaleDateString(),
                  },
                  {
                    label: "Check-Out",
                    value: new Date(viewing.checkOut).toLocaleDateString(),
                  },
                  { label: "Duration", value: `${viewing.nights} nights` },
                  {
                    label: "Amount",
                    value: `₦${viewing.amount.toLocaleString()}`,
                  },
                  {
                    label: "Payment",
                    value: viewing.paid ? "Paid" : "Pending",
                  },
                ].map((item) => (
                  <div key={item.label} className="bg-gray-800 rounded-lg p-3">
                    <p className="text-accent text-xs mb-1">{item.label}</p>
                    <p className="text-white font-medium text-sm">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
              {viewing.status === "confirmed" && !viewing.paid && (
                <a
                  href={`/payment?amount=${viewing.amount}&ref=${viewing.id}&desc=Room+Booking`}
                  className="block w-full text-center py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-semibold text-sm transition-colors"
                >
                  Pay ₦{viewing.amount.toLocaleString()} Now
                </a>
              )}
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
