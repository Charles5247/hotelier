'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Badge from '@/components/ui/Badge';
import { Shield, CheckCircle, XCircle, Eye, Search } from 'lucide-react';
import { toast } from 'sonner';

/**
 * Service Request Review — approves/rejects new hotel service submissions
 * (replaces "Product Verification" marketplace concept)
 */
interface ServiceRequest {
  id: string;
  name: string;
  provider: string;
  category: string;
  price: number;
  description: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}

const DEMO: ServiceRequest[] = [
  { id: '1', name: 'Deep Tissue Massage (90 min)', provider: 'Aroma Spa & Wellness', category: 'Spa', price: 25000, description: 'Intensive muscle-relief massage using hot stones and deep pressure. Includes complimentary herbal tea.', submittedAt: '2025-01-04', status: 'pending' },
  { id: '2', name: 'Chef\'s Tasting Menu (5 courses)', provider: 'Gourmet Catering Co.', category: 'Restaurant', price: 35000, description: '5-course gourmet tasting menu curated by our executive chef. Includes wine pairing. Minimum 2 guests.', submittedAt: '2025-01-03', status: 'pending' },
  { id: '3', name: 'Outdoor Yoga Session (1 hr)', provider: 'Aroma Spa & Wellness', category: 'Spa', price: 8000, description: 'Poolside morning yoga for up to 8 guests. Mats provided. Instructor certified.', submittedAt: '2025-01-02', status: 'approved' },
  { id: '4', name: 'DJ & Entertainment Package', provider: 'EventPro Ng', category: 'Pool & Events', price: 150000, description: 'Professional DJ setup for pool/event hall. 4-hour set. Lighting included.', submittedAt: '2025-01-01', status: 'rejected' },
];

const statusVariant = { pending: 'warning', approved: 'success', rejected: 'danger' } as const;

