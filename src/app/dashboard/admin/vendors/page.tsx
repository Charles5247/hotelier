'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DataTable, { Column } from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Service Providers — internal hotel service providers / contractors
 * (replaces the marketplace "Vendors" concept)
 */
interface ServiceProvider {
  id: string;
  businessName: string;
  contactName: string;
  email: string;
  serviceType: string;
  status: 'active' | 'pending' | 'suspended';
  contractsCompleted: number;
  totalPaid: number;
  rating: number;
  onboarded: string;
}

const DEMO_PROVIDERS: ServiceProvider[] = [
  { id: '1', businessName: 'CleanPro Services', contactName: 'Ade Balogun', email: 'ade@cleanpro.com', serviceType: 'Housekeeping', status: 'active', contractsCompleted: 120, totalPaid: 580000, rating: 4.8, onboarded: '2023-02-10' },
  { id: '2', businessName: 'Aroma Spa & Wellness', contactName: 'Funmi Alade', email: 'funmi@aromaspa.com', serviceType: 'Spa & Wellness', status: 'active', contractsCompleted: 85, totalPaid: 230000, rating: 4.6, onboarded: '2023-05-15' },
  { id: '3', businessName: 'FixIt Maintenance', contactName: 'Kemi Obi', email: 'kemi@fixit.com', serviceType: 'Maintenance', status: 'pending', contractsCompleted: 0, totalPaid: 0, rating: 0, onboarded: '2024-12-01' },
  { id: '4', businessName: 'Gourmet Catering Co.', contactName: 'Chidi Nwachukwu', email: 'chidi@gourmet.com', serviceType: 'Catering', status: 'active', contractsCompleted: 200, totalPaid: 1150000, rating: 4.9, onboarded: '2023-08-20' },
  { id: '5', businessName: 'SecureGuard Ltd', contactName: 'Tope Fadele', email: 'tope@secureguard.com', serviceType: 'Security', status: 'suspended', contractsCompleted: 40, totalPaid: 62000, rating: 3.8, onboarded: '2023-03-05' },
  { id: '6', businessName: 'LandscapeNg', contactName: 'Nneka Eze', email: 'nneka@landscapeng.com', serviceType: 'Landscaping', status: 'pending', contractsCompleted: 0, totalPaid: 0, rating: 0, onboarded: '2024-12-10' },
];

const SERVICE_TYPES = ['Housekeeping', 'Maintenance', 'Catering', 'Security', 'Spa & Wellness', 'Landscaping', 'Laundry', 'IT Support'];
const statusVariant = { active: 'success', pending: 'warning', suspended: 'danger' } as const;

