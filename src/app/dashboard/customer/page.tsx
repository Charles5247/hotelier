"use client";
import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import {
  ShoppingBag,
  Heart,
  Gift,
  Settings,
  Star,
  Package,
  ChevronRight,
  Clock,
} from "lucide-react";
import Link from "next/link";

const RECENT_ORDERS = [
  {
    id: "ORD-881",
    service: "Luxury Turn-Down Service",
    amount: 30000,
    status: "delivered",
    date: "2025-01-04",
  },
  {
    id: "ORD-742",
    service: "Aromatherapy Welcome Kit",
    amount: 8500,
    status: "processing",
    date: "2025-01-02",
  },
  {
    id: "ORD-635",
    service: "Premium Room Fragrance",
    amount: 3500,
    status: "delivered",
    date: "2024-12-28",
  },
];

const SAVED_ITEMS = [
  { id: "1", name: "Silk Eye Mask", price: 4200, rating: 4.5 },
  { id: "2", name: "Memory Foam Pillow", price: 12000, rating: 4.9 },
  { id: "3", name: "Mini Bar Bundle", price: 5500, rating: 4.4 },
];

const statusVariant = {
  delivered: "success",
  processing: "info",
  pending: "warning",
  cancelled: "danger",
} as const;

export default function CustomerDashboard() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome */}
        <div className="bg-gradient-to-r from-amber-900/30 to-gray-800/50 border border-amber-700/30 rounded-2xl p-6">
          <h1 className="text-2xl font-bold text-white">Welcome back! 👋</h1>
          <p className="text-gray-400 mt-1">
            You have 2 active orders and 150 reward points ready to use.
          </p>
          <div className="flex items-center gap-3 mt-4">
            <Link
              href="/pos"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Browse Services
            </Link>
            <Link
              href="/dashboard/customer/orders"
              className="px-4 py-2 border border-gray-600 text-gray-300 hover:border-amber-600 hover:text-amber-400 rounded-lg text-sm transition-colors"
            >
              My Orders
            </Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <StatCard
            title="Total Orders"
            value={12}
            change={2}
            color="blue"
            icon={<ShoppingBag size={18} />}
          />
          <StatCard
            title="Total Spent"
            value={185000}
            prefix="₦"
            change={8.3}
            color="amber"
            icon={<Package size={18} />}
          />
          <StatCard
            title="Saved Items"
            value={SAVED_ITEMS.length}
            color="purple"
            icon={<Heart size={18} />}
          />
          <StatCard
            title="Reward Points"
            value={150}
            change={50}
            color="green"
            icon={<Gift size={18} />}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {/* Recent Orders */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Recent Orders</h3>
              <Link
                href="/dashboard/customer/orders"
                className="text-amber-400 hover:text-amber-300 text-sm flex items-center gap-1"
              >
                View all <ChevronRight size={14} />
              </Link>
            </div>
            <div className="space-y-3">
              {RECENT_ORDERS.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between p-3 bg-gray-800 rounded-xl"
                >
                  <div>
                    <p className="text-white text-sm font-medium">
                      {o.service}
                    </p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-gray-500 text-xs font-mono">
                        {o.id}
                      </span>
                      <span className="text-gray-600 text-xs">·</span>
                      <span className="text-gray-500 text-xs">
                        {new Date(o.date).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-amber-400 font-semibold text-sm">
                      ₦{o.amount.toLocaleString()}
                    </p>
                    <Badge
                      variant={
                        statusVariant[o.status as keyof typeof statusVariant]
                      }
                      className="mt-1"
                    >
                      {o.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Saved Items */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-white font-semibold">Saved Services</h3>
              <Link
                href="/dashboard/customer/saved"
                className="text-amber-400 hover:text-amber-300 text-sm flex items-center gap-1"
              >
                View all <ChevronRight size={14} />
              </Link>
            </div>
            <div className="space-y-3">
              {SAVED_ITEMS.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between p-3 bg-gray-800 rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-900/30 rounded-lg flex items-center justify-center text-lg">
                      🛍️
                    </div>
                    <div>
                      <p className="text-white text-sm font-medium">
                        {item.name}
                      </p>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Star
                          size={11}
                          className="text-amber-400 fill-amber-400"
                        />
                        <span className="text-xs text-gray-400">
                          {item.rating}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-amber-400 font-semibold text-sm">
                      ₦{item.price.toLocaleString()}
                    </span>
                    <button className="text-xs bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-lg transition-colors">
                      Book
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">Quick Actions</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                label: "Browse Services",
                href: "/pos",
                icon: "🛎️",
                desc: "Book services",
              },
              {
                label: "My Orders",
                href: "/dashboard/customer/orders",
                icon: "📦",
                desc: "Track orders",
              },
              {
                label: "Referrals",
                href: "/dashboard/customer/referrals",
                icon: "🎁",
                desc: "Earn rewards",
              },
              {
                label: "Settings",
                href: "/dashboard/customer/settings",
                icon: "⚙️",
                desc: "Account settings",
              },
            ].map((a) => (
              <Link
                key={a.label}
                href={a.href}
                className="flex flex-col items-center gap-2 p-4 bg-gray-800 hover:bg-gray-750 border border-gray-700 hover:border-amber-600/50 rounded-xl transition-all text-center group"
              >
                <span className="text-2xl">{a.icon}</span>
                <div>
                  <p className="text-white text-xs font-medium group-hover:text-amber-400 transition-colors">
                    {a.label}
                  </p>
                  <p className="text-gray-500 text-xs">{a.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
