"use client";
import React, { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import DataTable, { Column } from "@/components/ui/DataTable";
import Badge from "@/components/ui/Badge";
import Modal from "@/components/ui/Modal";
import { ShoppingBag, Eye, CheckCircle, XCircle, Truck } from "lucide-react";
import { toast } from "sonner";

interface Order {
  id: string;
  orderId: string;
  customerName: string;
  vendorName: string;
  service: string;
  qty: number;
  amount: number;
  status: "pending" | "processing" | "shipped" | "delivered" | "cancelled";
  paymentStatus: "paid" | "pending" | "refunded";
  createdAt: string;
}

const DEMO_ORDERS: Order[] = [
  {
    id: "1",
    orderId: "ORD-1001",
    customerName: "Adaeze Williams",
    vendorName: "HotelSupplies Co",
    service: "Luxury Turn-Down Service",
    qty: 2,
    amount: 30000,
    status: "delivered",
    paymentStatus: "paid",
    createdAt: "2025-01-04",
  },
  {
    id: "2",
    orderId: "ORD-1002",
    customerName: "Emeka Johnson",
    vendorName: "Scent Haven",
    service: "Aromatherapy Welcome Kit",
    qty: 1,
    amount: 8500,
    status: "processing",
    paymentStatus: "paid",
    createdAt: "2025-01-03",
  },
  {
    id: "3",
    orderId: "ORD-1003",
    customerName: "Fatima Aliyu",
    vendorName: "Sleep Luxe",
    service: "Memory Foam Pillow",
    qty: 2,
    amount: 24000,
    status: "pending",
    paymentStatus: "pending",
    createdAt: "2025-01-03",
  },
  {
    id: "4",
    orderId: "ORD-1004",
    customerName: "Zainab Musa",
    vendorName: "Gourmet Box",
    service: "Mini Bar Bundle",
    qty: 3,
    amount: 16500,
    status: "shipped",
    paymentStatus: "paid",
    createdAt: "2025-01-02",
  },
  {
    id: "5",
    orderId: "ORD-1005",
    customerName: "Taiwo Adebayo",
    vendorName: "QuietZone",
    service: "Noise-Cancelling Earplugs",
    qty: 5,
    amount: 10000,
    status: "cancelled",
    paymentStatus: "refunded",
    createdAt: "2025-01-01",
  },
  {
    id: "6",
    orderId: "ORD-1006",
    customerName: "Chukwudi Okafor",
    vendorName: "HotelSupplies Co",
    service: "Premium Room Fragrance",
    qty: 3,
    amount: 10500,
    status: "delivered",
    paymentStatus: "paid",
    createdAt: "2024-12-30",
  },
];

const orderStatusVariant = {
  pending: "warning",
  processing: "info",
  shipped: "purple",
  delivered: "success",
  cancelled: "danger",
} as const;
const payStatusVariant = {
  paid: "success",
  pending: "warning",
  refunded: "info",
} as const;

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<Order[]>(DEMO_ORDERS);
  const [viewing, setViewing] = useState<Order | null>(null);
  const [filter, setFilter] = useState<Order["status"] | "all">("all");

  const filtered =
    filter === "all" ? orders : orders.filter((o) => o.status === filter);

  const updateStatus = (id: string, status: Order["status"]) => {
    setOrders((o) => o.map((x) => (x.id === id ? { ...x, status } : x)));
    setViewing(null);
    toast.success(`Order status updated to ${status}`);
  };

  const columns: Column<Order>[] = [
    {
      key: "orderId",
      label: "Order ID",
      render: (v) => (
        <span className="text-amber-400 font-mono text-xs">{String(v)}</span>
      ),
    },
    {
      key: "customerName",
      label: "Customer",
      sortable: true,
      render: (v) => <span className="text-white text-sm">{String(v)}</span>,
    },
    {
      key: "service",
      label: "Service",
      render: (v, row) => (
        <div>
          <p className="text-gray-300 text-sm">{String(v)}</p>
          <p className="text-gray-500 text-xs">{row.vendorName}</p>
        </div>
      ),
    },
    {
      key: "qty",
      label: "Qty",
      render: (v) => <span className="text-gray-300 text-sm">{String(v)}</span>,
    },
    {
      key: "amount",
      label: "Amount",
      sortable: true,
      render: (v) => (
        <span className="text-amber-400 font-medium text-sm">
          ₦{Number(v).toLocaleString()}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (v) => (
        <Badge variant={orderStatusVariant[v as Order["status"]]}>
          {String(v)}
        </Badge>
      ),
    },
    {
      key: "paymentStatus",
      label: "Payment",
      render: (v) => (
        <Badge variant={payStatusVariant[v as Order["paymentStatus"]]}>
          {String(v)}
        </Badge>
      ),
    },
    {
      key: "createdAt",
      label: "Date",
      sortable: true,
      render: (v) => (
        <span className="text-gray-400 text-xs">
          {new Date(String(v)).toLocaleDateString()}
        </span>
      ),
    },
    {
      key: "id",
      label: "Actions",
      render: (_, row) => (
        <button
          aria-label="View order details"
          onClick={() => setViewing(row)}
          className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors"
        >
          <Eye size={14} />
        </button>
      ),
    },
  ];

  const totalRevenue = orders
    .filter((o) => o.paymentStatus === "paid")
    .reduce((s, o) => s + o.amount, 0);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Orders Management</h1>
          <p className="text-gray-400 text-sm mt-0.5">
            {orders.length} total orders
          </p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            {
              label: "Total Orders",
              value: orders.length,
              color: "text-white",
            },
            {
              label: "Pending",
              value: orders.filter((o) => o.status === "pending").length,
              color: "text-yellow-400",
            },
            {
              label: "Delivered",
              value: orders.filter((o) => o.status === "delivered").length,
              color: "text-green-400",
            },
            {
              label: "Revenue",
              value: `₦${totalRevenue.toLocaleString()}`,
              color: "text-amber-400",
            },
          ].map((s) => (
            <div
              key={s.label}
              className="bg-gray-900 border border-gray-700 rounded-xl p-4"
            >
              <p className="text-gray-400 text-xs mb-1">{s.label}</p>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg w-fit flex-wrap">
          {(
            [
              "all",
              "pending",
              "processing",
              "shipped",
              "delivered",
              "cancelled",
            ] as const
          ).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${filter === f ? "bg-amber-600 text-white" : "text-gray-400 hover:text-white"}`}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <DataTable
            data={filtered}
            columns={columns}
            searchPlaceholder="Search orders…"
          />
        </div>

        <Modal
          open={!!viewing}
          onClose={() => setViewing(null)}
          title="Order Details"
          size="md"
        >
          {viewing && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: "Order ID", value: viewing.orderId },
                  { label: "Customer", value: viewing.customerName },
                  { label: "Vendor", value: viewing.vendorName },
                  { label: "Service", value: viewing.service },
                  { label: "Quantity", value: String(viewing.qty) },
                  {
                    label: "Amount",
                    value: `₦${viewing.amount.toLocaleString()}`,
                  },
                  { label: "Payment", value: viewing.paymentStatus },
                  {
                    label: "Date",
                    value: new Date(viewing.createdAt).toLocaleDateString(),
                  },
                ].map((item) => (
                  <div key={item.label} className="bg-gray-800 rounded-lg p-3">
                    <p className="text-gray-500 text-xs mb-1">{item.label}</p>
                    <p className="text-white font-medium text-sm">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
              <div>
                <p className="text-gray-400 text-sm mb-2">Update Status</p>
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      "pending",
                      "processing",
                      "shipped",
                      "delivered",
                      "cancelled",
                    ] as Order["status"][]
                  ).map((s) => (
                    <button
                      key={s}
                      onClick={() => updateStatus(viewing.id, s)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors ${viewing.status === s ? "bg-amber-600 text-white" : "border border-gray-600 text-gray-300 hover:border-amber-600 hover:text-amber-400"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
