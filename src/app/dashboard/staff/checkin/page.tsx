'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { bookingsApi, keyCardsApi } from '@/lib/api';
import { toast } from 'sonner';

export default function CheckinPage() {
  const [search, setSearch] = useState('');
  const [booking, setBooking] = useState<any>(null);
  const [searching, setSearching] = useState(false);
  const [processing, setProcessing] = useState(false);

  async function searchBooking() {
    if (!search.trim()) return;
    setSearching(true); setBooking(null);
    try {
      const res = await bookingsApi.getById(search.trim());
      setBooking(res.data.data || res.data.booking);
      if (!res.data.data && !res.data.booking) toast.error('Booking not found');
    } catch { toast.error('Booking not found'); }
    finally { setSearching(false); }
  }

  async function handleCheckIn() {
    if (!booking) return;
    setProcessing(true);
    try {
      await bookingsApi.updateStatus(booking.id, 'checked_in');
      toast.success(`✅ ${booking.guest_name} checked in to Room ${booking.room_number}`);
      setBooking({ ...booking, status: 'checked_in' });
    } catch (err: any) { toast.error(err.response?.data?.message || 'Check-in failed'); }
    finally { setProcessing(false); }
  }

  async function handleCheckOut() {
    if (!booking) return;
    setProcessing(true);
    try {
      await bookingsApi.updateStatus(booking.id, 'checked_out');
      toast.success(`✅ ${booking.guest_name} checked out from Room ${booking.room_number}`);
      setBooking({ ...booking, status: 'checked_out' });
    } catch (err: any) { toast.error(err.response?.data?.message || 'Check-out failed'); }
    finally { setProcessing(false); }
  }

  const STATUS_COLORS: Record<string, string> = {
    pending: 'text-yellow-400', confirmed: 'text-blue-400',
    checked_in: 'text-green-400', checked_out: 'text-gray-400', cancelled: 'text-red-400',
  };

  return (
    <DashboardLayout>
      <div className="p-6 max-w-3xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Check-in / Check-out</h1>
          <p className="text-gray-400 text-sm mt-1">Search booking by reference number or guest email</p>
        </div>

        {/* Search */}
        <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-2xl p-6">
          <label className="text-gray-400 text-sm block mb-2">Booking Reference or Guest Email</label>
          <div className="flex gap-3">
            <input
              type="text" value={search} onChange={e => setSearch(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && searchBooking()}
              placeholder="e.g. HTL-2025-0001 or guest@email.com"
              className="flex-1 bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-[#C9A96E] placeholder-gray-500"
            />
            <button onClick={searchBooking} disabled={searching}
              className="bg-[#C9A96E] text-[#1a1a1a] px-6 py-3 rounded-xl font-semibold text-sm hover:bg-[#E8D5A3] disabled:opacity-50 transition-all">
              {searching ? '…' : '🔍 Search'}
            </button>
          </div>
          <p className="text-xs text-gray-600 mt-2">Demo: HTL-2025-0001</p>
        </div>

        {/* Booking Card */}
        {booking && (
          <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.2)] rounded-2xl p-6 space-y-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-[#C9A96E] font-mono text-sm font-bold">{booking.booking_ref}</div>
                <div className="text-white text-xl font-bold mt-1">{booking.guest_name}</div>
                <div className="text-gray-400 text-sm">{booking.guest_email}</div>
              </div>
              <span className={`text-sm font-semibold capitalize ${STATUS_COLORS[booking.status] || 'text-gray-400'}`}>
                ● {booking.status?.replace('_', ' ')}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4 text-sm">
              {[
                { label: 'Room', value: `${booking.room_number} (${booking.room_type})` },
                { label: 'Guests', value: booking.guests },
                { label: 'Check-in', value: booking.check_in },
                { label: 'Check-out', value: booking.check_out },
                { label: 'Nights', value: booking.nights },
                { label: 'Amount', value: `₦${Number(booking.amount || 0).toLocaleString()}` },
                { label: 'Payment', value: booking.payment_status },
                { label: 'Phone', value: booking.guest_phone || '—' },
              ].map(f => (
                <div key={f.label} className="bg-[#2c2c2c] rounded-xl p-3">
                  <div className="text-gray-500 text-xs mb-0.5">{f.label}</div>
                  <div className="text-white font-medium capitalize">{f.value}</div>
                </div>
              ))}
            </div>

            {booking.special_requests && (
              <div className="bg-yellow-900/20 border border-yellow-500/20 rounded-xl p-3">
                <div className="text-yellow-400 text-xs font-medium mb-1">Special Requests</div>
                <div className="text-gray-300 text-sm">{booking.special_requests}</div>
              </div>
            )}

            {/* Actions */}
            <div className="flex gap-3 pt-2">
              {booking.status === 'confirmed' && (
                <button onClick={handleCheckIn} disabled={processing}
                  className="flex-1 bg-green-500 text-white font-bold py-3.5 rounded-xl hover:bg-green-400 disabled:opacity-50 transition-all">
                  {processing ? 'Processing…' : '✅ Check In'}
                </button>
              )}
              {booking.status === 'checked_in' && (
                <button onClick={handleCheckOut} disabled={processing}
                  className="flex-1 bg-blue-500 text-white font-bold py-3.5 rounded-xl hover:bg-blue-400 disabled:opacity-50 transition-all">
                  {processing ? 'Processing…' : '🚪 Check Out'}
                </button>
              )}
              {booking.status === 'pending' && (
                <div className="flex-1 text-center py-3.5 text-yellow-400 text-sm border border-yellow-500/30 rounded-xl bg-yellow-900/10">
                  ⚠️ Booking is pending confirmation
                </div>
              )}
              {(booking.status === 'checked_out' || booking.status === 'cancelled') && (
                <div className="flex-1 text-center py-3.5 text-gray-400 text-sm border border-gray-700 rounded-xl">
                  Booking {booking.status.replace('_', ' ')}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Guide */}
        <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-2xl p-5">
          <h3 className="text-white font-semibold text-sm mb-3">Check-in Process</h3>
          <ol className="space-y-2 text-gray-400 text-sm">
            {[
              'Search booking by reference number or guest email',
              'Verify guest identity (ID card, passport)',
              'Confirm payment status — collect outstanding balance if needed',
              'Click "Check In" to update booking status',
              'Issue key card from Key Cards module',
              'Brief guest on hotel facilities and services',
            ].map((step, i) => (
              <li key={i} className="flex items-start gap-2">
                <span className="w-5 h-5 rounded-full bg-[rgba(201,169,110,0.15)] text-[#C9A96E] text-xs flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </DashboardLayout>
  );
}
