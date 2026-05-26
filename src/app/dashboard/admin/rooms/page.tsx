'use client';
import { useState, useEffect } from 'react';
import { roomsApi } from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { toast } from 'sonner';

const STATUS_COLORS: Record<string, string> = {
  available: 'bg-green-500/20 text-green-400 border-green-500/30',
  occupied: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  cleaning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  maintenance: 'bg-red-500/20 text-red-400 border-red-500/30',
  reserved: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

const STATUSES = ['available', 'occupied', 'cleaning', 'maintenance', 'reserved'];
const TYPES = ['standard', 'deluxe', 'suite', 'presidential'];

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [editRoom, setEditRoom] = useState<any>(null);
  const [form, setForm] = useState({ room_number: '', type: 'standard', floor: 1, price_per_night: '', max_occupancy: 2, description: '', status: 'available' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([roomsApi.getAll(), roomsApi.getStats()])
      .then(([r, s]) => { setRooms(r.data.data || r.data.rooms || []); setStats(s.data.data || s.data); })
      .catch(() => setRooms([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === 'all' ? rooms : rooms.filter(r => r.status === filter);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      if (editRoom) {
        await roomsApi.update(editRoom.id, form);
        toast.success('Room updated');
      } else {
        await roomsApi.create(form);
        toast.success('Room created');
      }
      setShowModal(false); setEditRoom(null);
      setForm({ room_number: '', type: 'standard', floor: 1, price_per_night: '', max_occupancy: 2, description: '', status: 'available' });
      load();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  }

  async function handleStatusChange(id: number, status: string) {
    try {
      await roomsApi.update(id, { status });
      toast.success('Status updated');
      setRooms(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    } catch { toast.error('Update failed'); }
  }

  function openEdit(room: any) {
    setEditRoom(room);
    setForm({ room_number: room.room_number, type: room.type, floor: room.floor, price_per_night: room.price_per_night, max_occupancy: room.max_occupancy, description: room.description || '', status: room.status });
    setShowModal(true);
  }

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Room Management</h1>
            <p className="text-gray-400 text-sm mt-1">Manage all hotel rooms and availability</p>
          </div>
          <button onClick={() => { setEditRoom(null); setShowModal(true); }}
            className="bg-[#C9A96E] text-[#1a1a1a] px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#E8D5A3] transition-all">
            + Add Room
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {STATUSES.map(s => (
            <div key={s} className={`border rounded-xl p-4 cursor-pointer transition-all ${filter === s ? 'border-[#C9A96E]' : 'border-[rgba(255,255,255,0.07)]'} bg-[#1a1a1a]`} onClick={() => setFilter(filter === s ? 'all' : s)}>
              <div className="text-2xl font-bold text-white">{rooms.filter(r => r.status === s).length}</div>
              <div className={`text-xs capitalize mt-1 px-2 py-0.5 rounded-full border w-fit ${STATUS_COLORS[s]}`}>{s}</div>
            </div>
          ))}
        </div>

        {/* Filter */}
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('all')} className={`px-4 py-1.5 rounded-full text-sm transition-all ${filter === 'all' ? 'bg-[#C9A96E] text-[#1a1a1a]' : 'bg-[#2c2c2c] text-gray-400'}`}>All ({rooms.length})</button>
          {STATUSES.map(s => (
            <button key={s} onClick={() => setFilter(s)} className={`px-4 py-1.5 rounded-full text-sm capitalize transition-all ${filter === s ? 'bg-[#C9A96E] text-[#1a1a1a]' : 'bg-[#2c2c2c] text-gray-400'}`}>{s}</button>
          ))}
        </div>

        {/* Rooms Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(6).fill(0).map((_, i) => <div key={i} className="bg-[#1a1a1a] rounded-xl h-40 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(room => (
              <div key={room.id} className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-xl p-5 hover:border-[rgba(201,169,110,0.3)] transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-white font-bold text-lg">Room {room.room_number}</div>
                    <div className="text-gray-400 text-xs capitalize">{room.type} · Floor {room.floor}</div>
                  </div>
                  <span className={`text-xs px-2.5 py-1 rounded-full border capitalize ${STATUS_COLORS[room.status]}`}>{room.status}</span>
                </div>
                <div className="text-[#C9A96E] font-bold mb-3">₦{Number(room.price_per_night).toLocaleString()}<span className="text-gray-500 font-normal text-xs">/night</span></div>
                <div className="flex items-center gap-2 mb-4">
                  <span className="text-gray-500 text-xs">👥 Max {room.max_occupancy}</span>
                  {room.description && <span className="text-gray-600 text-xs truncate">{room.description}</span>}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(room)} className="flex-1 bg-[rgba(201,169,110,0.1)] border border-[rgba(201,169,110,0.2)] text-[#C9A96E] py-2 rounded-lg text-xs font-medium hover:bg-[rgba(201,169,110,0.2)] transition-all">Edit</button>
                  <select value={room.status} onChange={e => handleStatusChange(room.id, e.target.value)}
                    className="flex-1 bg-[#2c2c2c] border border-[rgba(255,255,255,0.07)] text-gray-300 rounded-lg px-2 py-2 text-xs focus:outline-none">
                    {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                  </select>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.2)] rounded-2xl p-7 w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-white">{editRoom ? 'Edit Room' : 'Add New Room'}</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white text-xl">✕</button>
              </div>
              <form onSubmit={handleSave} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-400 text-xs block mb-1">Room Number *</label>
                    <input required value={form.room_number} onChange={e => setForm(f => ({ ...f, room_number: e.target.value }))}
                      className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E]" />
                  </div>
                  <div>
                    <label className="text-gray-400 text-xs block mb-1">Floor</label>
                    <input type="number" min={1} value={form.floor} onChange={e => setForm(f => ({ ...f, floor: +e.target.value }))}
                      className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E]" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-400 text-xs block mb-1">Type</label>
                    <select value={form.type} onChange={e => setForm(f => ({ ...f, type: e.target.value }))}
                      className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none">
                      {TYPES.map(t => <option key={t} value={t} className="capitalize">{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-400 text-xs block mb-1">Status</label>
                    <select value={form.status} onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
                      className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none">
                      {STATUSES.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-400 text-xs block mb-1">Price / Night (₦) *</label>
                    <input required type="number" min={0} value={form.price_per_night} onChange={e => setForm(f => ({ ...f, price_per_night: e.target.value }))}
                      className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E]" />
                  </div>
                  <div>
                    <label className="text-gray-400 text-xs block mb-1">Max Occupancy</label>
                    <input type="number" min={1} value={form.max_occupancy} onChange={e => setForm(f => ({ ...f, max_occupancy: +e.target.value }))}
                      className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E]" />
                  </div>
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Description</label>
                  <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))} rows={2}
                    className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E] resize-none" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 border border-gray-700 text-gray-400 py-2.5 rounded-xl text-sm hover:border-gray-500">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 bg-[#C9A96E] text-[#1a1a1a] font-bold py-2.5 rounded-xl text-sm hover:bg-[#E8D5A3] disabled:opacity-50">
                    {saving ? 'Saving…' : (editRoom ? 'Update' : 'Create')}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