export default function AdminServiceProvidersPage() {
  const [providers, setProviders] = useState<ServiceProvider[]>(DEMO_PROVIDERS);
  const [viewing, setViewing] = useState<ServiceProvider | null>(null);
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ businessName: '', contactName: '', email: '', serviceType: SERVICE_TYPES[0] });

  const updateStatus = (id: string, status: ServiceProvider['status']) => {
    setProviders(p => p.map(x => x.id === id ? { ...x, status } : x));
    toast.success(`Provider status updated to ${status}`);
    setViewing(null);
  };

  const handleAdd = () => {
    if (!form.businessName || !form.contactName || !form.email) {
      toast.error('Please fill all required fields');
      return;
    }
    const newProvider: ServiceProvider = {
      id: String(providers.length + 1),
      ...form,
      status: 'pending',
      contractsCompleted: 0,
      totalPaid: 0,
      rating: 0,
      onboarded: new Date().toISOString().split('T')[0],
    };
    setProviders(p => [newProvider, ...p]);
    setForm({ businessName: '', contactName: '', email: '', serviceType: SERVICE_TYPES[0] });
    setShowAdd(false);
    toast.success('Service provider added successfully');
  };

  const columns: Column<ServiceProvider>[] = [
    {
      key: 'businessName', label: 'Provider', sortable: true,
      render: (v, row) => (
        <div>
          <p className="font-medium text-sm text-white">{String(v)}</p>
          <p className="text-slate-400 text-xs">{row.contactName}</p>
        </div>
      )
    },
    { key: 'serviceType', label: 'Service Type', render: v => <Badge variant="info">{String(v)}</Badge> },
    { key: 'status', label: 'Status', render: v => <Badge variant={statusVariant[v as ServiceProvider['status']]}>{String(v)}</Badge> },
    { key: 'contractsCompleted', label: 'Contracts', sortable: true, render: v => <span className="text-sm text-[#2c2c2c]">{String(v)}</span> },
    {
      key: 'totalPaid', label: 'Total Paid', sortable: true,
      render: v => <span className="text-[#C9A96E] font-semibold text-sm">₦{Number(v).toLocaleString()}</span>
    },
    {
      key: 'rating', label: 'Rating',
      render: v => Number(v) > 0 ? (
        <span className="flex items-center gap-1 text-sm">
          <span className="text-yellow-500">★</span>
          <span className="text-white font-medium">{Number(v).toFixed(1)}</span>
        </span>
      ) : <span className="text-[#B8A88A] text-sm">—</span>
    },
    {
      key: 'id', label: 'Actions',
      render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <button onClick={() => setViewing(row)}
            className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors">
            <Eye size={14} />
          </button>
          {row.status === 'pending' && <>
            <button onClick={() => updateStatus(row.id, 'active')}
              className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors">
              <CheckCircle size={14} />
            </button>
            <button onClick={() => updateStatus(row.id, 'suspended')}
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors">
              <XCircle size={14} />
            </button>
          </>}
          {row.status === 'active' && (
            <button onClick={() => updateStatus(row.id, 'suspended')}
              className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors" title="Suspend">
              <XCircle size={14} />
            </button>
          )}
          {row.status === 'suspended' && (
            <button onClick={() => updateStatus(row.id, 'active')}
              className="p-1.5 text-slate-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors" title="Reactivate">
              <CheckCircle size={14} />
            </button>
          )}
        </div>
      )
    },
  ];

  return (
    <DashboardLayout title="Service Providers" requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between page-header">
          <div>
            <h1 className="text-2xl font-bold text-white">Service Providers</h1>
            <p className="text-slate-400 text-sm mt-0.5">
              {providers.filter(p => p.status === 'pending').length} pending approval ·{' '}
              {providers.filter(p => p.status === 'active').length} active providers
            </p>
          </div>
          <button
            onClick={() => setShowAdd(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-[#C9A96E] text-white font-semibold text-sm rounded-xl hover:bg-[#E8D5A3] transition-all shadow-sm"
          >
            + Add Provider
          </button>
        </div>

        {/* KPI cards */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Providers', value: providers.length, color: 'text-white' },
            { label: 'Active', value: providers.filter(p => p.status === 'active').length, color: 'text-green-700' },
            { label: 'Pending', value: providers.filter(p => p.status === 'pending').length, color: 'text-yellow-700' },
            { label: 'Total Paid Out', value: `₦${providers.reduce((s, p) => s + p.totalPaid, 0).toLocaleString()}`, color: 'text-[#8B6914]' },
          ].map(s => (
            <div key={s.label} className="kpi-card">
              <p className="text-slate-400 text-xs uppercase tracking-wide font-medium">{s.label}</p>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Table */}
        <div className="section-card p-5">
          <DataTable data={providers} columns={columns} searchPlaceholder="Search providers…" />
        </div>

        {/* Add provider modal */}
        <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Add Service Provider">
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Business Name *</label>
              <input value={form.businessName} onChange={e => setForm(f => ({ ...f, businessName: e.target.value }))}
                placeholder="e.g. CleanPro Services"
                className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Contact Name *</label>
              <input value={form.contactName} onChange={e => setForm(f => ({ ...f, contactName: e.target.value }))}
                placeholder="Primary contact person"
                className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Email *</label>
              <input type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                placeholder="provider@example.com"
                className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase tracking-wide">Service Type *</label>
              <select value={form.serviceType} onChange={e => setForm(f => ({ ...f, serviceType: e.target.value }))}
                className="w-full border border-slate-700 rounded-lg px-3 py-2.5 text-sm text-white bg-[#111827] focus:outline-none focus:border-[#C9A96E]">
                {SERVICE_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowAdd(false)}
                className="flex-1 py-2.5 border border-slate-700 text-slate-400 rounded-xl text-sm font-medium hover:bg-[#111827] transition-all">
                Cancel
              </button>
              <button onClick={handleAdd}
                className="flex-1 py-2.5 bg-[#C9A96E] text-white rounded-xl text-sm font-bold hover:bg-[#E8D5A3] transition-all">
                Add Provider
              </button>
            </div>
          </div>
        </Modal>

        {/* View detail modal */}
        <Modal open={!!viewing} onClose={() => setViewing(null)} title="Provider Details" size="lg">
          {viewing && (
            <div className="space-y-5">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 bg-[rgba(201,169,110,0.15)] rounded-2xl flex items-center justify-center text-2xl font-bold text-[#C9A96E] border border-[rgba(201,169,110,0.3)]">
                  {viewing.businessName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-white font-bold text-lg">{viewing.businessName}</h3>
                  <p className="text-slate-400 text-sm">{viewing.contactName} · {viewing.email}</p>
                  <Badge variant={statusVariant[viewing.status]} className="mt-1">{viewing.status}</Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {[
                  { label: 'Service Type', value: viewing.serviceType },
                  { label: 'Contracts Completed', value: String(viewing.contractsCompleted) },
                  { label: 'Total Paid', value: `₦${viewing.totalPaid.toLocaleString()}` },
                  { label: 'Rating', value: viewing.rating > 0 ? `${viewing.rating}/5.0` : 'No ratings yet' },
                  { label: 'Onboarded', value: new Date(viewing.onboarded).toLocaleDateString() },
                ].map(item => (
                  <div key={item.label} className="bg-[#111827] border border-slate-700 rounded-xl p-3">
                    <p className="text-slate-400 text-xs mb-1">{item.label}</p>
                    <p className="text-white font-semibold">{item.value}</p>
                  </div>
                ))}
              </div>
              {viewing.status === 'pending' && (
                <div className="flex gap-3">
                  <button onClick={() => updateStatus(viewing.id, 'active')}
                    className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                    <CheckCircle size={16} /> Approve
                  </button>
                  <button onClick={() => updateStatus(viewing.id, 'suspended')}
                    className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center gap-2">
                    <XCircle size={16} /> Reject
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

