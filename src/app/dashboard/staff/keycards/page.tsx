'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { keyCardsApi } from '@/lib/api';
import { toast } from 'sonner';

const STATUS_COLORS: Record<string, string> = {
  active: 'bg-green-500/20 text-green-400 border-green-500/30',
  inactive: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  lost: 'bg-red-500/20 text-red-400 border-red-500/30',
  expired: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
};

export default function StaffKeycardsPage() {
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [validating, setValidating] = useState(false);
  const [cardUid, setCardUid] = useState('');
  const [roomNum, setRoomNum] = useState('');
  const [validResult, setValidResult] = useState<any>(null);

  useEffect(() => {
    keyCardsApi.getAll()
      .then(r => setCards(r.data.keycards || r.data.data || []))
      .catch(() => setCards([]))
      .finally(() => setLoading(false));
  }, []);

  async function handleValidate(e: React.FormEvent) {
    e.preventDefault(); setValidating(true); setValidResult(null);
    try {
      const res = await keyCardsApi.validate({ card_uid: cardUid, room_number: roomNum });
      setValidResult(res.data);
      toast[res.data.result === 'granted' ? 'success' : 'error'](res.data.message || res.data.result);
    } catch (err: any) {
      setValidResult({ result: 'denied', message: err.response?.data?.message || 'Validation failed' });
      toast.error('Access denied');
    } finally { setValidating(false); }
  }

  return (
    <DashboardLayout>
      <div className="p-6 max-w-5xl mx-auto space-y-8">
        <div>
          <h1 className="text-2xl font-bold text-white">Key Card Management</h1>
          <p className="text-gray-400 text-sm mt-1">Validate and manage room key cards</p>
        </div>

        {/* Validator */}
        <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.2)] rounded-2xl p-6">
          <h2 className="text-base font-semibold text-white mb-4">🔑 Validate Key Card Access</h2>
          <form onSubmit={handleValidate} className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-40">
              <label className="text-gray-400 text-xs block mb-1.5">Card UID</label>
              <input required value={cardUid} onChange={e => setCardUid(e.target.value)}
                placeholder="e.g. CARD-GUEST-101"
                className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E] placeholder-gray-500" />
            </div>
            <div className="flex-1 min-w-32">
              <label className="text-gray-400 text-xs block mb-1.5">Room Number</label>
              <input required value={roomNum} onChange={e => setRoomNum(e.target.value)}
                placeholder="e.g. 101"
                className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E] placeholder-gray-500" />
            </div>
            <button type="submit" disabled={validating}
              className="bg-[#C9A96E] text-[#1a1a1a] px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-[#E8D5A3] disabled:opacity-50 transition-all">
              {validating ? 'Checking…' : 'Validate'}
            </button>
          </form>
          {validResult && (
            <div className={`mt-4 p-4 rounded-xl border flex items-center gap-3 ${validResult.result === 'granted' ? 'bg-green-900/20 border-green-500/30' : 'bg-red-900/20 border-red-500/30'}`}>
              <span className="text-3xl">{validResult.result === 'granted' ? '✅' : '❌'}</span>
              <div>
                <div className={`font-semibold capitalize ${validResult.result === 'granted' ? 'text-green-400' : 'text-red-400'}`}>
                  Access {validResult.result}
                </div>
                <div className="text-gray-400 text-sm">{validResult.message}</div>
              </div>
            </div>
          )}
        </div>

        {/* Key Cards List */}
        <div>
          <h2 className="text-base font-semibold text-white mb-4">All Key Cards ({cards.length})</h2>
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Array(4).fill(0).map((_, i) => <div key={i} className="bg-[#1a1a1a] rounded-xl h-32 animate-pulse" />)}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {cards.map(card => (
                <div key={card.id} className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-xl p-5 hover:border-[rgba(201,169,110,0.3)] transition-all">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="text-white font-mono font-bold text-sm">{card.card_uid}</div>
                      <div className="text-gray-400 text-xs capitalize mt-0.5">{card.type} card</div>
                    </div>
                    <span className={`text-xs px-2.5 py-1 rounded-full border capitalize ${STATUS_COLORS[card.status]}`}>{card.status}</span>
                  </div>
                  <div className="text-sm text-gray-300 space-y-1">
                    {card.assigned_to && <div className="flex gap-2"><span className="text-gray-500">👤</span>{card.assigned_to}</div>}
                    {card.room_number && <div className="flex gap-2"><span className="text-gray-500">🏨</span>Room {card.room_number}</div>}
                    {card.expires_at && <div className="flex gap-2"><span className="text-gray-500">⏱️</span>Expires {card.expires_at}</div>}
                  </div>
                </div>
              ))}
            </div>
          )}
          {!loading && cards.length === 0 && (
            <div className="text-center py-16 text-gray-500"><div className="text-4xl mb-3">🔑</div><p>No key cards found</p></div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
