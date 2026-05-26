'use client';
import { useState, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { posApi } from '@/lib/api';
import { toast } from 'sonner';

const MENU_ITEMS = [
  { id: 1, name: 'Club Sandwich', category: 'Food', price: 4500, icon: '🥪' },
  { id: 2, name: 'Jollof Rice & Chicken', category: 'Food', price: 5500, icon: '🍛' },
  { id: 3, name: 'Grilled Fish', category: 'Food', price: 7500, icon: '🐟' },
  { id: 4, name: 'Pasta Carbonara', category: 'Food', price: 6000, icon: '🍝' },
  { id: 5, name: 'Bottled Water', category: 'Drinks', price: 500, icon: '💧' },
  { id: 6, name: 'Fresh Juice', category: 'Drinks', price: 2000, icon: '🥤' },
  { id: 7, name: 'Cocktail', category: 'Bar', price: 8000, icon: '🍹' },
  { id: 8, name: 'Wine (Glass)', category: 'Bar', price: 6500, icon: '🍷' },
  { id: 9, name: 'Ice Cream', category: 'Dessert', price: 2500, icon: '🍨' },
  { id: 10, name: 'Chocolate Cake', category: 'Dessert', price: 3500, icon: '🎂' },
];

type CartItem = { id: number; name: string; price: number; qty: number; icon: string };

export default function StaffPOSPage() {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [roomNumber, setRoomNumber] = useState('');
  const [guestName, setGuestName] = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [processing, setProcessing] = useState(false);
  const [orders, setOrders] = useState<any[]>([]);

  useEffect(() => {
    posApi.getAll({ limit: 10 })
      .then(r => setOrders(r.data.data || []))
      .catch(() => {});
  }, []);

  const cats = ['All', ...Array.from(new Set(MENU_ITEMS.map(m => m.category)))];
  const filtered = catFilter === 'All' ? MENU_ITEMS : MENU_ITEMS.filter(m => m.category === catFilter);

  function addToCart(item: typeof MENU_ITEMS[0]) {
    setCart(prev => {
      const existing = prev.find(c => c.id === item.id);
      if (existing) return prev.map(c => c.id === item.id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { ...item, qty: 1 }];
    });
  }

  function removeFromCart(id: number) {
    setCart(prev => {
      const item = prev.find(c => c.id === id);
      if (!item) return prev;
      if (item.qty === 1) return prev.filter(c => c.id !== id);
      return prev.map(c => c.id === id ? { ...c, qty: c.qty - 1 } : c);
    });
  }

  const subtotal = cart.reduce((sum, c) => sum + c.price * c.qty, 0);
  const tax = Math.round(subtotal * 0.075);
  const total = subtotal + tax;

  async function handleOrder() {
    if (!roomNumber) { toast.error('Room number required'); return; }
    if (cart.length === 0) { toast.error('Cart is empty'); return; }
    setProcessing(true);
    try {
      await posApi.create({
        room_number: roomNumber, guest_name: guestName,
        category: 'room_service',
        items: cart.map(c => ({ name: c.name, qty: c.qty, price: c.price })),
        subtotal, tax, total,
      });
      toast.success(`Order placed for Room ${roomNumber}!`);
      setCart([]); setRoomNumber(''); setGuestName('');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Order failed');
    } finally { setProcessing(false); }
  }

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto">
        <div className="mb-6">
          <h1 className="text-2xl font-bold text-white">POS Terminal</h1>
          <p className="text-gray-400 text-sm mt-1">Process room service and dining orders</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Menu */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex gap-2 flex-wrap">
              {cats.map(c => (
                <button key={c} onClick={() => setCatFilter(c)}
                  className={`px-4 py-1.5 rounded-full text-sm transition-all ${catFilter === c ? 'bg-[#C9A96E] text-[#1a1a1a]' : 'bg-[#2c2c2c] text-gray-400 hover:text-white'}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {filtered.map(item => {
                const inCart = cart.find(c => c.id === item.id);
                return (
                  <button key={item.id} onClick={() => addToCart(item)}
                    className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-xl p-4 text-left hover:border-[rgba(201,169,110,0.3)] transition-all group">
                    <div className="text-3xl mb-2">{item.icon}</div>
                    <div className="text-white text-sm font-medium group-hover:text-[#C9A96E] transition-colors">{item.name}</div>
                    <div className="text-gray-400 text-xs mt-0.5">{item.category}</div>
                    <div className="flex items-center justify-between mt-2">
                      <span className="text-[#C9A96E] font-bold text-sm">₦{item.price.toLocaleString()}</span>
                      {inCart && <span className="bg-[#C9A96E] text-[#1a1a1a] text-xs px-2 py-0.5 rounded-full font-bold">×{inCart.qty}</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cart */}
          <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.15)] rounded-2xl p-5 h-fit sticky top-6">
            <h2 className="text-white font-semibold mb-4">Order Summary</h2>
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div>
                <label className="text-gray-400 text-xs block mb-1">Room No. *</label>
                <input value={roomNumber} onChange={e => setRoomNumber(e.target.value)} placeholder="101"
                  className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#C9A96E]" />
              </div>
              <div>
                <label className="text-gray-400 text-xs block mb-1">Guest Name</label>
                <input value={guestName} onChange={e => setGuestName(e.target.value)} placeholder="Optional"
                  className="w-full bg-[#2c2c2c] border border-[rgba(201,169,110,0.2)] text-white rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[#C9A96E]" />
              </div>
            </div>
            {cart.length === 0 ? (
              <div className="text-center py-8 text-gray-500 text-sm">Cart is empty.<br />Tap items to add.</div>
            ) : (
              <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                {cart.map(item => (
                  <div key={item.id} className="flex items-center gap-2 text-sm">
                    <span>{item.icon}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-white truncate">{item.name}</div>
                      <div className="text-gray-500 text-xs">₦{(item.price * item.qty).toLocaleString()}</div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => removeFromCart(item.id)} className="w-6 h-6 bg-[#2c2c2c] rounded text-white text-xs hover:bg-[#3a3a3a]">−</button>
                      <span className="text-white text-xs w-4 text-center">{item.qty}</span>
                      <button onClick={() => addToCart(MENU_ITEMS.find(m => m.id === item.id)!)} className="w-6 h-6 bg-[#2c2c2c] rounded text-white text-xs hover:bg-[#3a3a3a]">+</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="border-t border-[rgba(255,255,255,0.06)] pt-3 space-y-1.5 text-sm mb-4">
              <div className="flex justify-between text-gray-400"><span>Subtotal</span><span>₦{subtotal.toLocaleString()}</span></div>
              <div className="flex justify-between text-gray-400"><span>VAT (7.5%)</span><span>₦{tax.toLocaleString()}</span></div>
              <div className="flex justify-between text-white font-bold text-base"><span>Total</span><span className="text-[#C9A96E]">₦{total.toLocaleString()}</span></div>
            </div>
            <button onClick={handleOrder} disabled={processing || cart.length === 0}
              className="w-full bg-[#C9A96E] text-[#1a1a1a] font-bold py-3.5 rounded-xl hover:bg-[#E8D5A3] disabled:opacity-50 transition-all">
              {processing ? 'Placing Order…' : 'Place Order'}
            </button>
            {cart.length > 0 && (
              <button onClick={() => setCart([])} className="w-full mt-2 text-gray-500 text-xs hover:text-red-400 transition-colors">Clear Cart</button>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
