"use client";
import React from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import {
  BedDouble,
  Calendar,
  Bell,
  ChevronRight,
  Clock,
  Star,
  Shield,
  MapPin,
} from "lucide-react";
import Link from "next/link";

const UPCOMING_BOOKINGS = [
  {
    id: "BK-001",
    room: "Deluxe Suite 204",
    checkIn: "2025-01-10",
    checkOut: "2025-01-13",
    nights: 3,
    amount: 225000,
    status: "confirmed",
  },
  {
    id: "BK-002",
    room: "Standard Room 110",
    checkIn: "2025-02-14",
    checkOut: "2025-02-16",
    nights: 2,
    amount: 90000,
    status: "pending",
  },
];

const PAST_BOOKINGS = [
  {
    id: "BK-003",
    room: "Presidential Suite 501",
    checkIn: "2024-12-20",
    checkOut: "2024-12-25",
    nights: 5,
    amount: 750000,
    status: "completed",
  },
  {
    id: "BK-004",
    room: "Standard Room 115",
    checkIn: "2024-11-10",
    checkOut: "2024-11-12",
    nights: 2,
    amount: 90000,
    status: "completed",
  },
];

const NOTIFICATIONS = [
  {
    id: "1",
    message: "Your check-in for Deluxe Suite 204 is in 6 days",
    time: "2h ago",
    type: "info",
  },
  {
    id: "2",
    message: "Room service request #RS-221 has been completed",
    time: "5h ago",
    type: "success",
  },
  {
    id: "3",
    message: "Your booking BK-002 is awaiting payment confirmation",
    time: "1d ago",
    type: "warning",
  },
];

const statusVariant = {
  confirmed: "success",
  pending: "warning",
  completed: "default",
  cancelled: "danger",
} as const;

