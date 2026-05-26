'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import DataTable, { Column } from '@/components/ui/DataTable';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import { Package, Plus, Edit2, Trash2, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';

interface InventoryItem {
  id: string;
  name: string;
  category: string;
  sku: string;
  quantity: number;
  minQuantity: number;
  unit: string;
  costPrice: number;
  supplier: string;
  lastRestocked: string;
}

const DEMO_INVENTORY: InventoryItem[] = [
  { id: '1', name: 'Bath Towels', category: 'Linen', sku: 'LIN-001', quantity: 240, minQuantity: 100, unit: 'pcs', costPrice: 2500, supplier: 'TextilePro Ltd', lastRestocked: '2024-12-20' },
  { id: '2', name: 'Bed Sheets (King)', category: 'Linen', sku: 'LIN-002', quantity: 80, minQuantity: 60, unit: 'sets', costPrice: 8000, supplier: 'TextilePro Ltd', lastRestocked: '2024-12-15' },
  { id: '3', name: 'Shampoo (50ml)', category: 'Toiletries', sku: 'TOI-001', quantity: 450, minQuantity: 200, unit: 'bottles', costPrice: 350, supplier: 'HygieneCo', lastRestocked: '2025-01-02' },
  { id: '4', name: 'Toilet Paper', category: 'Toiletries', sku: 'TOI-002', quantity: 120, minQuantity: 150, unit: 'rolls', costPrice: 500, supplier: 'HygieneCo', lastRestocked: '2024-12-28' },
  { id: '5', name: 'Coffee Pods', category: 'F&B', sku: 'FNB-001', quantity: 300, minQuantity: 100, unit: 'pods', costPrice: 250, supplier: 'BaristaHub', lastRestocked: '2025-01-01' },
  { id: '6', name: 'Mineral Water (500ml)', category: 'F&B', sku: 'FNB-002', quantity: 40, minQuantity: 100, unit: 'bottles', costPrice: 200, supplier: 'AquaPure', lastRestocked: '2024-12-10' },
  { id: '7', name: 'Pillow Cases', category: 'Linen', sku: 'LIN-003', quantity: 180, minQuantity: 80, unit: 'pcs', costPrice: 1200, supplier: 'TextilePro Ltd', lastRestocked: '2024-11-30' },
  { id: '8', name: 'Hand Soap', category: 'Toiletries', sku: 'TOI-003', quantity: 200, minQuantity: 100, unit: 'bars', costPrice: 400, supplier: 'HygieneCo', lastRestocked: '2025-01-03' },
];

const CATEGORIES = ['All', 'Linen', 'Toiletries', 'F&B', 'Electronics', 'Cleaning'];

