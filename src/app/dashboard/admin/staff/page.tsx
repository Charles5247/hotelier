'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DataTable, { Column } from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Users, Plus, Mail, Phone, Edit2, Trash2, Shield } from 'lucide-react';
import { toast } from 'sonner';

interface Staff {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: string;
  department: string;
  status: 'active' | 'inactive' | 'on_leave';
  shift: string;
  joined: string;
}

const DEMO_STAFF: Staff[] = [
  { id: '1', name: 'Emeka Okonkwo', email: 'emeka@hotel.com', phone: '+234 801 234 5678', role: 'Receptionist', department: 'Front Desk', status: 'active', shift: 'Morning', joined: '2023-01-15' },
  { id: '2', name: 'Amara Nwosu', email: 'amara@hotel.com', phone: '+234 802 345 6789', role: 'Housekeeper', department: 'Housekeeping', status: 'active', shift: 'Day', joined: '2023-03-20' },
  { id: '3', name: 'Tunde Adeyemi', email: 'tunde@hotel.com', phone: '+234 803 456 7890', role: 'Security', department: 'Security', status: 'on_leave', shift: 'Night', joined: '2022-11-05' },
  { id: '4', name: 'Chioma Eze', email: 'chioma@hotel.com', phone: '+234 804 567 8901', role: 'Waiter', department: 'Restaurant', status: 'active', shift: 'Evening', joined: '2024-01-10' },
  { id: '5', name: 'Bola Adesanya', email: 'bola@hotel.com', phone: '+234 805 678 9012', role: 'Chef', department: 'Kitchen', status: 'active', shift: 'Day', joined: '2022-06-01' },
  { id: '6', name: 'Ngozi Obi', email: 'ngozi@hotel.com', phone: '+234 806 789 0123', role: 'Manager', department: 'Management', status: 'active', shift: 'Morning', joined: '2021-04-12' },
  { id: '7', name: 'Seun Lawal', email: 'seun@hotel.com', phone: '+234 807 890 1234', role: 'Housekeeper', department: 'Housekeeping', status: 'inactive', shift: 'Day', joined: '2023-07-22' },
];

const statusVariant = { active: 'success', inactive: 'danger', on_leave: 'warning' } as const;

