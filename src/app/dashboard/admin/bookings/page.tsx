'use client';
import { useState, useEffect } from 'react';
import { bookingsApi } from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { toast } from 'sonner';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  confirmed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  checked_in: 'bg-green-500/20 text-green-400 border-green-500/30',
  checked_out: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
};

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const load = () => {
    setLoading(true);
    bookingsApi.getAll()
      .then(r => setBookings(r.data.data || r.data.bookings || []))
      .catch(() => setBookings([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = bookings.filter(b =>
    (filter === 'all' || b.status === filter) &&
    (search === '' || b.guest_name?.toLowerCase().includes(search.toLowerCase()) ||
      b.booking_ref?.toLowerCase().includes(search.toLowerCase()) ||
      b.room_number?.toLowerCase().includes(search.toLowerCase()))
  );

  async function updateStatus(id: number, status: string) {
    try {
      await bookingsApi.updateStatus(id, status);
      toast.success(`Booking ${status.replace('_', ' ')}`);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status } : b));
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  }

  const STATUSES = ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'];

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-white">Bookings</h1>
            <p className="text-gray-400 text-sm mt-1">{bookings.length} total bookings</p>
          </div>
          <div className="flex gap-3">
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search guest, ref, room…"
              className="bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E] placeholder-gray-500 w-56"
            />
          </div>
        </div>

        {/* Status Filter */}
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('all')} className={`px-4 py-1.5 rounded-full text-sm transition-all ${filter === 'all' ? 'bg-[#C9A96E] text-[#1a1a1a]' : 'bg-[#2c2c2c] text-gray-400'}`}>All ({bookings.length})</button>
          {STATUSES.map(s => (
            <button key={s} onClick={() => setFilter(s)} className={`px-4 py-1.5 rounded-full text-sm capitalize transition-all ${filter === s ? 'bg-[#C9A96E] text-[#1a1a1a]' : 'bg-[#2c2c2c] text-gray-400'}`}>
              {s.replace('_', ' ')} ({bookings.filter(b => b.status === s).length})
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-2xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[rgba(255,255,255,0.05)] text-gray-400 text-xs uppercase tracking-wider">
                  <th className="text-left px-5 py-3">Ref</th>
                  <th className="text-left px-5 py-3">Guest</th>
                  <th className="text-left px-5 py-3">Room</th>
                  <th className="text-left px-5 py-3">Check-in</th>
                  <th className="text-left px-5 py-3">Check-out</th>
                  <th className="text-left px-5 py-3">Amount</th>
                  <th className="text-left px-5 py-3">Status</th>
                  <th className="text-left px-5 py-3">Payment</th>
                  <th className="text-left px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? Array(5).fill(0).map((_, i) => (
                  <tr key={i} className="border-b border-[rgba(255,255,255,0.04)]">
                    {Array(9).fill(0).map((_, j) => (
                      <td key={j} className="px-5 py-4"><div className="h-4 bg-[#2c2c2c] rounded animate-pulse w-20" /></td>
                    ))}
                  </tr>
                )) : filtered.map(b => (
                  <tr key={b.id} className="border-b border-[rgba(255,255,255,0.04)] hover:bg-[rgba(255,255,255,0.02)]">
                    <td className="px-5 py-4 font-mono text-[#C9A96E] text-xs">{b.booking_ref}</td>
                    <td className="px-5 py-4">
                      <div className="text-white font-medium">{b.guest_name}</div>
                      <div className="text-gray-500 text-xs">{b.guest_email}</div>
                    </td>
                    <td className="px-5 py-4 text-white">Room {b.room_number}<div className="text-gray-500 text-xs capitalize">{b.room_type}</div></td>
                    <td className="px-5 py-4 text-gray-300">{b.check_in}</td>
                    <td className="px-5 py-4 text-gray-300">{b.check_out}</td>
                    <td className="px-5 py-4 text-[#C9A96E] font-semibold">₦{Number(b.amount).toLocaleString()}</td>
                    <td className="px-5 py-4">
                      <span className={`text-xs px-2.5 py-1 rounded-full border capitalize ${STATUS_COLORS[b.status]}`}>
                        {b.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`text-xs px-2 py-0.5 rounded capitalize ${b.payment_status === 'paid' ? 'text-green-400' : b.payment_status === 'partial' ? 'text-yellow-400' : 'text-red-400'}`}>
                        {b.payment_status}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <select value={b.status} onChange={e => updateStatus(b.id, e.target.value)}
                        className="bg-[#2c2c2c] border border-[rgba(255,255,255,0.07)] text-gray-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none">
                        {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s.replace('_', ' ')}</option>)}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {!loading && filtered.length === 0 && (
            <div className="py-16 text-center text-gray-500">
              <div className="text-4xl mb-3">📋</div>
              <p>No bookings found</p>
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
