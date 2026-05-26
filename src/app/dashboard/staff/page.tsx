'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuth } from '@/hooks/useAuth';
import { bookingsApi, housekeepingApi, notificationsApi } from '@/lib/api';

export default function StaffDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState({ bookings: 0, tasks: 0, notifications: 0, checkins: 0 });
  const [tasks, setTasks] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      housekeepingApi.getAll({ limit: 5 }),
      notificationsApi.getCount(),
      bookingsApi.getAll({ limit: 5 }),
    ]).then(([t, n, b]) => {
      const taskData = t.data.tasks || t.data.data || [];
      setTasks(taskData.slice(0, 5));
      setStats({
        bookings: b.data.data?.length || b.data.bookings?.length || 0,
        tasks: taskData.filter((x: any) => x.status === 'pending').length,
        notifications: n.data.unread || n.data.count || 0,
        checkins: (b.data.data || b.data.bookings || []).filter((bk: any) => bk.status === 'confirmed').length,
      });
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const KPI = [
    { label: 'Active Bookings', value: stats.bookings, icon: '📋', color: '#3B82F6' },
    { label: 'Pending Tasks', value: stats.tasks, icon: '🧹', color: '#F59E0B' },
    { label: 'Notifications', value: stats.notifications, icon: '🔔', color: '#EC4899' },
    { label: 'Pending Check-ins', value: stats.checkins, icon: '✅', color: '#10B981' },
  ];

  const QUICK = [
    { href: '/dashboard/staff/checkin', icon: '✅', label: 'Check In/Out' },
    { href: '/dashboard/staff/bookings', icon: '📋', label: 'Bookings' },
    { href: '/dashboard/staff/housekeeping', icon: '🧹', label: 'Housekeeping' },
    { href: '/dashboard/staff/keycards', icon: '🔑', label: 'Key Cards' },
    { href: '/dashboard/staff/pos', icon: '🍽️', label: 'POS' },
    { href: '/dashboard/staff/rooms', icon: '🏨', label: 'Rooms' },
    { href: '/dashboard/staff/notifications', icon: '🔔', label: 'Alerts' },
  ];

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]} 👋</h1>
          <p className="text-gray-400 text-sm mt-1">Front Desk · {new Date().toLocaleDateString('en-NG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>

        {/* KPIs */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {KPI.map(k => (
            <div key={k.label} className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-xl p-5 hover:border-[rgba(201,169,110,0.3)] transition-all">
              <div className="text-2xl mb-2">{k.icon}</div>
              <div className="text-2xl font-bold text-white">{loading ? '—' : k.value}</div>
              <div className="text-xs text-gray-400 mt-1">{k.label}</div>
            </div>
          ))}
        </div>

        {/* Quick Access */}
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">Quick Access</h2>
          <div className="grid grid-cols-4 md:grid-cols-7 gap-3">
            {QUICK.map(q => (
              <a key={q.href} href={q.href} className="bg-[#1a1a1a] border border-[rgba(255,255,255,0.05)] rounded-xl p-3 flex flex-col items-center gap-2 hover:border-[rgba(201,169,110,0.3)] transition-all group text-center">
                <span className="text-2xl group-hover:scale-110 transition-transform">{q.icon}</span>
                <span className="text-xs text-gray-400 group-hover:text-white">{q.label}</span>
              </a>
            ))}
          </div>
        </div>

        {/* Today's Housekeeping Tasks */}
        <div>
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-4">My Tasks Today</h2>
          <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-xl overflow-hidden">
            {loading ? (
              Array(4).fill(0).map((_, i) => (
                <div key={i} className="flex items-center gap-4 px-5 py-4 border-b border-[rgba(255,255,255,0.04)]">
                  <div className="w-8 h-8 bg-[#2c2c2c] rounded-lg animate-pulse" />
                  <div className="flex-1 space-y-1.5">
                    <div className="h-3 bg-[#2c2c2c] rounded animate-pulse w-32" />
                    <div className="h-2.5 bg-[#2c2c2c] rounded animate-pulse w-20" />
                  </div>
                </div>
              ))
            ) : tasks.length > 0 ? tasks.map((t: any) => (
              <div key={t.id} className="flex items-center gap-4 px-5 py-4 border-b border-[rgba(255,255,255,0.04)] last:border-0 hover:bg-[rgba(255,255,255,0.02)]">
                <div className="w-8 h-8 bg-[rgba(201,169,110,0.1)] rounded-lg flex items-center justify-center text-sm flex-shrink-0">
                  {t.task_type === 'cleaning' ? '🧹' : t.task_type === 'inspection' ? '🔍' : t.task_type === 'maintenance' ? '🔧' : '🛏️'}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-white text-sm">Room {t.room_number} — <span className="capitalize">{t.task_type}</span></div>
                  <div className="text-gray-500 text-xs capitalize">{t.priority} priority · {t.status.replace('_', ' ')}</div>
                </div>
                <span className={`text-xs px-2.5 py-1 rounded-full border capitalize flex-shrink-0 ${
                  t.status === 'completed' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                  t.status === 'in_progress' ? 'bg-blue-500/20 text-blue-400 border-blue-500/30' :
                  'bg-yellow-500/20 text-yellow-400 border-yellow-500/30'
                }`}>{t.status.replace('_', ' ')}</span>
              </div>
            )) : (
              <div className="py-12 text-center text-gray-500">
                <div className="text-3xl mb-2">✅</div>
                <p className="text-sm">All tasks completed!</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
