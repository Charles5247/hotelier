'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DataTable, { Column } from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { BedDouble, Eye, LogOut, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

interface Guest {
  id: string;
  name: string;
  email: string;
  phone: string;
  roomNumber: string;
  roomType: string;
  checkIn: string;
  checkOut: string;
  status: 'checked_in' | 'checked_out' | 'expected';
  amount: number;
  paid: boolean;
}

const DEMO_GUESTS: Guest[] = [
  { id: '1', name: 'Adaeze Williams', email: 'ada@email.com', phone: '+234 801 111 2222', roomNumber: '204', roomType: 'Deluxe Suite', checkIn: '2025-01-02', checkOut: '2025-01-06', status: 'checked_in', amount: 300000, paid: true },
  { id: '2', name: 'Emeka Johnson', email: 'emeka@email.com', phone: '+234 802 222 3333', roomNumber: '110', roomType: 'Standard Room', checkIn: '2025-01-04', checkOut: '2025-01-07', status: 'checked_in', amount: 75000, paid: false },
  { id: '3', name: 'Zainab Musa', email: 'zainab@email.com', phone: '+234 805 555 6666', roomNumber: '401', roomType: 'Presidential Suite', checkIn: '2025-01-08', checkOut: '2025-01-12', status: 'expected', amount: 600000, paid: true },
  { id: '4', name: 'Taiwo Adebayo', email: 'taiwo@email.com', phone: '+234 806 666 7777', roomNumber: '305', roomType: 'Executive Room', checkIn: '2024-12-30', checkOut: '2025-01-03', status: 'checked_out', amount: 180000, paid: true },
  { id: '5', name: 'Chukwudi Okafor', email: 'chudi@email.com', phone: '+234 804 444 5555', roomNumber: '202', roomType: 'Family Room', checkIn: '2025-01-05', checkOut: '2025-01-09', status: 'expected', amount: 220000, paid: false },
];

const statusVariant = { checked_in: 'success', checked_out: 'default', expected: 'info' } as const;

export default function AdminGuestsPage() {
  const [guests, setGuests] = useState<Guest[]>(DEMO_GUESTS);
  const [viewing, setViewing] = useState<Guest | null>(null);
  const [filter, setFilter] = useState<'all' | 'checked_in' | 'expected' | 'checked_out'>('all');

  const filtered = filter === 'all' ? guests : guests.filter((g) => g.status === filter);

  const checkout = (id: string) => {
    setGuests((g) => g.map((x) => x.id === id ? { ...x, status: 'checked_out' as const } : x));
    setViewing(null);
    toast.success('Guest checked out successfully');
  };

  const columns: Column<Guest>[] = [
    { key: 'name', label: 'Guest', sortable: true, render: (v, row) => (
      <div>
        <p className="text-white font-medium text-sm">{String(v)}</p>
        <p className="text-gray-500 text-xs">{row.email}</p>
      </div>
    )},
    { key: 'roomNumber', label: 'Room', render: (v, row) => (
      <div>
        <p className="text-amber-400 font-bold text-sm">#{String(v)}</p>
        <p className="text-gray-500 text-xs">{row.roomType}</p>
      </div>
    )},
    { key: 'checkIn', label: 'Check-In', sortable: true, render: (v) => <span className="text-gray-300 text-sm">{new Date(String(v)).toLocaleDateString()}</span> },
    { key: 'checkOut', label: 'Check-Out', sortable: true, render: (v) => <span className="text-gray-300 text-sm">{new Date(String(v)).toLocaleDateString()}</span> },
    { key: 'status', label: 'Status', render: (v) => <Badge variant={statusVariant[v as Guest['status']]}>{String(v).replace('_', ' ')}</Badge> },
    { key: 'amount', label: 'Amount', sortable: true, render: (v, row) => (
      <div>
        <p className="text-amber-400 font-medium text-sm">₦{Number(v).toLocaleString()}</p>
        <Badge variant={row.paid ? 'success' : 'warning'} className="mt-0.5">{row.paid ? 'Paid' : 'Unpaid'}</Badge>
      </div>
    )},
    { key: 'id', label: 'Actions', render: (_, row) => (
      <div className="flex gap-1.5">
        <button onClick={() => setViewing(row)} className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors"><Eye size={14} /></button>
        {row.status === 'checked_in' && (
          <button onClick={() => checkout(row.id)} className="p-1.5 text-gray-400 hover:text-amber-400 hover:bg-amber-900/30 rounded-lg transition-colors" title="Checkout"><LogOut size={14} /></button>
        )}
      </div>
    )},
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Guests</h1>
          <p className="text-gray-400 text-sm mt-0.5">{guests.filter((g) => g.status === 'checked_in').length} guests currently checked in</p>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Checked In', value: guests.filter((g) => g.status === 'checked_in').length, color: 'text-green-400' },
            { label: 'Expected Today', value: guests.filter((g) => g.status === 'expected').length, color: 'text-blue-400' },
            { label: 'Checked Out', value: guests.filter((g) => g.status === 'checked_out').length, color: 'text-gray-400' },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <p className="text-gray-400 text-xs mb-1">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg w-fit">
          {(['all', 'checked_in', 'expected', 'checked_out'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${filter === f ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              {f.replace('_', ' ')}
            </button>
          ))}
        </div>

        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <DataTable data={filtered} columns={columns} searchPlaceholder="Search guests…" />
        </div>

        <Modal open={!!viewing} onClose={() => setViewing(null)} title="Guest Details" size="md">
          {viewing && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-amber-900/40 rounded-full flex items-center justify-center text-xl font-bold text-amber-400">
                  {viewing.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-white font-bold">{viewing.name}</h3>
                  <Badge variant={statusVariant[viewing.status]}>{viewing.status.replace('_', ' ')}</Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Email', value: viewing.email },
                  { label: 'Phone', value: viewing.phone },
                  { label: 'Room', value: `#${viewing.roomNumber} - ${viewing.roomType}` },
                  { label: 'Check-In', value: new Date(viewing.checkIn).toLocaleDateString() },
                  { label: 'Check-Out', value: new Date(viewing.checkOut).toLocaleDateString() },
                  { label: 'Amount', value: `₦${viewing.amount.toLocaleString()}` },
                  { label: 'Payment', value: viewing.paid ? 'Paid' : 'Pending' },
                ].map((item) => (
                  <div key={item.label} className="bg-gray-800 rounded-lg p-3">
                    <p className="text-gray-500 text-xs mb-1">{item.label}</p>
                    <p className="text-white font-medium text-sm break-all">{item.value}</p>
                  </div>
                ))}
              </div>
              {viewing.status === 'checked_in' && (
                <button onClick={() => checkout(viewing.id)} className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                  <LogOut size={16} /> Check Out Guest
                </button>
              )}
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
