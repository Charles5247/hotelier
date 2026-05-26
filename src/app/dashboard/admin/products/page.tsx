'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DataTable, { Column } from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { CheckCircle, XCircle, Eye, Plus } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Hotel Services Catalog — replaces the marketplace "Products" concept.
 * Manages the list of services guests can order via the POS terminal.
 */
interface HotelService {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  status: 'active' | 'unavailable' | 'pending';
  ordersCount: number;
  revenue: number;
  updatedAt: string;
}

const SERVICE_CATEGORIES = ['Restaurant', 'Bar & Lounge', 'Room Service', 'Spa', 'Pool & Events', 'Housekeeping Add-ons'];

const DEMO_SERVICES: HotelService[] = [
  { id: '1', name: 'Jollof Rice & Chicken', category: 'Restaurant', price: 5500, unit: 'Per plate', status: 'active', ordersCount: 234, revenue: 1287000, updatedAt: '2025-01-10' },
  { id: '2', name: 'Swedish Massage (60 min)', category: 'Spa', price: 18000, unit: 'Per session', status: 'active', ordersCount: 89, revenue: 1602000, updatedAt: '2025-01-15' },
  { id: '3', name: 'Pool Day Pass', category: 'Pool & Events', price: 5000, unit: 'Per person', status: 'active', ordersCount: 312, revenue: 1560000, updatedAt: '2025-01-20' },
  { id: '4', name: 'Cocktail of the Day', category: 'Bar & Lounge', price: 7500, unit: 'Per glass', status: 'active', ordersCount: 456, revenue: 3420000, updatedAt: '2025-02-01' },
  { id: '5', name: 'Room Ironing Service', category: 'Room Service', price: 1500, unit: 'Up to 3 garments', status: 'unavailable', ordersCount: 67, revenue: 100500, updatedAt: '2025-01-05' },
  { id: '6', name: 'Couples Spa Package', category: 'Spa', price: 45000, unit: 'Per couple', status: 'active', ordersCount: 28, revenue: 1260000, updatedAt: '2025-02-10' },
  { id: '7', name: 'Private Cabana (half day)', category: 'Pool & Events', price: 25000, unit: 'Per booking', status: 'active', ordersCount: 14, revenue: 350000, updatedAt: '2025-02-05' },
  { id: '8', name: 'Seasonal Special Dish', category: 'Restaurant', price: 8500, unit: 'Per plate', status: 'pending', ordersCount: 0, revenue: 0, updatedAt: '2025-05-01' },
];

const statusVariant = { active: 'success', unavailable: 'default', pending: 'warning' } as const;