export default function GuestDashboard() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Banner */}
        <div className="bg-gradient-to-r from-amber-900/30 via-gray-800/50 to-gray-900/50 border border-amber-700/30 rounded-2xl p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-white">
                Welcome back, Guest! 🏨
              </h1>
              <p className="text-text-soft mt-1">
                You have {UPCOMING_BOOKINGS.length} upcoming stay
                {UPCOMING_BOOKINGS.length !== 1 ? "s" : ""}.
              </p>
              <div className="flex items-center gap-3 mt-4 flex-wrap">
                <Link
                  href="/dashboard/guest/rooms"
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors"
                >
                  Browse Rooms
                </Link>
                <Link
                  href="/dashboard/guest/bookings"
                  className="px-4 py-2 border border-accent/50 text-surface hover:border-surface hover:text-accent rounded-lg text-sm transition-colors"
                >
                  My Bookings
                </Link>
              </div>
            </div>
            <div className="hidden sm:flex items-center justify-center w-20 h-20 bg-amber-900/30 rounded-2xl text-4xl shrink-0">
              🏨
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard
            title="Total Stays"
            value={PAST_BOOKINGS.length + UPCOMING_BOOKINGS.length}
            color="amber"
            icon={<BedDouble size={18} />}
          />
          <StatCard
            title="Upcoming"
            value={UPCOMING_BOOKINGS.length}
            color="blue"
            icon={<Calendar size={18} />}
          />
          <StatCard
            title="Nights Stayed"
            value={12}
            change={2}
            color="green"
            icon={<Clock size={18} />}
          />
          <StatCard
            title="Loyalty Points"
            value={240}
            change={40}
            color="purple"
            icon={<Star size={18} />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Upcoming Bookings */}
          <div className="lg:col-span-2 bg-gray-900 border border-gray-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-surface font-semibold">Upcoming Bookings</h3>
              <Link
                href="/dashboard/guest/bookings"
                className="text-background hover:text-amber-300 text-sm flex items-center gap-1"
              >
                View all <ChevronRight size={14} />
              </Link>
            </div>
            {UPCOMING_BOOKINGS.length === 0 ? (
              <div className="text-center py-10 text-surface">
                <BedDouble size={36} className="mx-auto mb-2 opacity-40" />
                <p>No upcoming bookings</p>
                <Link
                  href="/dashboard/guest/rooms"
                  className="text-amber-400 hover:text-amber-300 text-sm mt-2 block"
                >
                  Browse available rooms →
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {UPCOMING_BOOKINGS.map((b) => (
                  <div
                    key={b.id}
                    className="bg-[#6b510a60]/20 border border-gray-700 rounded-xl p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="text-secondary-light font-medium text-sm">
                            {b.room}
                          </h4>
                          <Badge
                            variant={
                              statusVariant[
                                b.status as keyof typeof statusVariant
                              ]
                            }
                          >
                            {b.status}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-3 text-xs text-accent">
                          <span className="flex items-center gap-1">
                            <Calendar size={11} />{" "}
                            {new Date(b.checkIn).toLocaleDateString()}
                          </span>
                          <span>→</span>
                          <span>
                            {new Date(b.checkOut).toLocaleDateString()}
                          </span>
                          <span>·</span>
                          <span>{b.nights} nights</span>
                        </div>
                        <p className="text-xs text-surface mt-1 font-mono">
                          {b.id}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-surface2 font-bold text-sm">
                          ₦{b.amount.toLocaleString()}
                        </p>
                        <button className="text-xs text-surface/50 hover:text-accent/85 transition-colors mt-1">
                          Details
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Notifications</h3>
              <Link
                href="/dashboard/guest/notifications"
                className="text-accent hover:text-text-soft text-sm"
              >
                <Bell size={16} />
              </Link>
            </div>
            <div className="space-y-3">
              {NOTIFICATIONS.map((n) => (
                <div
                  key={n.id}
                  className={`p-3 rounded-xl border text-sm ${
                    n.type === "success"
                      ? "bg-green-900/20 border-green-700/30"
                      : n.type === "warning"
                        ? "bg-yellow-900/20 border-yellow-700/30"
                        : "bg-blue-900/20 border-blue-700/30"
                  }`}
                >
                  <p className="text-surface">{n.message}</p>
                  <p className="text-accent-dark text-xs mt-1">{n.time}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Past Bookings */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-surface2 font-semibold">Past Stays</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-secondary-light text-xs uppercase tracking-wider border-b border-gray-700">
                  <th className="text-left pb-3">Booking ID</th>
                  <th className="text-left pb-3">Room</th>
                  <th className="text-left pb-3">Check-In</th>
                  <th className="text-left pb-3">Check-Out</th>
                  <th className="text-right pb-3">Amount</th>
                  <th className="text-left pb-3">Status</th>
                  <th className="text-left pb-3">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {PAST_BOOKINGS.map((b) => (
                  <tr key={b.id} className="hover:bg-gray-800/30">
                    <td className="py-3 text-accent/80 font-mono text-xs">
                      {b.id}
                    </td>
                    <td className="py-3 text-surface/70">{b.room}</td>
                    <td className="py-3 text-text-soft">
                      {new Date(b.checkIn).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-accent/70">
                      {new Date(b.checkOut).toLocaleDateString()}
                    </td>
                    <td className="py-3 text-right text-white font-medium">
                      ₦{b.amount.toLocaleString()}
                    </td>
                    <td className="py-3">
                      <Badge
                        variant={
                          statusVariant[b.status as keyof typeof statusVariant]
                        }
                      >
                        {b.status}
                      </Badge>
                    </td>
                    <td className="py-3">
                      <button className="text-xs text-text-soft hover:text-accent transition-colors flex items-center gap-1">
                        <Star size={11} /> Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            {
              label: "Room Service",
              icon: "🍽️",
              href: "/dashboard/guest/services",
              desc: "Order to your room",
            },
            {
              label: "Key Card",
              icon: "🗝️",
              href: "/dashboard/guest/keycard",
              desc: "Manage access",
            },
            {
              label: "Verify Account",
              icon: "🛡️",
              href: "/verification",
              desc: "Complete KYC",
            },
            {
              label: "My Profile",
              icon: "👤",
              href: "/dashboard/guest/profile",
              desc: "Update info",
            },
          ].map((a) => (
            <Link
              key={a.label}
              href={a.href}
              className="flex flex-col items-center gap-2 p-4 bg-gray-900 border border-gray-700 hover:border-amber-600/50 rounded-xl transition-all text-center group"
            >
              <span className="text-2xl">{a.icon}</span>
              <div>
                <p className="text-white text-xs font-medium group-hover:text-amber-400 transition-colors">
                  {a.label}
                </p>
                <p className="text-text-soft text-xs">{a.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
