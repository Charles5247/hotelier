'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import KpiCard from '@/components/ui/KpiCard';
import { keyCardsApi, accessLogsApi } from '@/lib/api';
import { statusColor, formatDateTime } from '@/lib/utils';
import { toast } from 'sonner';

type Tab = 'cards' | 'logs' | 'issue' | 'validate';

export default function KeyCardsPage() {
  const [tab, setTab] = useState<Tab>('cards');
  const [cards, setCards] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);
  const [stats, setStats] = useState<any>({});
  const [loading, setLoading] = useState(true);

  // Issue form
  const [issueForm, setIssueForm] = useState({ type: 'guest', assigned_to: '', room_number: '', expires_at: '' });

  // Validate form
  const [validateForm, setValidateForm] = useState({ card_uid: '', room_number: '', action: 'entry' });
  const [validateResult, setValidateResult] = useState<any>(null);

  // Override form
  const [overrideForm, setOverrideForm] = useState({ master_card_uid: '', room_number: '', reason: '' });

  useEffect(() => {
    fetchAll();
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [cardsRes, logsRes, statsRes] = await Promise.all([
        keyCardsApi.getAll(),
        accessLogsApi.getAll(),
        keyCardsApi.getStats(),
      ]);
      setCards(cardsRes.data.keycards || cardsRes.data.data || []);
      setLogs(logsRes.data.logs || logsRes.data.data || []);
      setStats(statsRes.data.stats || statsRes.data || {});
    } catch { toast.error('Failed to load key card data'); }
    finally { setLoading(false); }
  }

  async function handleIssue(e: React.FormEvent) {
    e.preventDefault();
    try {
      await keyCardsApi.create(issueForm);
      toast.success('Key card issued successfully');
      setIssueForm({ type: 'guest', assigned_to: '', room_number: '', expires_at: '' });
      fetchAll(); setTab('cards');
    } catch (err: any) { toast.error(err.response?.data?.message || 'Failed to issue key card'); }
  }

  async function handleValidate(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await keyCardsApi.validate(validateForm);
      setValidateResult(res.data);
    } catch (err: any) { toast.error('Validation failed'); }
  }

  async function handleOverride(e: React.FormEvent) {
    e.preventDefault();
    try {
      const res = await keyCardsApi.override(overrideForm);
      setValidateResult({ result: res.data.result, reason: res.data.reason, is_override: true });
      toast.success('Admin override granted');
      fetchAll();
    } catch (err: any) { toast.error(err.response?.data?.message || 'Override failed'); }
  }

  async function deactivateCard(id: number) {
    try {
      await keyCardsApi.update(id, { status: 'inactive' });
      toast.success('Card deactivated');
      fetchAll();
    } catch { toast.error('Failed to deactivate card'); }
  }

  async function reportLost(id: number) {
    try {
      await keyCardsApi.update(id, { status: 'lost' });
      toast.warning('Card marked as lost');
      fetchAll();
    } catch { toast.error('Failed to update card'); }
  }

  const TABS: { id: Tab; label: string; icon: string }[] = [
    { id: 'cards', label: 'Active Cards', icon: '🔑' },
    { id: 'logs', label: 'Access Logs', icon: '📋' },
    { id: 'issue', label: 'Issue Card', icon: '➕' },
    { id: 'validate', label: 'Validate', icon: '✅' },
  ];

  return (
    <DashboardLayout title="Key Card Access System" requiredRole={['admin', 'staff']}>
      <div className="space-y-6 fade-in">
        {/* KPIs */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard title="Active Cards" value={stats.active || 0} subtitle={`${stats.total || 0} total issued`} icon="🔑" changeType="up" />
          <KpiCard title="Lost / Inactive" value={(stats.lost || 0) + (stats.inactive || 0)} subtitle={`${stats.expired || 0} expired`} icon="⚠️" changeType={stats.lost > 0 ? 'down' : 'neutral'} color="#EF4444" />
          <KpiCard title="Denied Access" value={stats.denied || 0} subtitle="Total attempts" icon="🚫" changeType={stats.denied > 0 ? 'down' : 'up'} color="#F59E0B" />
          <KpiCard title="Admin Overrides" value={stats.overrides || 0} subtitle="All time" icon="🛡️" />
        </div>

        {/* Tabs */}
        <div className="flex gap-2 border-b border-[rgba(201,169,110,0.1)] pb-0">
          {TABS.map(t => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-all -mb-px ${
                tab === t.id ? 'border-[#C9A96E] text-[#C9A96E]' : 'border-transparent text-gray-400 hover:text-white'
              }`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {loading ? (
          <div className="text-center py-12 text-[#C9A96E] animate-pulse">Loading…</div>
        ) : (
          <>
            {/* Active Cards */}
            {tab === 'cards' && (
              <div className="bg-[#2c2c2c] rounded-xl border border-[rgba(201,169,110,0.1)] overflow-hidden">
                <table className="table-dark w-full text-sm">
                  <thead><tr>
                    <th>Card UID</th><th>Type</th><th>Status</th>
                    <th>Assigned To</th><th>Room</th><th>Expires</th><th>Actions</th>
                  </tr></thead>
                  <tbody>
                    {cards.map(c => (
                      <tr key={c.id}>
                        <td><code className="bg-[rgba(201,169,110,0.1)] text-[#C9A96E] px-2 py-0.5 rounded text-xs">{c.card_uid}</code></td>
                        <td><span className="badge bg-blue-500/20 text-blue-400 capitalize">{c.type}</span></td>
                        <td><span className={`badge ${statusColor(c.status)}`}>{c.status}</span></td>
                        <td className="text-gray-300">{c.assigned_to || '—'}</td>
                        <td className="text-gray-300">{c.room_number || (c.type === 'master' ? 'MASTER' : c.type === 'staff' ? 'ALL' : '—')}</td>
                        <td className="text-gray-400 text-xs">{c.expires_at ? new Date(c.expires_at).toLocaleDateString() : '—'}</td>
                        <td>
                          <div className="flex gap-2">
                            {c.status === 'active' && (
                              <>
                                <button onClick={() => deactivateCard(c.id)} className="text-xs text-yellow-400 hover:text-yellow-300">Deactivate</button>
                                <button onClick={() => reportLost(c.id)} className="text-xs text-red-400 hover:text-red-300">Lost</button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {cards.length === 0 && <p className="text-center py-8 text-gray-500">No key cards found. Issue one first.</p>}
              </div>
            )}

            {/* Access Logs */}
            {tab === 'logs' && (
              <div className="bg-[#2c2c2c] rounded-xl border border-[rgba(201,169,110,0.1)] overflow-hidden">
                <table className="table-dark w-full text-sm">
                  <thead><tr>
                    <th>Timestamp</th><th>Card UID</th><th>Room</th>
                    <th>Action</th><th>Result</th><th>Reason</th><th>Override</th>
                  </tr></thead>
                  <tbody>
                    {logs.map(l => (
                      <tr key={l.id}>
                        <td className="text-xs text-gray-400">{formatDateTime(l.timestamp)}</td>
                        <td><code className="text-[#C9A96E] text-xs">{l.card_uid}</code></td>
                        <td className="font-medium">{l.room_number || '—'}</td>
                        <td><span className="badge bg-purple-500/20 text-purple-400 capitalize">{l.action}</span></td>
                        <td><span className={`badge ${statusColor(l.result)}`}>{l.result}</span></td>
                        <td className="text-gray-400 text-xs max-w-xs truncate">{l.reason}</td>
                        <td>{l.is_override ? <span className="badge bg-orange-500/20 text-orange-400">Override</span> : '—'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {logs.length === 0 && <p className="text-center py-8 text-gray-500">No access logs yet.</p>}
              </div>
            )}

            {/* Issue Card */}
            {tab === 'issue' && (
              <div className="max-w-lg">
                <div className="bg-[#2c2c2c] rounded-xl border border-[rgba(201,169,110,0.1)] p-6">
                  <h3 className="text-white font-semibold text-lg mb-6">Issue New Key Card</h3>
                  <form onSubmit={handleIssue} className="space-y-4">
                    {[
                      { label: 'Card Type', field: 'type', type: 'select', options: ['guest','staff','master'] },
                      { label: 'Assigned To (name)', field: 'assigned_to', type: 'text', placeholder: 'Guest or staff name' },
                      { label: 'Room Number', field: 'room_number', type: 'text', placeholder: 'e.g. 201' },
                      { label: 'Expiry Date', field: 'expires_at', type: 'datetime-local', placeholder: '' },
                    ].map(f => (
                      <div key={f.field}>
                        <label className="text-gray-400 text-sm block mb-1.5">{f.label}</label>
                        {f.type === 'select' ? (
                          <select value={(issueForm as any)[f.field]} onChange={e => setIssueForm(prev => ({ ...prev, [f.field]: e.target.value }))}
                            className="w-full input-dark">
                            {f.options!.map(o => <option key={o} value={o} className="bg-[#3a3a3a]">{o}</option>)}
                          </select>
                        ) : (
                          <input type={f.type} value={(issueForm as any)[f.field]} onChange={e => setIssueForm(prev => ({ ...prev, [f.field]: e.target.value }))}
                            placeholder={f.placeholder} className="w-full input-dark" />
                        )}
                      </div>
                    ))}
                    <button type="submit" className="w-full btn-gold mt-2">Issue Key Card</button>
                  </form>
                </div>
              </div>
            )}

            {/* Validate */}
            {tab === 'validate' && (
              <div className="grid md:grid-cols-2 gap-6">
                {/* Validate */}
                <div className="bg-[#2c2c2c] rounded-xl border border-[rgba(201,169,110,0.1)] p-6">
                  <h3 className="text-white font-semibold text-lg mb-6">🔍 Validate Card Access</h3>
                  <form onSubmit={handleValidate} className="space-y-4">
                    {[
                      { label: 'Card UID', field: 'card_uid', placeholder: 'KC-XXXXXXXX' },
                      { label: 'Room Number', field: 'room_number', placeholder: 'e.g. 201' },
                    ].map(f => (
                      <div key={f.field}>
                        <label className="text-gray-400 text-sm block mb-1.5">{f.label}</label>
                        <input type="text" value={(validateForm as any)[f.field]} onChange={e => setValidateForm(prev => ({ ...prev, [f.field]: e.target.value }))}
                          placeholder={f.placeholder} className="w-full input-dark" required />
                      </div>
                    ))}
                    <div>
                      <label className="text-gray-400 text-sm block mb-1.5">Action</label>
                      <select value={validateForm.action} onChange={e => setValidateForm(prev => ({ ...prev, action: e.target.value }))} className="w-full input-dark">
                        <option value="entry" className="bg-[#3a3a3a]">Entry</option>
                        <option value="exit" className="bg-[#3a3a3a]">Exit</option>
                      </select>
                    </div>
                    <button type="submit" className="w-full btn-gold">Validate</button>
                  </form>
                  {validateResult && (
                    <div className={`mt-4 p-4 rounded-xl border ${validateResult.result === 'granted' ? 'bg-green-500/10 border-green-500/30 text-green-400' : 'bg-red-500/10 border-red-500/30 text-red-400'}`}>
                      <div className="font-bold text-lg">{validateResult.result === 'granted' ? '✅ ACCESS GRANTED' : '🚫 ACCESS DENIED'}</div>
                      <div className="text-sm mt-1 opacity-80">{validateResult.reason}</div>
                      {validateResult.is_override && <div className="text-xs mt-1 text-orange-400">⚡ Admin Override</div>}
                    </div>
                  )}
                </div>

                {/* Override */}
                <div className="bg-[#2c2c2c] rounded-xl border border-[rgba(201,169,110,0.1)] p-6">
                  <h3 className="text-white font-semibold text-lg mb-6">🛡️ Admin Override</h3>
                  <form onSubmit={handleOverride} className="space-y-4">
                    {[
                      { label: 'Master Card UID', field: 'master_card_uid', placeholder: 'Master card UID' },
                      { label: 'Room Number', field: 'room_number', placeholder: 'e.g. 101' },
                      { label: 'Reason', field: 'reason', placeholder: 'Guest locked out, emergency, etc.' },
                    ].map(f => (
                      <div key={f.field}>
                        <label className="text-gray-400 text-sm block mb-1.5">{f.label}</label>
                        <input type="text" value={(overrideForm as any)[f.field]} onChange={e => setOverrideForm(prev => ({ ...prev, [f.field]: e.target.value }))}
                          placeholder={f.placeholder} className="w-full input-dark" required />
                      </div>
                    ))}
                    <button type="submit" className="w-full bg-orange-500 text-white font-bold py-3 rounded-lg hover:bg-orange-400 transition-colors">
                      Grant Override Access
                    </button>
                  </form>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
