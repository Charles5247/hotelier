'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DataTable, { Column } from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Shield, CheckCircle, XCircle, Eye, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface KYCRecord {
  id: string;
  userName: string;
  email: string;
  docType: string;
  docNumber: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
  rejectionReason?: string;
}

const DEMO_KYC: KYCRecord[] = [
  { id: '1', userName: 'Adaeze Williams', email: 'ada@email.com', docType: 'NIN Slip', docNumber: '12345678901', status: 'pending', submittedAt: '2025-01-04T10:30:00' },
  { id: '2', userName: 'Emeka Johnson', email: 'emeka@email.com', docType: "Driver's License", docNumber: 'ABU20190123456', status: 'approved', submittedAt: '2025-01-02T08:00:00', reviewedAt: '2025-01-03T09:00:00', reviewedBy: 'Admin' },
  { id: '3', userName: 'Fatima Aliyu', email: 'fatima@email.com', docType: 'International Passport', docNumber: 'A12345678', status: 'pending', submittedAt: '2025-01-03T14:00:00' },
  { id: '4', userName: 'Chukwudi Okafor', email: 'chudi@email.com', docType: 'BVN', docNumber: '22345678901', status: 'rejected', submittedAt: '2024-12-28T11:00:00', reviewedAt: '2024-12-29T10:00:00', reviewedBy: 'Admin', rejectionReason: 'Document image is blurry and unreadable' },
  { id: '5', userName: 'Zainab Musa', email: 'zainab@email.com', docType: "Voter's Card", docNumber: 'VO/LG/0123456', status: 'approved', submittedAt: '2024-12-20T09:00:00', reviewedAt: '2024-12-21T10:00:00', reviewedBy: 'Admin' },
];

const statusVariant = { pending: 'warning', approved: 'success', rejected: 'danger' } as const;