export default function AdminStaffPage() {
  const [staff, setStaff] = useState<Staff[]>(DEMO_STAFF);
  const [showAdd, setShowAdd] = useState(false);
  const [editingStaff, setEditingStaff] = useState<Staff | null>(null);
  const [form, setForm] = useState({ name: '', email: '', phone: '', role: '', department: '', shift: 'Morning', status: 'active' as Staff['status'] });

  const columns: Column<Staff>[] = [
    { key: 'name', label: 'Name', sortable: true, render: (v, row) => (
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 bg-amber-900/40 rounded-full flex items-center justify-center text-amber-400 font-bold text-sm">
          {String(v).charAt(0)}
        </div>
        <div>
          <p className="text-white font-medium text-sm">{String(v)}</p>
          <p className="text-gray-500 text-xs">{row.email}</p>
        </div>
      </div>
    )},
    { key: 'role', label: 'Role', sortable: true, render: (v) => <span className="text-gray-300 text-sm">{String(v)}</span> },
    { key: 'department', label: 'Department', sortable: true, render: (v) => <span className="text-gray-400 text-sm">{String(v)}</span> },
    { key: 'shift', label: 'Shift', render: (v) => <span className="text-gray-400 text-sm">{String(v)}</span> },
    { key: 'status', label: 'Status', render: (v) => <Badge variant={statusVariant[v as Staff['status']]}>{String(v).replace('_', ' ')}</Badge> },
    { key: 'joined', label: 'Joined', sortable: true, render: (v) => <span className="text-gray-400 text-sm">{new Date(String(v)).toLocaleDateString()}</span> },
    { key: 'id', label: 'Actions', render: (_, row) => (
      <div className="flex items-center gap-1.5">
        <button onClick={() => { setEditingStaff(row); setForm({ name: row.name, email: row.email, phone: row.phone, role: row.role, department: row.department, shift: row.shift, status: row.status }); setShowAdd(true); }} className="p-1.5 text-gray-400 hover:text-amber-400 hover:bg-amber-900/30 rounded-lg transition-colors">
          <Edit2 size={14} />
        </button>
        <button onClick={() => { setStaff((s) => s.filter((x) => x.id !== row.id)); toast.success('Staff removed'); }} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-900/30 rounded-lg transition-colors">
          <Trash2 size={14} />
        </button>
      </div>
    )},
  ];

  const handleSave = () => {
    if (!form.name || !form.email || !form.role) { toast.error('Fill required fields'); return; }
    if (editingStaff) {
      setStaff((s) => s.map((x) => x.id === editingStaff.id ? { ...x, ...form } : x));
      toast.success('Staff updated');
    } else {
      setStaff((s) => [...s, { id: Date.now().toString(), ...form, joined: new Date().toISOString().split('T')[0] }]);
      toast.success('Staff added');
    }
    setShowAdd(false); setEditingStaff(null);
    setForm({ name: '', email: '', phone: '', role: '', department: '', shift: 'Morning', status: 'active' });
  };

  const byDept = staff.reduce((acc, s) => { acc[s.department] = (acc[s.department] || 0) + 1; return acc; }, {} as Record<string, number>);

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Staff Management</h1>
            <p className="text-gray-400 text-sm mt-0.5">{staff.filter((s) => s.status === 'active').length} active of {staff.length} total</p>
          </div>
          <button onClick={() => { setEditingStaff(null); setForm({ name: '', email: '', phone: '', role: '', department: '', shift: 'Morning', status: 'active' }); setShowAdd(true); }} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus size={16} /> Add Staff
          </button>
        </div>

        {/* Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Staff', value: staff.length, color: 'text-white' },
            { label: 'Active', value: staff.filter((s) => s.status === 'active').length, color: 'text-green-400' },
            { label: 'On Leave', value: staff.filter((s) => s.status === 'on_leave').length, color: 'text-yellow-400' },
            { label: 'Inactive', value: staff.filter((s) => s.status === 'inactive').length, color: 'text-red-400' },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <p className="text-gray-400 text-xs">{s.label}</p>
              <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        {/* Dept breakdown */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <h3 className="text-white font-semibold mb-4">By Department</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(byDept).map(([dept, count]) => (
              <div key={dept} className="flex items-center gap-2 bg-gray-800 px-3 py-1.5 rounded-lg text-sm">
                <Shield size={13} className="text-amber-400" />
                <span className="text-gray-300">{dept}</span>
                <span className="text-amber-400 font-bold">{count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <DataTable data={staff} columns={columns} searchPlaceholder="Search staff…" />
        </div>

        {/* Add/Edit Modal */}
        <Modal
          open={showAdd}
          onClose={() => { setShowAdd(false); setEditingStaff(null); }}
          title={editingStaff ? 'Edit Staff Member' : 'Add Staff Member'}
          footer={
            <>
              <button onClick={() => { setShowAdd(false); setEditingStaff(null); }} className="px-4 py-2 border border-gray-600 text-gray-300 rounded-lg text-sm hover:border-gray-500 transition-colors">Cancel</button>
              <button onClick={handleSave} className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors">Save</button>
            </>
          }
        >
          <div className="space-y-4">
            {[
              { label: 'Full Name', key: 'name', placeholder: 'John Doe', required: true },
              { label: 'Email', key: 'email', placeholder: 'john@hotel.com', type: 'email', required: true },
              { label: 'Phone', key: 'phone', placeholder: '+234 800 000 0000' },
              { label: 'Role', key: 'role', placeholder: 'Receptionist', required: true },
              { label: 'Department', key: 'department', placeholder: 'Front Desk' },
            ].map((field) => (
              <div key={field.key}>
                <label className="text-sm text-gray-400 mb-1.5 block">{field.label}{field.required && <span className="text-red-400 ml-1">*</span>}</label>
                <input
                  type={field.type || 'text'}
                  placeholder={field.placeholder}
                  value={(form as any)[field.key]}
                  onChange={(e) => setForm((f) => ({ ...f, [field.key]: e.target.value }))}
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            ))}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Shift</label>
                <select value={form.shift} onChange={(e) => setForm((f) => ({ ...f, shift: e.target.value }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  {['Morning', 'Day', 'Evening', 'Night'].map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Status</label>
                <select value={form.status} onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as Staff['status'] }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="on_leave">On Leave</option>
                </select>
              </div>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
