'use client';
import { useState, useEffect } from 'react';
import { housekeepingApi } from '@/lib/api';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { toast } from 'sonner';

const STATUS_COLORS: Record<string, string> = {
  pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
  in_progress: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  completed: 'bg-green-500/20 text-green-400 border-green-500/30',
  skipped: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
};
const PRIORITY_COLORS: Record<string, string> = {
  low: 'text-gray-400', normal: 'text-blue-400', high: 'text-orange-400', urgent: 'text-red-400',
};

export default function AdminHousekeepingPage() {
  const [tasks, setTasks] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ room_number: '', task_type: 'cleaning', priority: 'normal', assigned_name: '', notes: '' });
  const [saving, setSaving] = useState(false);

  const load = () => {
    setLoading(true);
    Promise.all([housekeepingApi.getAll(), housekeepingApi.getStats()])
      .then(([t, s]) => { setTasks(t.data.tasks || t.data.data || []); setStats(s.data.stats || s.data.data || {}); })
      .catch(() => setTasks([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const filtered = filter === 'all' ? tasks : tasks.filter(t => t.status === filter);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault(); setSaving(true);
    try {
      await housekeepingApi.create(form);
      toast.success('Task created'); setShowModal(false);
      setForm({ room_number: '', task_type: 'cleaning', priority: 'normal', assigned_name: '', notes: '' });
      load();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed'); }
    finally { setSaving(false); }
  }

  async function updateStatus(id: number, status: string) {
    try {
      await housekeepingApi.update(id, { status });
      toast.success('Status updated');
      setTasks(prev => prev.map(t => t.id === id ? { ...t, status } : t));
    } catch { toast.error('Update failed'); }
  }

  const STATUSES = ['pending', 'in_progress', 'completed', 'skipped'];

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">Housekeeping</h1>
            <p className="text-gray-400 text-sm mt-1">Manage cleaning and maintenance tasks</p>
          </div>
          <button onClick={() => setShowModal(true)}
            className="bg-[#C9A96E] text-[#1a1a1a] px-5 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#E8D5A3] transition-all">
            + New Task
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {STATUSES.map(s => (
            <div key={s} className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-xl p-4">
              <div className="text-2xl font-bold text-white">{tasks.filter(t => t.status === s).length}</div>
              <div className={`text-xs capitalize mt-1 px-2 py-0.5 rounded-full border w-fit ${STATUS_COLORS[s]}`}>{s.replace('_', ' ')}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setFilter('all')} className={`px-4 py-1.5 rounded-full text-sm transition-all ${filter === 'all' ? 'bg-[#C9A96E] text-[#1a1a1a]' : 'bg-[#2c2c2c] text-gray-400'}`}>All ({tasks.length})</button>
          {STATUSES.map(s => (
            <button key={s} onClick={() => setFilter(s)} className={`px-4 py-1.5 rounded-full text-sm capitalize transition-all ${filter === s ? 'bg-[#C9A96E] text-[#1a1a1a]' : 'bg-[#2c2c2c] text-gray-400'}`}>{s.replace('_', ' ')}</button>
          ))}
        </div>

        {/* Task Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(6).fill(0).map((_, i) => <div key={i} className="bg-[#1a1a1a] rounded-xl h-32 animate-pulse" />)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(task => (
              <div key={task.id} className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-xl p-5 hover:border-[rgba(201,169,110,0.3)] transition-all">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="text-white font-semibold">Room {task.room_number}</div>
                    <div className="text-gray-400 text-xs capitalize mt-0.5">{task.task_type}</div>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full border capitalize ${STATUS_COLORS[task.status]}`}>{task.status.replace('_', ' ')}</span>
                </div>
                <div className="flex items-center gap-3 text-xs mb-3">
                  <span className={`font-medium capitalize ${PRIORITY_COLORS[task.priority]}`}>● {task.priority}</span>
                  {task.assigned_name && <span className="text-gray-500">👤 {task.assigned_name}</span>}
                </div>
                {task.notes && <p className="text-gray-500 text-xs mb-3">{task.notes}</p>}
                <select value={task.status} onChange={e => updateStatus(task.id, e.target.value)}
                  className="w-full bg-[#2c2c2c] border border-[rgba(255,255,255,0.07)] text-gray-300 rounded-lg px-3 py-2 text-xs focus:outline-none">
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
                </select>
              </div>
            ))}
          </div>
        )}
        {!loading && filtered.length === 0 && (
          <div className="text-center py-16 text-gray-500"><div className="text-4xl mb-3">🧹</div><p>No tasks found</p></div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.2)] rounded-2xl p-7 w-full max-w-md">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-bold text-white">New Housekeeping Task</h2>
                <button onClick={() => setShowModal(false)} className="text-gray-500 hover:text-white text-xl">✕</button>
              </div>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Room Number *</label>
                  <input required value={form.room_number} onChange={e => setForm(f => ({ ...f, room_number: e.target.value }))}
                    placeholder="e.g. 101"
                    className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E]" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-gray-400 text-xs block mb-1">Task Type</label>
                    <select value={form.task_type} onChange={e => setForm(f => ({ ...f, task_type: e.target.value }))}
                      className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none">
                      {['cleaning', 'inspection', 'maintenance', 'turndown'].map(t => <option key={t} value={t}>{t}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-gray-400 text-xs block mb-1">Priority</label>
                    <select value={form.priority} onChange={e => setForm(f => ({ ...f, priority: e.target.value }))}
                      className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none">
                      {['low', 'normal', 'high', 'urgent'].map(p => <option key={p} value={p}>{p}</option>)}
                    </select>
                  </div>
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Assign To</label>
                  <input value={form.assigned_name} onChange={e => setForm(f => ({ ...f, assigned_name: e.target.value }))}
                    placeholder="Staff name"
                    className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E]" />
                </div>
                <div>
                  <label className="text-gray-400 text-xs block mb-1">Notes</label>
                  <textarea value={form.notes} onChange={e => setForm(f => ({ ...f, notes: e.target.value }))} rows={2}
                    className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E] resize-none" />
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 border border-gray-700 text-gray-400 py-2.5 rounded-xl text-sm">Cancel</button>
                  <button type="submit" disabled={saving} className="flex-1 bg-[#C9A96E] text-[#1a1a1a] font-bold py-2.5 rounded-xl text-sm disabled:opacity-50">
                    {saving ? 'Creating…' : 'Create Task'}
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