export default function AdminKYCPage() {
  const [records, setRecords] = useState<KYCRecord[]>(DEMO_KYC);
  const [viewing, setViewing] = useState<KYCRecord | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [filter, setFilter] = useState<'all' | 'pending' | 'approved' | 'rejected'>('all');

  const filtered = filter === 'all' ? records : records.filter((r) => r.status === filter);

  const updateStatus = (id: string, status: 'approved' | 'rejected', reason?: string) => {
    setRecords((r) => r.map((x) => x.id === id ? {
      ...x, status, reviewedAt: new Date().toISOString(), reviewedBy: 'Admin',
      ...(reason ? { rejectionReason: reason } : {})
    } : x));
    setViewing(null);
    setRejectReason('');
    toast.success(`KYC ${status}`);
  };

  const columns: Column<KYCRecord>[] = [
    {
      key: 'userName', label: 'Applicant', sortable: true, render: (v, row) => (
        <div>
          <p className="text-white font-medium text-sm">{String(v)}</p>
          <p className="text-gray-500 text-xs">{row.email}</p>
        </div>
      )
    },
    { key: 'docType', label: 'Document Type', render: (v) => <span className="text-gray-300 text-sm">{String(v)}</span> },
    { key: 'docNumber', label: 'Doc Number', render: (v) => <span className="font-mono text-xs text-gray-400">{String(v)}</span> },
    { key: 'status', label: 'Status', render: (v) => <Badge variant={statusVariant[v as KYCRecord['status']]}>{String(v)}</Badge> },
    { key: 'submittedAt', label: 'Submitted', sortable: true, render: (v) => <span className="text-gray-400 text-xs">{new Date(String(v)).toLocaleDateString()}</span> },
    {
      key: 'id', label: 'Actions', render: (_, row) => (
        <div className="flex items-center gap-1.5">
          <button onClick={() => setViewing(row)} className="p-1.5 text-gray-400 hover:text-blue-400 hover:bg-blue-900/30 rounded-lg transition-colors"><Eye size={14} /></button>
          {row.status === 'pending' && (
            <>
              <button onClick={() => updateStatus(row.id, 'approved')} className="p-1.5 text-gray-400 hover:text-green-400 hover:bg-green-900/30 rounded-lg transition-colors"><CheckCircle size={14} /></button>
              <button onClick={() => { setViewing(row); }} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"><XCircle size={14} /></button>
            </>
          )}
        </div>
      )
    },
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">KYC Verification</h1>
            <p className="text-gray-400 text-sm mt-0.5">{records.filter((r) => r.status === 'pending').length} pending review</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total', value: records.length, color: 'text-white' },
            { label: 'Pending', value: records.filter((r) => r.status === 'pending').length, color: 'text-yellow-400' },
            { label: 'Approved', value: records.filter((r) => r.status === 'approved').length, color: 'text-green-400' },
            { label: 'Rejected', value: records.filter((r) => r.status === 'rejected').length, color: 'text-red-400' },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <p className="text-gray-400 text-xs mb-1">{s.label}</p>
              <p className={`text-xl font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg w-fit">
          {(['all', 'pending', 'approved', 'rejected'] as const).map((f) => (
            <button key={f} onClick={() => setFilter(f)} className={`px-3 py-1.5 rounded-md text-xs font-medium capitalize transition-colors ${filter === f ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              {f}
            </button>
          ))}
        </div>

        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <DataTable data={filtered} columns={columns} searchPlaceholder="Search applicants…" />
        </div>

        {/* Detail Modal */}
        <Modal open={!!viewing} onClose={() => { setViewing(null); setRejectReason(''); }} title="KYC Application" size="md"
          footer={
            viewing?.status === 'pending' ? (
              <div className="flex gap-2 w-full">
                <button onClick={() => { if (viewing) updateStatus(viewing.id, 'rejected', rejectReason || 'Documents did not meet requirements'); }} className="flex-1 py-2 bg-red-700 hover:bg-red-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                  <XCircle size={14} /> Reject
                </button>
                <button onClick={() => { if (viewing) updateStatus(viewing.id, 'approved'); }} className="flex-1 py-2 bg-green-700 hover:bg-green-600 text-white rounded-lg text-sm font-medium transition-colors flex items-center justify-center gap-2">
                  <CheckCircle size={14} /> Approve
                </button>
              </div>
            ) : undefined
          }
        >
          {viewing && (
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-amber-900/40 rounded-full flex items-center justify-center text-xl font-bold text-amber-400">
                  {viewing.userName.charAt(0)}
                </div>
                <div>
                  <h3 className="text-white font-semibold">{viewing.userName}</h3>
                  <p className="text-gray-400 text-sm">{viewing.email}</p>
                  <Badge variant={statusVariant[viewing.status]} className="mt-1">{viewing.status}</Badge>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { label: 'Document Type', value: viewing.docType },
                  { label: 'Document Number', value: viewing.docNumber },
                  { label: 'Submitted', value: new Date(viewing.submittedAt).toLocaleString() },
                  ...(viewing.reviewedAt ? [{ label: 'Reviewed', value: new Date(viewing.reviewedAt).toLocaleString() }] : []),
                  ...(viewing.reviewedBy ? [{ label: 'Reviewed By', value: viewing.reviewedBy }] : []),
                  ...(viewing.rejectionReason ? [{ label: 'Rejection Reason', value: viewing.rejectionReason }] : []),
                ].map((item) => (
                  <div key={item.label} className="bg-gray-800 rounded-lg p-3">
                    <p className="text-gray-500 text-xs mb-1">{item.label}</p>
                    <p className="text-white text-sm font-medium">{item.value}</p>
                  </div>
                ))}
              </div>
              {/* Mock document preview */}
              <div className="bg-gray-800 border border-gray-700 rounded-xl p-4 text-center">
                <Shield size={32} className="mx-auto text-gray-500 mb-2" />
                <p className="text-gray-400 text-sm">Document preview</p>
                <p className="text-gray-600 text-xs mt-1">(Uploaded document would display here)</p>
              </div>
              {viewing.status === 'pending' && (
                <div>
                  <label className="text-sm text-gray-400 mb-1.5 block">Rejection Reason (if rejecting)</label>
                  <textarea rows={2} value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} placeholder="Optional reason for rejection…" className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500 resize-none" />
                </div>
              )}
            </div>
          )}
        </Modal>
      </div>
    </DashboardLayout>
  );
}
