'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DataTable, { Column } from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Tag, Plus, Copy, Trash2, ToggleLeft, ToggleRight } from 'lucide-react';
import { toast } from 'sonner';

interface Coupon {
  id: string;
  code: string;
  type: 'percentage' | 'fixed';
  value: number;
  minOrder: number;
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  active: boolean;
  description: string;
}

const DEMO_COUPONS: Coupon[] = [
  { id: '1', code: 'WELCOME20', type: 'percentage', value: 20, minOrder: 50000, maxUses: 100, usedCount: 43, expiresAt: '2025-03-31', active: true, description: 'Welcome discount for new guests' },
  { id: '2', code: 'SAVE5000', type: 'fixed', value: 5000, minOrder: 30000, maxUses: 50, usedCount: 50, expiresAt: '2025-01-31', active: false, description: 'Flat ₦5000 off on bookings above ₦30,000' },
  { id: '3', code: 'LOYALTY10', type: 'percentage', value: 10, minOrder: 0, maxUses: 200, usedCount: 87, expiresAt: '2025-06-30', active: true, description: 'Loyalty reward for returning guests' },
  { id: '4', code: 'WEEKEND15', type: 'percentage', value: 15, minOrder: 40000, maxUses: 75, usedCount: 12, expiresAt: '2025-02-28', active: true, description: 'Weekend stay discount' },
  { id: '5', code: 'NEWROOM25', type: 'percentage', value: 25, minOrder: 60000, maxUses: 30, usedCount: 6, expiresAt: '2025-01-15', active: true, description: 'Grand opening suite discount' },
];

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>(DEMO_COUPONS);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState({ code: '', type: 'percentage' as 'percentage' | 'fixed', value: '', minOrder: '', maxUses: '', expiresAt: '', description: '' });

  const toggleActive = (id: string) => {
    setCoupons((c) => c.map((x) => x.id === id ? { ...x, active: !x.active } : x));
    toast.success('Coupon status updated');
  };

  const copyCode = (code: string) => {
    navigator.clipboard.writeText(code).catch(() => {});
    toast.success(`Copied: ${code}`);
  };

  const handleCreate = () => {
    if (!form.code || !form.value || !form.expiresAt) { toast.error('Fill required fields'); return; }
    setCoupons((c) => [{
      id: Date.now().toString(),
      code: form.code.toUpperCase(),
      type: form.type,
      value: Number(form.value),
      minOrder: Number(form.minOrder) || 0,
      maxUses: Number(form.maxUses) || 999,
      usedCount: 0,
      expiresAt: form.expiresAt,
      active: true,
      description: form.description,
    }, ...c]);
    setShowCreate(false);
    setForm({ code: '', type: 'percentage', value: '', minOrder: '', maxUses: '', expiresAt: '', description: '' });
    toast.success('Coupon created!');
  };

  const columns: Column<Coupon>[] = [
    {
      key: 'code', label: 'Code', render: (v) => (
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-amber-400 text-sm">{String(v)}</span>
          <button onClick={() => copyCode(String(v))} className="p-1 text-gray-500 hover:text-amber-400 transition-colors"><Copy size={12} /></button>
        </div>
      )
    },
    { key: 'type', label: 'Type', render: (v) => <Badge variant="info">{String(v)}</Badge> },
    {
      key: 'value', label: 'Discount', render: (v, row) => (
        <span className="text-white font-semibold text-sm">
          {row.type === 'percentage' ? `${v}%` : `₦${Number(v).toLocaleString()}`}
        </span>
      )
    },
    { key: 'minOrder', label: 'Min Order', render: (v) => <span className="text-gray-400 text-sm">₦{Number(v).toLocaleString()}</span> },
    {
      key: 'usedCount', label: 'Usage', render: (v, row) => (
        <div>
          <span className="text-gray-300 text-sm">{String(v)}/{row.maxUses}</span>
          <div className="w-16 h-1 bg-gray-700 rounded-full mt-1 overflow-hidden">
            <div className="h-full bg-amber-600 rounded-full" style={{ width: `${Math.min(100, (Number(v) / row.maxUses) * 100)}%` }} />
          </div>
        </div>
      )
    },
    { key: 'expiresAt', label: 'Expires', render: (v) => <span className="text-gray-400 text-sm">{new Date(String(v)).toLocaleDateString()}</span> },
    {
      key: 'active', label: 'Status', render: (v, row) => (
        <button onClick={() => toggleActive(row.id)} className="flex items-center gap-1.5 text-sm">
          {v ? <><ToggleRight size={18} className="text-green-400" /><span className="text-green-400">Active</span></> : <><ToggleLeft size={18} className="text-gray-500" /><span className="text-gray-500">Inactive</span></>}
        </button>
      )
    },
    {
      key: 'id', label: 'Actions', render: (_, row) => (
        <button onClick={() => { setCoupons((c) => c.filter((x) => x.id !== row.id)); toast.success('Coupon deleted'); }} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-900/30 rounded-lg transition-colors">
          <Trash2 size={14} />
        </button>
      )
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Coupons & Discounts</h1>
            <p className="text-gray-400 text-sm mt-0.5">{coupons.filter((c) => c.active).length} active coupons</p>
          </div>
          <button onClick={() => setShowCreate(true)} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus size={16} /> Create Coupon
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Coupons', value: coupons.length, color: 'text-white' },
            { label: 'Active', value: coupons.filter((c) => c.active).length, color: 'text-green-400' },
            { label: 'Total Uses', value: coupons.reduce((s, c) => s + c.usedCount, 0), color: 'text-amber-400' },
            { label: 'Expired', value: coupons.filter((c) => new Date(c.expiresAt) < new Date()).length, color: 'text-red-400' },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <p className="text-gray-400 text-xs mb-1">{s.label}</p>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <DataTable data={coupons} columns={columns} searchPlaceholder="Search coupons…" />
        </div>

        <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Create Coupon"
          footer={
            <>
              <button onClick={() => setShowCreate(false)} className="px-4 py-2 border border-gray-600 text-gray-300 rounded-lg text-sm hover:border-gray-500 transition-colors">Cancel</button>
              <button onClick={handleCreate} className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors">Create</button>
            </>
          }
        >
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Coupon Code *</label>
              <input value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase() }))} placeholder="e.g. SAVE20" className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white font-mono text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 uppercase" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Type</label>
                <select value={form.type} onChange={(e) => setForm((f) => ({ ...f, type: e.target.value as any }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₦)</option>
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Value *</label>
                <input type="number" value={form.value} onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))} placeholder={form.type === 'percentage' ? '20' : '5000'} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Min Order (₦)</label>
                <input type="number" value={form.minOrder} onChange={(e) => setForm((f) => ({ ...f, minOrder: e.target.value }))} placeholder="0" className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Max Uses</label>
                <input type="number" value={form.maxUses} onChange={(e) => setForm((f) => ({ ...f, maxUses: e.target.value }))} placeholder="100" className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Expires At *</label>
              <input type="date" value={form.expiresAt} onChange={(e) => setForm((f) => ({ ...f, expiresAt: e.target.value }))} min={new Date().toISOString().split('T')[0]} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Description</label>
              <input value={form.description} onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))} placeholder="Brief description" className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500" />
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