export default function AdminHotelServicesPage() {
  const [services, setServices] = useState<HotelService[]>(DEMO_SERVICES);
  const [viewing, setViewing] = useState<HotelService | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [filter, setFilter] = useState<'all' | HotelService['status']>('all');
  const [form, setForm] = useState({
    name: '', category: SERVICE_CATEGORIES[0], price: '', unit: 'Per serving',
  });

  const filtered = filter === 'all' ? services : services.filter(s => s.status === filter);

  const updateStatus = (id: string, status: HotelService['status']) => {
    setServices(s => s.map(x => x.id === id ? { ...x, status } : x));
    toast.success(`Service status updated to ${status}`);
    setViewing(null);
  };

  const handleAdd = () => {
    if (!form.name || !form.price) { toast.error('Name and price are required'); return; }
    const newService: HotelService = {
      id: String(services.length + 1),
      name: form.name,
      category: form.category,
      price: Number(form.price),
      unit: form.unit,
      status: 'pending',
      ordersCount: 0,
      revenue: 0,
      updatedAt: new Date().toISOString().split('T')[0],
    };
    setServices(s => [newService, ...s]);
    setForm({ name: '', category: SERVICE_CATEGORIES[0], price: '', unit: 'Per serving' });
    setShowAdd(false);
    toast.success('Service added — pending review');
  };

  const columns: Column<HotelService>[] = [
    {
      key: 'name', label: 'Service', sortable: true,
      render: (v, row) => (
        <div>
          <p className="font-semibold text-sm text-white">{String(v)}</p>
          <p className="text-slate-400 text-xs">{row.unit}</p>
        </div>
      )
    },
    { key: 'category', label: 'Category', render: v => <Badge variant="info">{String(v)}</Badge> },
    {
      key: 'price', label: 'Price', sortable: true,
      render: v => <span className="text-[#C9A96E] font-semibold text-sm">₦{Number(v).toLocaleString()}</span>
    },
    { key: 'status', label: 'Status', render: v => <Badge variant={statusVariant[v as HotelService['status']]}>{String(v)}</Badge> },
    { key: 'ordersCount', label: 'Orders', sortable: true, render: v => <span className="text-[#2c2c2c] text-sm">{String(v)}</span> },
    {
      key: 'revenue', label: 'Revenue', sortable: true,
      render: v => <span className="text-green-700 font-semibold text-sm">₦{Number(v).toLocaleString()}</span>
    },
    {
      key: 'id', label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <button onClick={() => setViewing(row)} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"><Eye size={14} /></button>
          {row.status === 'pending' && <>
            <button onClick={() => updateStatus(row.id, 'active')} className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"><CheckCircle size={14} /></button>
            <button onClick={() => updateStatus(row.id, 'unavailable')} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><XCircle size={14} /></button>
          </>}
          {row.status === 'active' && (
            <button onClick={() => updateStatus(row.id, 'unavailable')} title="Mark unavailable"
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><XCircle size={14} /></button>
          )}
          {row.status === 'unavailable' && (
            <button onClick={() => updateStatus(row.id, 'active')} title="Activate"
              className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"><CheckCircle size={14} /></button>
          )}
        </div>
      )
    },
  ];

  return (
    <DashboardLayout title="Hotel Services Catalog" requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between page-header">
          <div>
            <h1 className="text-2xl font-bold text-white">Hotel Services Catalog</h1>
            <p className="text-slate-400 text-sm mt-0.5">
              Manage services available on the POS terminal ·{' '}
              {services.filter(s => s.status === 'active').length} active
            </p>
          </div>
          <button onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#C9A96E] text-white font-semibold text-sm rounded-xl hover:bg-[#E8D5A3] transition-all shadow-sm">
            <Plus size={16} /> Add Service
          </button>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Services', value: services.length, color: 'text-white' },
            { label: 'Active', value: services.filter(s => s.status === 'active').length, color: 'text-green-700' },
            { label: 'Total Orders', value: services.reduce((s, x) => s + x.ordersCount, 0).toLocaleString(), color: 'text-blue-700' },
            { label: 'POS Revenue', value: `₦${(services.reduce((s, x) => s + x.revenue, 0) / 1000000).toFixed(1)}M`, color: 'text-[#8B6914]' },
          ].map(s => (
            <div key={s.label} className="kpi-card">
              <p className="text-slate-400 text-xs uppercase tracking-wide font-medium">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filter tabs */}
        <div className="flex gap-1.5 flex-wrap">
          {(['all', 'active', 'unavailable', 'pending'] as const).map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-sm font-medium capitalize transition-all border ${
                filter === f
                  ? 'bg-[#C9A96E] text-white border-[#C9A96E] shadow-sm'
                  : 'bg-[#111827] text-slate-400 border-slate-700 hover:border-[#C9A96E]'
              }`}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Table */}
        <div className="section-card p-5">
          <DataTable data={filtered} columns={columns} searchPlaceholder="Search services…" />
        </div>

        {/* Add Service Modal */}
        <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Hotel Service">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Service Name *</label>
              <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                placeholder="e.g. Deep Tissue Massage"
                className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Category *</label>
                <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                  className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]">
                  {SERVICE_CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Price (₦) *</label>
                <input type="number" value={form.price} onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                  placeholder="5000"
                  className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Unit</label>
              <input value={form.unit} onChange={e => setForm(f => ({ ...f, unit: e.target.value }))}
                placeholder="Per serving, Per hour, Per person…"
                className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]" />
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowAdd(false)}
                className="flex-1 py-2.5 border border-slate-700 text-slate-400 rounded-xl text-sm font-medium hover:bg-[#111827] transition-all">
                Cancel
              </button>
              <button onClick={handleAdd}
                className="flex-1 py-2.5 bg-[#C9A96E] text-white rounded-xl text-sm font-bold hover:bg-[#E8D5A3] transition-all">
                Add Service
              </button>
            </div>
          </div>
        </Modal>

        {/* View Detail Modal */}
        <Modal open={!!viewing} onClose={() => setViewing(null)} title="Service Details">
          {viewing && (
            <div className="space-y-4">
              <div>
                <h3 className="text-white font-bold text-lg">{viewing.name}</h3>
                <p className="text-slate-400 text-sm">{viewing.category} · {viewing.unit}</p>
                <Badge variant={statusVariant[viewing.status]} className="mt-1">{viewing.status}</Badge>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Price', value: `₦${viewing.price.toLocaleString()}` },
                  { label: 'Total Orders', value: String(viewing.ordersCount) },
                  { label: 'Revenue Generated', value: `₦${viewing.revenue.toLocaleString()}` },
                  { label: 'Last Updated', value: new Date(viewing.updatedAt).toLocaleDateString() },
                ].map(item => (
                  <div key={item.label} className="bg-[#111827] border border-slate-700 rounded-xl p-3">
                    <p className="text-slate-400 text-xs mb-1">{item.label}</p>
                    <p className="text-white font-semibold">{item.value}</p>
                  </div>
                ))}
              </div>
              {viewing.status === 'pending' && (
                <div className="flex gap-3">
                  <button onClick={() => updateStatus(viewing.id, 'unavailable')}
                    className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                    <XCircle size={14} /> Reject
                  </button>
                  <button onClick={() => updateStatus(viewing.id, 'active')}
                    className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                    <CheckCircle size={14} /> Activate
                  </button>
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}

