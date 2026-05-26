'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DataTable, { Column } from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Users, Eye, Mail, Phone, Star, Ban, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: 'active' | 'suspended' | 'unverified';
  totalBookings: number;
  totalSpent: number;
  rating: number;
  joined: string;
  lastSeen: string;
  referralCode: string;
}

const DEMO_CUSTOMERS: Customer[] = [
  { id: '1', name: 'Adaeze Williams', email: 'ada@email.com', phone: '+234 801 111 2222', status: 'active', totalBookings: 12, totalSpent: 480000, rating: 4.9, joined: '2023-01-10', lastSeen: '2025-01-02', referralCode: 'ADA8X2' },
  { id: '2', name: 'Emeka Johnson', email: 'emeka@email.com', phone: '+234 802 222 3333', status: 'active', totalBookings: 7, totalSpent: 210000, rating: 4.5, joined: '2023-04-22', lastSeen: '2024-12-28', referralCode: 'EMK4Y7' },
  { id: '3', name: 'Fatima Aliyu', email: 'fatima@email.com', phone: '+234 803 333 4444', status: 'unverified', totalBookings: 1, totalSpent: 25000, rating: 0, joined: '2024-11-15', lastSeen: '2024-11-15', referralCode: 'FAT2Z9' },
  { id: '4', name: 'Chukwudi Okafor', email: 'chudi@email.com', phone: '+234 804 444 5555', status: 'suspended', totalBookings: 3, totalSpent: 95000, rating: 3.2, joined: '2023-08-05', lastSeen: '2024-09-01', referralCode: 'CHU6W3' },
  { id: '5', name: 'Zainab Musa', email: 'zainab@email.com', phone: '+234 805 555 6666', status: 'active', totalBookings: 20, totalSpent: 760000, rating: 4.8, joined: '2022-12-01', lastSeen: '2025-01-04', referralCode: 'ZAI1P5' },
  { id: '6', name: 'Taiwo Adebayo', email: 'taiwo@email.com', phone: '+234 806 666 7777', status: 'active', totalBookings: 5, totalSpent: 175000, rating: 4.3, joined: '2024-03-17', lastSeen: '2024-12-10', referralCode: 'TAI9K1' },
];

const statusVariant = { active: 'success', suspended: 'danger', unverified: 'warning' } as const;

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<Customer[]>(DEMO_CUSTOMERS);
  const [viewing, setViewing] = useState<Customer | null>(null);

  const toggleSuspend = (id: string, current: Customer['status']) => {
    const next = current === 'suspended' ? 'active' : 'suspended';
    setCustomers((c) => c.map((x) => x.id === id ? { ...x, status: next } : x));
    toast.success(`Customer ${next}`);
  };

  const columns: Column<Customer>[] = [
    {
      key: 'name', label: 'Customer', sortable: true, render: (v, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-900/40 rounded-full flex items-center justify-center text-blue-400 text-sm font-bold">
            {String(v).charAt(0)}
          </div>
          <div>
            <p className="text-white font-medium text-sm">{String(v)}</p>
            <p className="text-gray-500 text-xs">{row.email}</p>
          </div>
        </div>
      )
    },
    { key: 'status', label: 'Status', render: (v) => <Badge variant={statusVariant[v as Customer['status']]}>{String(v)}</Badge> },
    { key: 'totalBookings', label: 'Bookings', sortable: true, render: (v) => <span className="text-gray-300 text-sm">{String(v)}</span> },
    { key: 'totalSpent', label: 'Spent', sortable: true, render: (v) => <span className="text-amber-400 font-medium text-sm">₦{Number(v).toLocaleString()}</span> },
    { key: 'rating', label: 'Rating', render: (v) => Number(v) > 0 ? <span className="flex items-center gap-1 text-sm"><Star size={12} className="text-amber-400 fill-amber-400" /><span className="text-white">{Number(v).toFixed(1)}</span></span> : <span className="text-gray-500 text-sm">—</span> },
    { key: 'lastSeen', label: 'Last Seen', sortable: true, render: (v) => <span className="text-gray-400 text-sm">{new Date(String(v)).toLocaleDateString()}</span> },
    {
      key: 'id', label: 'Actions', render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <button onClick={() => setViewing(row)} className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors"><Eye size={14} /></button>
          <button onClick={() => toggleSuspend(row.id, row.status)} className={`p-1.5 rounded-lg transition-colors ${row.status === 'suspended' ? 'text-gray-400 hover:text-green-400 hover:bg-green-900/30' : 'text-gray-400 hover:text-red-400 hover:bg-red-900/30'}`}>
            {row.status === 'suspended' ? <CheckCircle size={14} /> : <Ban size={14} />}
          </button>
        </div>
      )
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Customer Management</h1>
          <p className="text-gray-400 text-sm mt-0.5">{customers.length} registered customers</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Customers', value: customers.length, color: 'text-white' },
            { label: 'Active', value: customers.filter((c) => c.status === 'active').length, color: 'text-green-400' },
            { label: 'Unverified', value: customers.filter((c) => c.status === 'unverified').length, color: 'text-yellow-400' },
            { label: 'Total Revenue', value: `₦${customers.reduce((s, c) => s + c.totalSpent, 0).toLocaleString()}`, color: 'text-amber-400' },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <p className="text-gray-400 text-xs mb-1">{s.label}</p>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <DataTable data={customers} columns={columns} searchPlaceholder="Search customers…" />
        </div>

        <Modal open={!!viewing} onClose={() => setViewing(null)} title="Customer Details" size="md">
          {viewing && (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-blue-900/40 rounded-full flex items-center justify-center text-2xl font-bold text-blue-400">
                  {viewing.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-white font-bold">{viewing.name}</h3>
                  <Badge variant={statusVariant[viewing.status]}>{viewing.status}</Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: 'Email', value: viewing.email },
                  { label: 'Phone', value: viewing.phone },
                  { label: 'Total Bookings', value: String(viewing.totalBookings) },
                  { label: 'Total Spent', value: `₦${viewing.totalSpent.toLocaleString()}` },
                  { label: 'Rating Given', value: viewing.rating > 0 ? `${viewing.rating}/5` : 'None' },
                  { label: 'Referral Code', value: viewing.referralCode },
                  { label: 'Joined', value: new Date(viewing.joined).toLocaleDateString() },
                  { label: 'Last Seen', value: new Date(viewing.lastSeen).toLocaleDateString() },
                ].map((item) => (
                  <div key={item.label} className="bg-gray-800 rounded-lg p-3">
                    <p className="text-gray-500 text-xs mb-1">{item.label}</p>
                    <p className="text-white font-medium text-sm break-all">{item.value}</p>
                  </div>
                ))}
              </div>
              <button
                onClick={() => { toggleSuspend(viewing.id, viewing.status); setViewing(null); }}
                className={`w-full py-2.5 rounded-lg text-sm font-medium transition-colors ${viewing.status === 'suspended' ? 'bg-green-700 hover:bg-green-600 text-white' : 'bg-red-700 hover:bg-red-600 text-white'}`}
              >
                {viewing.status === 'suspended' ? 'Activate Account' : 'Suspend Account'}
              </button>
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