export default function ServiceRequestReviewPage() {
  const [items, setItems] = useState<ServiceRequest[]>(DEMO);
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [search, setSearch] = useState('');
  const [viewing, setViewing] = useState<ServiceRequest | null>(null);

  const filtered = items.filter(i => {
    if (filter !== 'all' && i.status !== filter) return false;
    if (search && !i.name.toLowerCase().includes(search.toLowerCase()) &&
        !i.provider.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const updateStatus = (id: string, status: 'approved' | 'rejected') => {
    setItems(arr => arr.map(x => x.id === id ? { ...x, status } : x));
    setViewing(null);
    toast.success(`Service request ${status}`);
  };

  return (
    <DashboardLayout title="Service Request Review" requiredRole="admin">
      <div className="space-y-6">
        {/* Header */}
        <div className="page-header">
          <h1 className="text-2xl font-bold text-white">Service Request Review</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            {items.filter(i => i.status === 'pending').length} service requests awaiting review
          </p>
        </div>

        {/* Search & filter */}
        <div className="flex gap-4 flex-col sm:flex-row">
          <div className="relative flex-1 max-w-sm">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B8A88A]" />
            <input
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search services or providers…"
              className="w-full bg-[#111827] border border-slate-700 rounded-xl pl-9 pr-3 py-2.5 text-sm text-white placeholder-slate-400 focus:outline-none focus:border-[#C9A96E] focus:ring-2 focus:ring-[rgba(201,169,110,0.15)]"
            />
          </div>
          <div className="flex gap-1.5 flex-wrap">
            {(['all', 'pending', 'approved', 'rejected'] as const).map(f => (
              <button key={f} onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-full text-sm font-medium capitalize transition-all border ${
                  filter === f
                    ? 'bg-[#C9A96E] text-white border-[#C9A96E] shadow-sm'
                    : 'bg-[#111827] text-slate-400 border-slate-700 hover:border-[#C9A96E]'
                }`}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Cards grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(item => (
            <div key={item.id} className="bg-[#111827] border border-slate-700 rounded-2xl p-5 hover:border-[#C9A96E] hover:shadow-md transition-all">
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <h3 className="text-white font-semibold text-sm leading-tight">{item.name}</h3>
                  <p className="text-slate-400 text-xs mt-0.5">{item.provider}</p>
                </div>
                <Badge variant={statusVariant[item.status]}>{item.status}</Badge>
              </div>
              <div className="flex items-center gap-2 mb-3">
                <Badge variant="info">{item.category}</Badge>
                <span className="text-[#C9A96E] font-bold text-sm">₦{item.price.toLocaleString()}</span>
              </div>
              <p className="text-slate-400 text-xs line-clamp-2 mb-4 leading-relaxed">{item.description}</p>
              <p className="text-[#B8A88A] text-xs mb-3">Submitted: {new Date(item.submittedAt).toLocaleDateString()}</p>
              <div className="flex gap-2">
                <button onClick={() => setViewing(item)}
                  className="flex-1 py-1.5 text-xs border border-slate-700 text-slate-400 rounded-lg hover:border-[#C9A96E] hover:text-[#C9A96E] transition-colors flex items-center justify-center gap-1">
                  <Eye size={12} /> Review
                </button>
                {item.status === 'pending' && <>
                  <button onClick={() => updateStatus(item.id, 'approved')}
                    className="py-1.5 px-2.5 text-xs bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors">
                    <CheckCircle size={14} />
                  </button>
                  <button onClick={() => updateStatus(item.id, 'rejected')}
                    className="py-1.5 px-2.5 text-xs bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors">
                    <XCircle size={14} />
                  </button>
                </>}
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="sm:col-span-3 text-center py-16 text-[#B8A88A]">
              <Shield size={40} className="mx-auto mb-3 opacity-30" />
              <p className="text-sm">No service requests found</p>
            </div>
          )}
        </div>

        {/* Detail modal */}
        {viewing && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setViewing(null)} />
            <div className="relative bg-[#111827] border border-slate-700 rounded-2xl p-6 max-w-md w-full shadow-2xl">
              <h2 className="text-white font-bold text-lg mb-4" style={{ fontFamily: 'Playfair Display, Georgia, serif' }}>
                {viewing.name}
              </h2>
              <div className="space-y-3 mb-5">
                {[
                  { label: 'Provider', value: viewing.provider },
                  { label: 'Category', value: viewing.category },
                  { label: 'Price', value: `₦${viewing.price.toLocaleString()}` },
                ].map(row => (
                  <div key={row.label} className="flex justify-between text-sm">
                    <span className="text-slate-400">{row.label}</span>
                    <span className="text-white font-medium">{row.value}</span>
                  </div>
                ))}
                <div className="flex justify-between text-sm items-center">
                  <span className="text-slate-400">Status</span>
                  <Badge variant={statusVariant[viewing.status]}>{viewing.status}</Badge>
                </div>
              </div>
              <div className="bg-[#111827] border border-slate-700 rounded-xl p-4 mb-5">
                <p className="text-slate-400 text-xs uppercase tracking-wider mb-2 font-semibold">Description</p>
                <p className="text-[#2c2c2c] text-sm leading-relaxed">{viewing.description}</p>
              </div>
              {viewing.status === 'pending' ? (
                <div className="flex gap-3">
                  <button onClick={() => updateStatus(viewing.id, 'rejected')}
                    className="flex-1 py-2.5 bg-red-500 hover:bg-red-600 text-white rounded-xl text-sm font-semibold transition-colors">
                    Reject
                  </button>
                  <button onClick={() => updateStatus(viewing.id, 'approved')}
                    className="flex-1 py-2.5 bg-green-600 hover:bg-green-700 text-white rounded-xl text-sm font-semibold transition-colors">
                    Approve
                  </button>
                </div>
              ) : (
                <button onClick={() => setViewing(null)}
                  className="w-full py-2.5 border border-slate-700 text-slate-400 rounded-xl text-sm hover:bg-[#111827] transition-colors">
                  Close
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

