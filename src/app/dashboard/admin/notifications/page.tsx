'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Bell, Plus, Send, Trash2, Users, BedDouble, AlertCircle, Info, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

type NotifType = 'info' | 'warning' | 'success' | 'alert';
type Audience = 'all' | 'guests' | 'staff' | 'vendors';

interface Notification {
  id: string;
  title: string;
  message: string;
  type: NotifType;
  audience: Audience;
  sentAt: string;
  readCount: number;
  totalRecipients: number;
}

const DEMO_NOTIFS: Notification[] = [
  { id: '1', title: 'System Maintenance Tonight', message: 'The system will undergo scheduled maintenance from 2:00 AM to 4:00 AM. Please save your work.', type: 'warning', audience: 'all', sentAt: '2025-01-04T10:00:00', readCount: 142, totalRecipients: 200 },
  { id: '2', title: 'New Room Packages Available', message: 'Check out our new suite packages with complimentary breakfast for bookings this January.', type: 'info', audience: 'guests', sentAt: '2025-01-03T09:00:00', readCount: 87, totalRecipients: 150 },
  { id: '3', title: 'Shift Schedule Updated', message: 'Please review the updated shift schedules for January. Changes take effect from Monday.', type: 'info', audience: 'staff', sentAt: '2025-01-02T08:00:00', readCount: 28, totalRecipients: 35 },
  { id: '4', title: 'Payment Gateway Restored', message: 'The payment processing issue has been resolved. All transactions are now processing normally.', type: 'success', audience: 'all', sentAt: '2024-12-30T15:00:00', readCount: 195, totalRecipients: 200 },
  { id: '5', title: 'Vendor Payout Processed', message: 'December payouts have been processed and should reflect in your accounts within 2-3 business days.', type: 'success', audience: 'vendors', sentAt: '2024-12-28T12:00:00', readCount: 18, totalRecipients: 22 },
];

const typeIcon: Record<NotifType, React.ReactNode> = {
  info: <Info size={16} className="text-blue-400" />,
  warning: <AlertCircle size={16} className="text-yellow-400" />,
  success: <CheckCircle size={16} className="text-green-400" />,
  alert: <Bell size={16} className="text-red-400" />,
};

const typeBadge: Record<NotifType, 'info' | 'warning' | 'success' | 'danger'> = {
  info: 'info', warning: 'warning', success: 'success', alert: 'danger',
};

const audienceIcon: Record<Audience, React.ReactNode> = {
  all: <Users size={13} />,
  guests: <BedDouble size={13} />,
  staff: <Users size={13} />,
  vendors: <Users size={13} />,
};

export default function AdminNotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>(DEMO_NOTIFS);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ title: '', message: '', type: 'info' as NotifType, audience: 'all' as Audience });
  const [sending, setSending] = useState(false);

  const handleSend = async () => {
    if (!form.title || !form.message) { toast.error('Fill all fields'); return; }
    setSending(true);
    await new Promise((r) => setTimeout(r, 1200));
    const recipients = { all: 200, guests: 150, staff: 35, vendors: 22 }[form.audience];
    setNotifications((n) => [{
      id: Date.now().toString(),
      ...form,
      sentAt: new Date().toISOString(),
      readCount: 0,
      totalRecipients: recipients,
    }, ...n]);
    setSending(false);
    setShowCreate(false);
    setForm({ title: '', message: '', type: 'info', audience: 'all' });
    toast.success('Notification sent!');
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Notifications</h1>
            <p className="text-gray-400 text-sm mt-0.5">Broadcast messages to users</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus size={16} /> Create Notification
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Sent', value: notifications.length },
            { label: 'Total Reach', value: notifications.reduce((s, n) => s + n.totalRecipients, 0) },
            { label: 'Total Reads', value: notifications.reduce((s, n) => s + n.readCount, 0) },
            { label: 'Avg Read Rate', value: `${Math.round(notifications.reduce((s, n) => s + (n.readCount / n.totalRecipients) * 100, 0) / notifications.length)}%` },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <p className="text-gray-400 text-xs mb-1">{s.label}</p>
              <p className="text-white text-xl font-bold">{s.value}</p>
            </div>
          ))}
        </div>

        {/* List */}
        <div className="space-y-3">
          {notifications.map((n) => (
            <div key={n.id} className="bg-gray-900 border border-gray-700 rounded-xl p-4 hover:border-gray-600 transition-colors">
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3 flex-1 min-w-0">
                  <div className="mt-0.5">{typeIcon[n.type]}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="text-white font-medium text-sm">{n.title}</h3>
                      <Badge variant={typeBadge[n.type]}>{n.type}</Badge>
                      <span className="flex items-center gap-1 text-xs text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">
                        {audienceIcon[n.audience]} {n.audience}
                      </span>
                    </div>
                    <p className="text-gray-400 text-sm line-clamp-2">{n.message}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <span>{new Date(n.sentAt).toLocaleString()}</span>
                      <span>{n.readCount}/{n.totalRecipients} read ({Math.round((n.readCount / n.totalRecipients) * 100)}%)</span>
                    </div>
                    {/* Read rate bar */}
                    <div className="mt-2 h-1 bg-gray-700 rounded-full w-40 overflow-hidden">
                      <div className="h-full bg-amber-600 rounded-full" style={{ width: `${(n.readCount / n.totalRecipients) * 100}%` }} />
                    </div>
                  </div>
                </div>
                <button onClick={() => setNotifications((notifs) => notifs.filter((x) => x.id !== n.id))} className="p-1.5 text-gray-500 hover:text-red-400 hover:bg-red-900/30 rounded-lg transition-colors shrink-0">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Create Modal */}
        <Modal
          open={showCreate}
          onClose={() => setShowCreate(false)}
          title="Create Notification"
          footer={
            <>
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 border border-gray-600 text-gray-300 rounded-lg text-sm hover:border-gray-500 transition-colors">Cancel</button>
              <button onClick={handleSend} disabled={sending} className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors flex items-center gap-2 disabled:opacity-60">
                {sending ? <><div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" /> Sending…</> : <><Send size={14} /> Send</>}
              </button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Title *</label>
              <input value={form.title} onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))} placeholder="Notification title" className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Message *</label>
              <textarea rows={4} value={form.message} onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))} placeholder="Notification message…" className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Type</label>
                <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as NotifType }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option value="info">Info</option>
                  <option value="warning">Warning</option>
                  <option value="success">Success</option>
                  <option value="alert">Alert</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Audience</label>
                <select value={form.audience} onChange={(e) => setForm((f) => ({ ...f, audience: e.target.value as Audience }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option value="all">All Users</option>
                  <option value="guests">Guests Only</option>
                  <option value="staff">Staff Only</option>
                  <option value="vendors">Vendors Only</option>
                </select>
              </div>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
