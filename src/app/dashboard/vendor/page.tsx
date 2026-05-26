"use client";
import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import StatCard from "@/components/ui/StatCard";
import Badge from "@/components/ui/Badge";
import {
  Package,
  TrendingUp,
  DollarSign,
  Star,
  ShoppingBag,
  Plus,
  Eye,
  Edit2,
} from "lucide-react";

const DEMO_SERVICES = [
  {
    id: "1",
    name: "Luxury Turn-Down Service",
    category: "Guest Experience",
    price: 15000,
    stock: 45,
    sold: 23,
    status: "active" as const,
    rating: 4.8,
  },
  {
    id: "2",
    name: "Aromatherapy Welcome Kit",
    category: "Wellness",
    price: 8500,
    stock: 30,
    sold: 18,
    status: "active" as const,
    rating: 4.6,
  },
  {
    id: "3",
    name: "Premium Room Fragrance",
    category: "Ambiance",
    price: 3500,
    stock: 80,
    sold: 54,
    status: "active" as const,
    rating: 4.7,
  },
  {
    id: "4",
    name: "Silk Sleep Mask",
    category: "Amenities",
    price: 4200,
    stock: 0,
    sold: 55,
    status: "out_of_stock" as const,
    rating: 4.5,
  },
  {
    id: "5",
    name: "Travel Comfort Bundle",
    category: "Hospitality",
    price: 9800,
    stock: 40,
    sold: 12,
    status: "pending" as const,
    rating: 0,
  },
];

const RECENT_ORDERS = [
  {
    id: "ORD-001",
    service: "Luxury Turn-Down Service",
    qty: 2,
    amount: 30000,
    status: "delivered",
    date: "2025-01-04",
  },
  {
    id: "ORD-002",
    service: "Aromatherapy Welcome Kit",
    qty: 1,
    amount: 8500,
    status: "processing",
    date: "2025-01-03",
  },
  {
    id: "ORD-003",
    service: "Premium Room Fragrance",
    qty: 3,
    amount: 10500,
    status: "delivered",
    date: "2025-01-02",
  },
  {
    id: "ORD-004",
    service: "Silk Sleep Mask",
    qty: 1,
    amount: 4200,
    status: "pending",
    date: "2025-01-01",
  },
];

const statusVariant = {
  active: "success",
  out_of_stock: "danger",
  pending: "warning",
} as const;
const orderStatusVariant = {
  delivered: "success",
  processing: "info",
  pending: "warning",
} as const;

