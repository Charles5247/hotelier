'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DataTable, { Column } from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import { Calendar, CheckCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface Booking {
  id: string;
  guestName: string;
  roomNumber: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  nights: number;
  status: 'confirmed' | 'checked_in' | 'checked_out' | 'cancelled';
  amount: number;
  paid: boolean;
}

const BOOKINGS: Booking[] = [
  { id: 'BK-001', guestName: 'Adaeze Williams', roomNumber: '204', roomType: 'Deluxe Suite', checkIn: '2025-01-10', checkOut: '2025-01-13', nights: 3, status: 'confirmed', amount: 225000, paid: true },
  { id: 'BK-002', guestName: 'Emeka Johnson', roomNumber: '110', roomType: 'Standard Room', checkIn: '2025-01-05', checkOut: '2025-01-07', nights: 2, status: 'checked_in', amount: 50000, paid: true },
  { id: 'BK-003', guestName: 'Zainab Musa', roomNumber: '401', roomType: 'Presidential Suite', checkIn: '2025-01-12', checkOut: '2025-01-17', nights: 5, status: 'confirmed', amount: 750000, paid: false },
  { id: 'BK-004', guestName: 'Taiwo Adebayo', roomNumber: '305', roomType: 'Executive Room', checkIn: '2025-01-03', checkOut: '2025-01-05', nights: 2, status: 'checked_out', amount: 90000, paid: true },
  { id: 'BK-005', guestName: 'Fatima Aliyu', roomNumber: '202', roomType: 'Family Room', checkIn: '2025-01-15', checkOut: '2025-01-18', nights: 3, status: 'confirmed', amount: 165000, paid: false },
];

const statusVariant = { confirmed: 'info', checked_in: 'success', checked_out: 'default', cancelled: 'danger' } as const;

export default function StaffBookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>(BOOKINGS);
  const [filter, setFilter] = useState<'all' | Booking['status']>('all');

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  const checkIn = (id: string) => {
    setBookings((b) => b.map((x) => x.id === id ? { ...x, status: 'checked_in' as const } : x));
    toast.success('Guest checked in successfully');
  };

  const checkOut = (id: string) => {
    setBookings((b) => b.map((x) => x.id === id ? { ...x, status: 'checked_out' as const } : x));
    toast.success('Guest checked out successfully');
  };

  const columns: Column<Booking>[] = [
    { key: 'id', label: 'Booking ID', render: (v) => <span className="text-amber-400 font-mono text-xs">{String(v)}</span> },
    { key: 'guestName', label: 'Guest', sortable: true, render: (v) => <span className="text-white text-sm font-medium">{String(v)}</span> },
    { key: 'roomNumber', label: 'Room', render: (v, row) => (
      <div>
        <p className="text-amber-400 font-bold text-sm">#{String(v)}</p>
        <p className="text-gray-500 text-xs">{row.roomType}</p>
      </div>
    )},
    { key: 'checkIn', label: 'Check-In', sortable: true, render: (v) => <span className="text-gray-300 text-sm">{new Date(String(v)).toLocaleDateString()}</span> },
    { key: 'checkOut', label: 'Check-Out', sortable: true, render: (v) => <span className="text-gray-300 text-sm">{new Date(String(v)).toLocaleDateString()}</span> },
    { key: 'nights', label: 'Nights', render: (v) => <span className="text-gray-400 text-sm">{String(v)}</span> },
    { key: 'status', label: 'Status', render: (v) => <Badge variant={statusVariant[v as Booking['status']]}>{String(v).replace('_', ' ')}</Badge> },
    { key: 'amount', label: 'Amount', render: (v, row) => (
      <div>
        <p className="text-amber-400 font-medium text-sm">₦{Number(v).toLocaleString()}</p>
        <Badge variant={row.paid ? 'success' : 'warning'} className="mt-0.5">{row.paid ? 'Paid' : 'Unpaid'}</Badge>
      </div>
    )},
    { key: 'id', label: 'Action', render: (_, row) => (
      <div className="flex gap-1.5">
        {row.status === 'confirmed' && (
          <button onClick={() => checkIn(row.id)} className="px-2.5 py-1 text-xs bg-green-700 hover:bg-green-600 text-white rounded-lg transition-colors flex items-center gap-1">
            <CheckCircle size={11} /> Check In
          </button>
        )}
        {row.status === 'checked_in' && (
          <button onClick={() => checkOut(row.id)} className="px-2.5 py-1 text-xs bg-amber-600 hover:bg-amber-700 text-white rounded-lg transition-colors flex items-center gap-1">
            <Clock size={11} /> Check Out
          </button>
        )}
      </div>
    )},
  ];

  const today = new Date().toISOString().split('T')[0];
  const arrivingToday = bookings.filter((b) => b.checkIn === today && b.status === 'confirmed').length;
  const departingToday = bookings.filter((b) => b.checkOut === today && b.status === 'checked_in').length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Bookings</h1>
          <p className="text-gray-400 text-sm mt-0.5">{arrivingToday} arriving · {departingToday} departing today</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Bookings', value: bookings.length, color: 'text-white' },
            { label: 'Confirmed', value: bookings.filter((b) => b.status === 'confirmed').length, color: 'text-blue-400' },
            { label: 'Checked In', value: bookings.filter((b) => b.status === 'checked_in').length, color: 'text-green-400' },
            { label: 'Checked Out', value: bookings.filter((b) => b.status === 'checked_out').length, color: 'text-gray-400' },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <p className="text-gray-400 text-xs mb-1">{s.label}</p>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg w-fit">
          {(['all', 'confirmed', 'checked_in', 'checked_out'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${filter === f ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <DataTable data={filtered} columns={columns} searchPlaceholder="Search bookings…" />
        </div>
      </div>
    </DashboardLayout>
  );
}
