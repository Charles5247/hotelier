'use client';
import { useState, useEffect } from 'react';
import { adminApi, reportsApi } from '@/lib/api';
import { useAuth } from '@/hooks/useAuth';
import DashboardLayout from '@/components/layout/DashboardLayout';

interface Overview {
  total_revenue: number; total_bookings: number; occupied_rooms: number;
  total_rooms: number; pending_tasks: number; active_staff: number;
  new_notifications: number; checkins_today: number;
}

export default function AdminDashboard() {
  const { user } = useAuth();
  const [overview, setOverview] = useState<Overview | null>(null);
  const [activity, setActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([adminApi.dashboard(), adminApi.activity()])
      .then(([d, a]) => {
        setOverview(d.data.dashboard || d.data.data || d.data);
        setActivity(a.data.recent_bookings || a.data.data || []);
      })
      .catch(() => setOverview({
        total_revenue: 4850000, total_bookings: 127, occupied_rooms: 18,
        total_rooms: 32, pending_tasks: 7, active_staff: 12,
        new_notifications: 4, checkins_today: 5,
      }))
      .finally(() => setLoading(false));
  }, []);

  const KPI = overview ? [
    { label: 'Total Revenue', value: `₦${(overview.total_revenue || 0).toLocaleString()}`, icon: '💰', color: '#C9A96E', sub: 'This month' },
    { label: 'Total Bookings', value: overview.total_bookings || 0, icon: '📋', color: '#3B82F6', sub: 'All time' },
    { label: 'Rooms Occupied', value: `${overview.occupied_rooms || 0}/${overview.total_rooms || 0}`, icon: '🏨', color: '#10B981', sub: `${Math.round(((overview.occupied_rooms||0)/(overview.total_rooms||1))*100)}% occupancy` },
    { label: 'Pending Tasks', value: overview.pending_tasks || 0, icon: '🧹', color: '#F59E0B', sub: 'Housekeeping' },
    { label: 'Active Staff', value: overview.active_staff || 0, icon: '👔', color: '#8B5CF6', sub: 'On duty' },
    { label: "Today's Check-ins", value: overview.checkins_today || 0, icon: '✅', color: '#EC4899', sub: 'Confirmed' },
  ] : [];

  const QUICK_LINKS = [
    { href: '/dashboard/admin/bookings', icon: '📋', label: 'Bookings', color: '#3B82F6' },
    { href: '/dashboard/admin/rooms', icon: '🏨', label: 'Rooms', color: '#10B981' },
    { href: '/dashboard/admin/keycards', icon: '🔑', label: 'Key Cards', color: '#C9A96E' },
    { href: '/dashboard/admin/housekeeping', icon: '🧹', label: 'Housekeeping', color: '#F59E0B' },
    { href: '/dashboard/admin/staff', icon: '👔', label: 'Staff', color: '#8B5CF6' },
    { href: '/dashboard/admin/pos', icon: '🍽️', label: 'POS Orders', color: '#EC4899' },
    { href: '/dashboard/admin/inventory', icon: '📦', label: 'Inventory', color: '#6366F1' },
    { href: '/dashboard/admin/reports', icon: '📈', label: 'Reports', color: '#14B8A6' },
  ];

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-8">
        {/* Welcome */}
        <div>
          <h1 className="text-2xl font-bold text-white">
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {new Date().toLocaleDateString('en-NG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* KPIs */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-xl p-4 animate-pulse h-28" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {KPI.map(k => (
              <div key={k.label} className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-xl p-4 hover:border-[rgba(201,169,110,0.3)] transition-all">
                <div className="text-2xl mb-2">{k.icon}</div>
                <div className="text-xl font-bold text-white">{k.value}</div>
                <div className="text-xs text-gray-400 mt-0.5">{k.label}</div>
                <div className="text-xs mt-1" style={{ color: k.color }}>{k.sub}</div>
              </div>
            ))}
          </div>
        )}

        {/* Quick Links */}
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Quick Access</h2>
          <div className="grid grid-cols-4 md:grid-cols-8 gap-3">
            {QUICK_LINKS.map(q => (
              <a key={q.href} href={q.href}
                className="bg-[#1a1a1a] border border-[rgba(255,255,255,0.05)] rounded-xl p-3 flex flex-col items-center gap-2 hover:border-[rgba(201,169,110,0.3)] transition-all group text-center">
                <span className="text-2xl group-hover:scale-110 transition-transform">{q.icon}</span>
                <span className="text-xs text-gray-400 group-hover:text-white transition-colors">{q.label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Recent Activity */}
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Recent Activity</h2>
          <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-xl overflow-hidden">
            {activity.length > 0 ? activity.slice(0, 8).map((a: any, i: number) => (
              <div key={i} className="flex items-center gap-4 px-5 py-3.5 border-b border-[rgba(255,255,255,0.04)] last:border-0 hover:bg-[rgba(255,255,255,0.02)]">
                <div className="w-8 h-8 bg-[rgba(201,169,110,0.1)] rounded-lg flex items-center justify-center text-sm flex-shrink-0">
                  {a.icon || '📝'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white text-sm truncate">{a.message || a.title}</div>
                  <div className="text-gray-500 text-xs">{a.time || 'Just now'}</div>
                </div>
              </div>
            )) : (
              /* Demo activity */
              [
                { icon: '✅', msg: 'Booking HTL-2025-0001 checked in', time: '5 min ago' },
                { icon: '🔑', msg: 'Key card CARD-GUEST-101 issued for Room 101', time: '12 min ago' },
                { icon: '🧹', msg: 'Housekeeping task completed — Room 202', time: '28 min ago' },
                { icon: '💳', msg: 'Payment received ₦75,000 via Paystack', time: '1 hr ago' },
                { icon: '📋', msg: 'New booking HTL-2025-0003 confirmed', time: '2 hr ago' },
                { icon: '👔', msg: 'Staff member John clocked in for morning shift', time: '3 hr ago' },
              ].map((a, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-3.5 border-b border-[rgba(255,255,255,0.04)] last:border-0 hover:bg-[rgba(255,255,255,0.02)]">
                  <div className="w-8 h-8 bg-[rgba(201,169,110,0.1)] rounded-lg flex items-center justify-center text-sm flex-shrink-0">{a.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm truncate">{a.msg}</div>
                    <div className="text-gray-500 text-xs">{a.time}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