export default function AdminInventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>(DEMO_INVENTORY);
  const [catFilter, setCatFilter] = useState('All');
  const [showAdd, setShowAdd] = useState(false);
  const [editing, setEditing] = useState<InventoryItem | null>(null);
  const [form, setForm] = useState({ name: '', category: 'Linen', sku: '', quantity: '', minQuantity: '', unit: 'pcs', costPrice: '', supplier: '' });

  const filtered = catFilter === 'All' ? items : items.filter((i) => i.category === catFilter);
  const lowStock = items.filter((i) => i.quantity <= i.minQuantity);

  const handleSave = () => {
    if (!form.name || !form.sku || !form.quantity) { toast.error('Fill required fields'); return; }
    if (editing) {
      setItems((arr) => arr.map((x) => x.id === editing.id ? { ...x, ...form, quantity: Number(form.quantity), minQuantity: Number(form.minQuantity), costPrice: Number(form.costPrice) } : x));
      toast.success('Item updated');
    } else {
      setItems((arr) => [...arr, { id: Date.now().toString(), ...form, quantity: Number(form.quantity), minQuantity: Number(form.minQuantity), costPrice: Number(form.costPrice), lastRestocked: new Date().toISOString().split('T')[0] }]);
      toast.success('Item added');
    }
    setShowAdd(false); setEditing(null);
    setForm({ name: '', category: 'Linen', sku: '', quantity: '', minQuantity: '', unit: 'pcs', costPrice: '', supplier: '' });
  };

  const columns: Column<InventoryItem>[] = [
    { key: 'name', label: 'Item', sortable: true, render: (v, row) => (
      <div>
        <p className="text-white font-medium text-sm">{String(v)}</p>
        <p className="text-gray-500 text-xs font-mono">{row.sku}</p>
      </div>
    )},
    { key: 'category', label: 'Category', render: (v) => <Badge variant="info">{String(v)}</Badge> },
    { key: 'quantity', label: 'Qty', sortable: true, render: (v, row) => (
      <span className={`font-semibold text-sm ${Number(v) <= row.minQuantity ? 'text-red-400' : 'text-white'}`}>
        {String(v)} {row.unit}
        {Number(v) <= row.minQuantity && <AlertTriangle size={12} className="inline ml-1" />}
      </span>
    )},
    { key: 'minQuantity', label: 'Min Qty', render: (v, row) => <span className="text-gray-400 text-sm">{String(v)} {row.unit}</span> },
    { key: 'costPrice', label: 'Unit Cost', sortable: true, render: (v) => <span className="text-amber-400 text-sm">₦{Number(v).toLocaleString()}</span> },
    { key: 'supplier', label: 'Supplier', render: (v) => <span className="text-gray-400 text-sm">{String(v)}</span> },
    { key: 'lastRestocked', label: 'Last Restocked', render: (v) => <span className="text-gray-400 text-xs">{new Date(String(v)).toLocaleDateString()}</span> },
    { key: 'id', label: 'Actions', render: (_, row) => (
      <div className="flex items-center gap-1.5">
        <button onClick={() => { setEditing(row); setForm({ name: row.name, category: row.category, sku: row.sku, quantity: String(row.quantity), minQuantity: String(row.minQuantity), unit: row.unit, costPrice: String(row.costPrice), supplier: row.supplier }); setShowAdd(true); }} className="p-1.5 text-gray-400 hover:text-amber-400 hover:bg-amber-900/30 rounded-lg transition-colors"><Edit2 size={14} /></button>
        <button onClick={() => { setItems((arr) => arr.filter((x) => x.id !== row.id)); toast.success('Item removed'); }} className="p-1.5 text-gray-400 hover:text-red-400 hover:bg-red-900/30 rounded-lg transition-colors"><Trash2 size={14} /></button>
      </div>
    )},
  ];

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Inventory Management</h1>
            <p className="text-gray-400 text-sm mt-0.5">{lowStock.length} item{lowStock.length !== 1 ? 's' : ''} low on stock</p>
          </div>
          <button onClick={() => { setEditing(null); setShowAdd(true); }} className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors">
            <Plus size={16} /> Add Item
          </button>
        </div>

        {lowStock.length > 0 && (
          <div className="bg-red-900/20 border border-red-700/40 rounded-xl p-4 flex items-start gap-3">
            <AlertTriangle size={18} className="text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-red-400 font-medium text-sm">Low Stock Alert</p>
              <p className="text-gray-400 text-sm mt-0.5">
                {lowStock.map((i) => i.name).join(', ')} {lowStock.length === 1 ? 'is' : 'are'} below minimum quantity. Consider restocking.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Total Items', value: items.length, color: 'text-white' },
            { label: 'Low Stock', value: lowStock.length, color: 'text-red-400' },
            { label: 'Total Units', value: items.reduce((s, i) => s + i.quantity, 0).toLocaleString(), color: 'text-amber-400' },
            { label: 'Inventory Value', value: `₦${items.reduce((s, i) => s + i.quantity * i.costPrice, 0).toLocaleString()}`, color: 'text-green-400' },
          ].map((s) => (
            <div key={s.label} className="bg-gray-900 border border-gray-700 rounded-xl p-4">
              <p className="text-gray-400 text-xs mb-1">{s.label}</p>
              <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
            </div>
          ))}
        </div>

        <div className="flex gap-2 flex-wrap">
          {CATEGORIES.map((c) => (
            <button key={c} onClick={() => setCatFilter(c)} className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${catFilter === c ? 'bg-amber-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>{c}</button>
          ))}
        </div>

        <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
          <DataTable data={filtered} columns={columns} searchPlaceholder="Search inventory…" />
        </div>

        <Modal open={showAdd} onClose={() => { setShowAdd(false); setEditing(null); }} title={editing ? 'Edit Item' : 'Add Inventory Item'}
          footer={<>
            <button onClick={() => { setShowAdd(false); setEditing(null); }} className="px-4 py-2 border border-gray-600 text-gray-300 rounded-lg text-sm">Cancel</button>
            <button onClick={handleSave} className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors">Save</button>
          </>}
        >
          <div className="grid grid-cols-2 gap-4">
            {[
              { label: 'Item Name *', key: 'name', placeholder: 'Bath Towels', span: true },
              { label: 'SKU *', key: 'sku', placeholder: 'LIN-001' },
              { label: 'Quantity *', key: 'quantity', placeholder: '100', type: 'number' },
              { label: 'Min Quantity', key: 'minQuantity', placeholder: '50', type: 'number' },
              { label: 'Cost Price (₦) *', key: 'costPrice', placeholder: '2500', type: 'number' },
              { label: 'Supplier', key: 'supplier', placeholder: 'Supplier name' },
            ].map((f) => (
              <div key={f.key} className={f.span ? 'col-span-2' : ''}>
                <label className="text-sm text-gray-400 mb-1.5 block">{f.label}</label>
                <input type={f.type || 'text'} placeholder={f.placeholder} value={(form as any)[f.key]} onChange={(e) => setForm((p) => ({ ...p, [f.key]: e.target.value }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500" />
              </div>
            ))}
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Category</label>
              <select value={form.category} onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                {CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Unit</label>
              <select value={form.unit} onChange={(e) => setForm((p) => ({ ...p, unit: e.target.value }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                {['pcs', 'sets', 'bottles', 'rolls', 'boxes', 'kg', 'liters', 'pods', 'bars'].map((u) => <option key={u}>{u}</option>)}
              </select>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