export default function VendorDashboard() {
  const [activeTab, setActiveTab] = useState<
    "overview" | "services" | "orders"
  >("overview");

  const chartHeightClasses = [
    "h-[60%]",
    "h-[80%]",
    "h-[45%]",
    "h-[90%]",
    "h-[70%]",
    "h-[100%]",
    "h-[55%]",
  ];

  const getSoldWidthClass = (sold: number) => {
    if (sold <= 10) return "w-[20%]";
    if (sold <= 20) return "w-1/4";
    if (sold <= 30) return "w-1/3";
    if (sold <= 40) return "w-1/2";
    if (sold <= 50) return "w-2/3";
    return "w-full";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Vendor Dashboard</h1>
            <p className="text-gray-400 text-sm mt-0.5">
              HotelSupplies Co · Active Vendor
            </p>
          </div>
          <button className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus size={16} /> Add Service
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg w-fit">
          {(["overview", "services", "orders"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setActiveTab(t)}
              className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${activeTab === t ? "bg-amber-600 text-white" : "text-gray-400 hover:text-white"}`}
            >
              {t}
            </button>
          ))}
        </div>

        {activeTab === "overview" && (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              <StatCard
                title="Total Revenue"
                value={580000}
                prefix="₦"
                change={15.2}
                changeLabel="this month"
                color="amber"
                icon={<DollarSign size={20} />}
              />
              <StatCard
                title="Services"
                value={DEMO_SERVICES.length}
                change={0}
                color="blue"
                icon={<Package size={20} />}
              />
              <StatCard
                title="Total Orders"
                value={162}
                change={8.4}
                color="green"
                icon={<ShoppingBag size={20} />}
              />
              <StatCard
                title="Avg Rating"
                value="4.7"
                change={0.1}
                color="purple"
                icon={<Star size={20} />}
              />
            </div>

            {/* Revenue Chart */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
                <h3 className="text-white font-semibold mb-4">
                  Revenue This Week
                </h3>
                <div className="flex items-end gap-2 h-32">
                  {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(
                    (day, i) => (
                      <div
                        key={day}
                        className="flex-1 flex flex-col items-center gap-1"
                      >
                        <div
                          className={`w-full bg-amber-600 hover:bg-amber-500 rounded-t transition-colors ${chartHeightClasses[i]}`}
                        />
                        <span className="text-xs text-gray-500">{day}</span>
                      </div>
                    ),
                  )}
                </div>
              </div>

              <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
                <h3 className="text-white font-semibold mb-4">Top Services</h3>
                <div className="space-y-3">
                  {DEMO_SERVICES.filter((p) => p.sold > 0)
                    .sort((a, b) => b.sold - a.sold)
                    .slice(0, 4)
                    .map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between"
                      >
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-medium truncate">
                            {p.name}
                          </p>
                          <div className="flex items-center gap-1 mt-0.5">
                            <div
                              className={`h-1 bg-amber-600 rounded-full max-w-[120px] ${getSoldWidthClass(p.sold)}`}
                            />
                            <span className="text-xs text-gray-500">
                              {p.sold} sold
                            </span>
                          </div>
                        </div>
                        <span className="text-amber-400 text-sm font-semibold ml-3">
                          ₦{(p.price * p.sold).toLocaleString()}
                        </span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Recent Orders */}
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
              <h3 className="text-white font-semibold mb-4">Recent Orders</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-700">
                      <th className="text-left pb-3">Order ID</th>
                      <th className="text-left pb-3">Service</th>
                      <th className="text-right pb-3">Qty</th>
                      <th className="text-right pb-3">Amount</th>
                      <th className="text-left pb-3">Status</th>
                      <th className="text-left pb-3">Date</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-700/50">
                    {RECENT_ORDERS.map((o) => (
                      <tr key={o.id} className="hover:bg-gray-800/30">
                        <td className="py-3 text-amber-400 font-mono text-xs">
                          {o.id}
                        </td>
                        <td className="py-3 text-gray-300">{o.service}</td>
                        <td className="py-3 text-right text-gray-300">
                          {o.qty}
                        </td>
                        <td className="py-3 text-right text-white font-medium">
                          ₦{o.amount.toLocaleString()}
                        </td>
                        <td className="py-3">
                          <Badge
                            variant={
                              orderStatusVariant[
                                o.status as keyof typeof orderStatusVariant
                              ]
                            }
                          >
                            {o.status}
                          </Badge>
                        </td>
                        <td className="py-3 text-gray-400">
                          {new Date(o.date).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {activeTab === "services" && (
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-white font-semibold">My Services</h3>
              <button className="flex items-center gap-2 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm transition-colors">
                <Plus size={14} /> Add Service
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {DEMO_SERVICES.map((p) => (
                <div
                  key={p.id}
                  className="bg-gray-800 border border-gray-700 rounded-xl p-4 hover:border-gray-600 transition-colors"
                >
                  <div className="h-28 bg-gray-700 rounded-lg flex items-center justify-center text-3xl mb-3">
                    🛎️
                  </div>
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h4 className="text-white font-medium text-sm">{p.name}</h4>
                    <Badge variant={statusVariant[p.status]}>
                      {p.status.replace("_", " ")}
                    </Badge>
                  </div>
                  <p className="text-gray-500 text-xs mb-2">{p.category}</p>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-amber-400 font-bold">
                      ₦{p.price.toLocaleString()}
                    </span>
                    <span className="text-gray-400">{p.stock} available</span>
                  </div>
                  {p.rating > 0 && (
                    <div className="flex items-center gap-1 mt-2 text-xs text-gray-400">
                      <Star
                        size={11}
                        className="text-amber-400 fill-amber-400"
                      />
                      {p.rating} · {p.sold} sold
                    </div>
                  )}
                  <div className="flex gap-2 mt-3">
                    <button className="flex-1 py-1.5 text-xs border border-gray-600 text-gray-300 rounded-lg hover:border-amber-600 hover:text-amber-400 transition-colors flex items-center justify-center gap-1">
                      <Eye size={12} /> View
                    </button>
                    <button className="flex-1 py-1.5 text-xs bg-gray-700 hover:bg-gray-600 text-white rounded-lg transition-colors flex items-center justify-center gap-1">
                      <Edit2 size={12} /> Edit
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "orders" && (
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-5">All Orders</h3>
            <div className="space-y-3">
              {RECENT_ORDERS.map((o) => (
                <div
                  key={o.id}
                  className="flex items-center justify-between p-4 bg-gray-800 rounded-xl border border-gray-700"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-amber-400 font-mono text-xs">
                        {o.id}
                      </span>
                      <Badge
                        variant={
                          orderStatusVariant[
                            o.status as keyof typeof orderStatusVariant
                          ]
                        }
                      >
                        {o.status}
                      </Badge>
                    </div>
                    <p className="text-white text-sm font-medium">
                      {o.service}
                    </p>
                    <p className="text-gray-400 text-xs">
                      Qty: {o.qty} · {new Date(o.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-amber-400 font-bold">
                      ₦{o.amount.toLocaleString()}
                    </p>
                    <button className="text-xs text-gray-400 hover:text-amber-400 mt-1 transition-colors">
                      View Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
