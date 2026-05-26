'use client';
import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StatCard from '@/components/ui/StatCard';
import { TrendingUp, Users, BedDouble, DollarSign, ShoppingBag, Star, ArrowUp, ArrowDown } from 'lucide-react';

const generateMonthData = () => {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return months.map((m) => ({
    month: m,
    revenue: Math.floor(Math.random() * 5000000) + 1000000,
    bookings: Math.floor(Math.random() * 200) + 50,
    guests: Math.floor(Math.random() * 400) + 100,
    occupancy: Math.floor(Math.random() * 40) + 55,
  }));
};

const ROOM_TYPES = [
  { type: 'Standard', count: 40, occupied: 32, revenue: 1280000 },
  { type: 'Deluxe', count: 25, occupied: 22, revenue: 1760000 },
  { type: 'Suite', count: 10, occupied: 8, revenue: 1600000 },
  { type: 'Presidential', count: 5, occupied: 3, revenue: 1500000 },
];

const TOP_SOURCES = [
  { source: 'Direct Booking', bookings: 145, pct: 42 },
  { source: 'Walk-in', bookings: 87, pct: 25 },
  { source: 'Online Agents', bookings: 62, pct: 18 },
  { source: 'Corporate', bookings: 35, pct: 10 },
  { source: 'Referral', bookings: 17, pct: 5 },
];

export default function AnalyticsPage() {
  const [period, setPeriod] = useState<'7d' | '30d' | '90d' | '1y'>('30d');
  const [monthData] = useState(generateMonthData);

  const stats = [
    { title: 'Total Revenue', value: 6140000, prefix: '₦', change: 12.4, color: 'amber' as const, icon: <DollarSign size={20} /> },
    { title: 'Total Bookings', count: 346, change: 8.1, color: 'blue' as const, icon: <BedDouble size={20} /> },
    { title: 'Unique Guests', count: 289, change: 5.3, color: 'green' as const, icon: <Users size={20} /> },
    { title: 'Avg Occupancy', value: '78%', change: -2.1, color: 'purple' as const, icon: <TrendingUp size={20} /> },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Analytics</h1>
            <p className="text-gray-400 text-sm mt-0.5">Hotel performance insights</p>
          </div>
          <div className="flex gap-1 bg-gray-800 p-1 rounded-lg">
            {(['7d', '30d', '90d', '1y'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${period === p ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white'}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard title="Total Revenue" value={6140000} prefix="₦" change={12.4} changeLabel="vs last period" color="amber" icon={<DollarSign size={20} />} />
          <StatCard title="Total Bookings" value={346} change={8.1} changeLabel="vs last period" color="blue" icon={<BedDouble size={20} />} />
          <StatCard title="Unique Guests" value={289} change={5.3} changeLabel="vs last period" color="green" icon={<Users size={20} />} />
          <StatCard title="Avg Occupancy" value="78%" change={-2.1} changeLabel="vs last period" color="purple" icon={<TrendingUp size={20} />} />
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Revenue Bar Chart */}
          <div className="lg:col-span-2 bg-gray-900 border border-gray-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-5">Monthly Revenue</h3>
            <div className="flex items-end gap-1.5 h-48">
              {monthData.map((d) => {
                const maxRev = Math.max(...monthData.map((x) => x.revenue));
                const heightPct = (d.revenue / maxRev) * 100;
                return (
                  <div key={d.month} className="flex-1 flex flex-col items-center gap-1 group">
                    <div className="relative w-full">
                      <div
                        className="w-full bg-amber-600 hover:bg-amber-500 rounded-t-sm transition-colors cursor-pointer"
                        style={{ height: `${(heightPct / 100) * 160}px` }}
                        title={`₦${d.revenue.toLocaleString()}`}
                      />
                    </div>
                    <span className="text-xs text-gray-500">{d.month}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Booking Sources */}
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-5">Booking Sources</h3>
            <div className="space-y-3">
              {TOP_SOURCES.map((s) => (
                <div key={s.source}>
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-300">{s.source}</span>
                    <span className="text-gray-400">{s.bookings}</span>
                  </div>
                  <div className="h-1.5 bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-amber-600 rounded-full" style={{ width: `${s.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Room Type Performance */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-5">Room Type Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-gray-400 text-xs uppercase tracking-wider border-b border-gray-700">
                  <th className="text-left pb-3">Room Type</th>
                  <th className="text-right pb-3">Total Rooms</th>
                  <th className="text-right pb-3">Occupied</th>
                  <th className="text-right pb-3">Occupancy %</th>
                  <th className="text-right pb-3">Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-700/50">
                {ROOM_TYPES.map((r) => (
                  <tr key={r.type} className="hover:bg-gray-800/30">
                    <td className="py-3 text-white font-medium">{r.type}</td>
                    <td className="py-3 text-right text-gray-300">{r.count}</td>
                    <td className="py-3 text-right text-gray-300">{r.occupied}</td>
                    <td className="py-3 text-right">
                      <span className={`font-medium ${(r.occupied / r.count) * 100 >= 70 ? 'text-green-400' : 'text-yellow-400'}`}>
                        {Math.round((r.occupied / r.count) * 100)}%
                      </span>
                    </td>
                    <td className="py-3 text-right text-amber-400 font-semibold">₦{r.revenue.toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-gray-600 font-semibold">
                  <td className="pt-3 text-white">Total</td>
                  <td className="pt-3 text-right text-white">{ROOM_TYPES.reduce((s, r) => s + r.count, 0)}</td>
                  <td className="pt-3 text-right text-white">{ROOM_TYPES.reduce((s, r) => s + r.occupied, 0)}</td>
                  <td className="pt-3 text-right text-amber-400">
                    {Math.round((ROOM_TYPES.reduce((s, r) => s + r.occupied, 0) / ROOM_TYPES.reduce((s, r) => s + r.count, 0)) * 100)}%
                  </td>
                  <td className="pt-3 text-right text-amber-400">₦{ROOM_TYPES.reduce((s, r) => s + r.revenue, 0).toLocaleString()}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Additional Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          {[
            { label: 'Avg Length of Stay', value: '2.8 nights', trend: '+0.3', up: true },
            { label: 'RevPAR', value: '₦38,500', trend: '+5.2%', up: true },
            { label: 'Guest Satisfaction', value: '4.6 / 5.0', trend: '-0.1', up: false },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-xl p-5">
              <p className="text-gray-400 text-sm">{s.label}</p>
              <p className="text-white text-2xl font-bold mt-1">{s.value}</p>
              <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${s.up ? 'text-green-400' : 'text-red-400'}`}>
                {s.up ? <ArrowUp size={12} /> : <ArrowDown size={12} />}
                {s.trend} vs last period
              </div>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
