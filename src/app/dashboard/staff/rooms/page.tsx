'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { roomsApi } from '@/lib/api';
import { toast } from 'sonner';

const STATUS_COLORS: Record<string, string> = {
  available: 'bg-green-500/20 text-green-400 border-green-500/30',
  occupied: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  cleaning: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  maintenance: 'bg-red-500/20 text-red-400 border-red-500/30',
  reserved: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
};

export default function StaffRoomsPage() {
  const [rooms, setRooms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    roomsApi.getAll()
      .then(r => setRooms(r.data.data || r.data.rooms || []))
      .catch(() => setRooms([]))
      .finally(() => setLoading(false));
  }, []);

  async function quickStatus(id: number, status: string) {
    try {
      await roomsApi.update(id, { status });
      toast.success('Status updated');
      setRooms(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    } catch { toast.error('Update failed'); }
  }

  const statuses = ['available', 'occupied', 'cleaning', 'maintenance', 'reserved'];
  const filtered = filter === 'all' ? rooms : rooms.filter(r => r.status === filter);

  return (
    <DashboardLayout>
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Room Status</h1>
          <p className="text-gray-400 text-sm mt-1">View and update room availability</p>
        </div>

        {/* Stats bar */}
        <div className="grid grid-cols-5 gap-3">
          {statuses.map(s => (
            <div key={s} className={`bg-[#1a1a1a] border rounded-xl p-3 text-center cursor-pointer transition-all ${filter === s ? 'border-[#C9A96E]' : 'border-[rgba(255,255,255,0.07)]'}`} onClick={() => setFilter(filter === s ? 'all' : s)}>
              <div className="text-xl font-bold text-white">{rooms.filter(r => r.status === s).length}</div>
              <div className={`text-xs capitalize mt-1 ${STATUS_COLORS[s].split(' ')[1]}`}>{s}</div>
            </div>
          ))}
        </div>

        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('all')} className={`px-4 py-1.5 rounded-full text-sm transition-all ${filter === 'all' ? 'bg-[#C9A96E] text-[#1a1a1a]' : 'bg-[#2c2c2c] text-gray-400'}`}>All ({rooms.length})</button>
          {statuses.map(s => (
            <button key={s} onClick={() => setFilter(s)} className={`px-4 py-1.5 rounded-full text-sm capitalize transition-all ${filter === s ? 'bg-[#C9A96E] text-[#1a1a1a]' : 'bg-[#2c2c2c] text-gray-400'}`}>{s}</button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array(8).fill(0).map((_, i) => <div key={i} className="bg-[#1a1a1a] rounded-xl h-36 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {filtered.map(room => (
              <div key={room.id} className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-xl p-4 hover:border-[rgba(201,169,110,0.3)] transition-all">
                <div className="flex items-start justify-between mb-2">
                  <div className="text-white font-bold">Room {room.room_number}</div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${STATUS_COLORS[room.status]}`}>{room.status}</span>
                </div>
                <div className="text-gray-400 text-xs capitalize mb-1">{room.type} · Fl {room.floor}</div>
                <div className="text-[#C9A96E] text-xs font-semibold mb-3">₦{Number(room.price_per_night).toLocaleString()}/night</div>
                <select value={room.status} onChange={e => quickStatus(room.id, e.target.value)}
                  className="w-full bg-[#2c2c2c] border border-[rgba(255,255,255,0.07)] text-gray-300 rounded-lg px-2 py-1.5 text-xs focus:outline-none">
                  {statuses.map(s => <option key={s} value={s} className="capitalize">{s}</option>)}
                </select>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
