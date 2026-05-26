'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import Badge from '@/components/ui/Badge';
import { ShoppingCart, Plus, Minus, Trash2, CreditCard, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

const MENU_CATEGORIES = ['All', 'Food', 'Drinks', 'Snacks', 'Room Service', 'Spa'];
const MENU_ITEMS = [
  { id: '1', name: 'Club Sandwich', category: 'Food', price: 4500, emoji: '🥪' },
  { id: '2', name: 'Jollof Rice', category: 'Food', price: 3500, emoji: '🍚' },
  { id: '3', name: 'Grilled Chicken', category: 'Food', price: 6500, emoji: '🍗' },
  { id: '4', name: 'Pasta Carbonara', category: 'Food', price: 5500, emoji: '🍝' },
  { id: '5', name: 'Coca-Cola', category: 'Drinks', price: 500, emoji: '🥤' },
  { id: '6', name: 'Fresh Orange Juice', category: 'Drinks', price: 1500, emoji: '🍊' },
  { id: '7', name: 'Bottled Water', category: 'Drinks', price: 300, emoji: '💧' },
  { id: '8', name: 'Champagne', category: 'Drinks', price: 25000, emoji: '🍾' },
  { id: '9', name: 'Pringles', category: 'Snacks', price: 2000, emoji: '🍿' },
  { id: '10', name: 'Chocolate Bar', category: 'Snacks', price: 1200, emoji: '🍫' },
  { id: '11', name: 'Breakfast in Bed', category: 'Room Service', price: 8000, emoji: '🍳' },
  { id: '12', name: 'Late Night Snacks', category: 'Room Service', price: 4000, emoji: '🌙' },
  { id: '13', name: 'Massage (60 min)', category: 'Spa', price: 15000, emoji: '💆' },
  { id: '14', name: 'Facial Treatment', category: 'Spa', price: 12000, emoji: '✨' },
];

interface CartItem { id: string; name: string; price: number; qty: number; emoji: string; }

export default function POSPage() {
  const [category, setCategory] = useState('All');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [roomNum, setRoomNum] = useState('');
  const [payMethod, setPayMethod] = useState<'cash' | 'card' | 'room'>('cash');
  const [success, setSuccess] = useState(false);
  const [processing, setProcessing] = useState(false);

  const filtered = category === 'All' ? MENU_ITEMS : MENU_ITEMS.filter((i) => i.category === category);

  const addToCart = (item: (typeof MENU_ITEMS)[0]) => {
    setCart((c) => {
      const existing = c.find((x) => x.id === item.id);
      if (existing) return c.map((x) => x.id === item.id ? { ...x, qty: x.qty + 1 } : x);
      return [...c, { ...item, qty: 1 }];
    });
  };

  const updateQty = (id: string, delta: number) => {
    setCart((c) => c.map((x) => x.id === id ? { ...x, qty: Math.max(0, x.qty + delta) } : x).filter((x) => x.qty > 0));
  };

  const subtotal = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const tax = Math.round(subtotal * 0.075);
  const total = subtotal + tax;

  const handleCheckout = async () => {
    if (cart.length === 0) { toast.error('Cart is empty'); return; }
    if (payMethod === 'room' && !roomNum) { toast.error('Enter room number for room charge'); return; }
    setProcessing(true);
    await new Promise((r) => setTimeout(r, 1500));
    setProcessing(false);
    setSuccess(true);
    setCart([]);
    setRoomNum('');
    setTimeout(() => setSuccess(false), 3000);
    toast.success(`Order processed — ₦${total.toLocaleString()} charged`);
  };

  return (
    <DashboardLayout>
      <div className="space-y-4">
        <h1 className="text-2xl font-bold text-white">Point of Sale</h1>

        {success && (
          <div className="bg-green-900/30 border border-green-700/40 rounded-xl p-4 flex items-center gap-3">
            <CheckCircle size={20} className="text-green-400 shrink-0" />
            <p className="text-green-400 font-medium">Order successfully processed!</p>
          </div>
        )}

        <div className="flex gap-5 flex-col lg:flex-row">
          {/* Left: Menu */}
          <div className="flex-1">
            {/* Category Filter */}
            <div className="flex gap-2 flex-wrap mb-4">
              {MENU_CATEGORIES.map((c) => (
                <button key={c} onClick={() => setCategory(c)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${category === c ? 'bg-amber-600 text-white' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
                  {c}
                </button>
              ))}
            </div>

            {/* Items Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {filtered.map((item) => {
                const inCart = cart.find((c) => c.id === item.id);
                return (
                  <button
                    key={item.id}
                    onClick={() => addToCart(item)}
                    className="bg-gray-900 border border-gray-700 hover:border-amber-600/50 rounded-xl p-4 text-left transition-all relative group"
                  >
                    <div className="text-3xl mb-2">{item.emoji}</div>
                    <p className="text-white text-sm font-medium leading-tight">{item.name}</p>
                    <p className="text-amber-400 text-sm font-bold mt-1">₦{item.price.toLocaleString()}</p>
                    {inCart && (
                      <div className="absolute top-2 right-2 w-5 h-5 bg-amber-600 rounded-full flex items-center justify-center text-xs text-white font-bold">
                        {inCart.qty}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Cart */}
          <div className="lg:w-72 shrink-0">
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-5 sticky top-6">
              <div className="flex items-center gap-2 mb-4">
                <ShoppingCart size={18} className="text-amber-400" />
                <h3 className="text-white font-semibold">Order ({cart.length} items)</h3>
              </div>

              {cart.length === 0 ? (
                <div className="text-center py-8 text-gray-500 text-sm">
                  <ShoppingCart size={32} className="mx-auto mb-2 opacity-30" />
                  <p>No items in cart</p>
                </div>
              ) : (
                <>
                  <div className="space-y-2 mb-4 max-h-56 overflow-y-auto">
                    {cart.map((item) => (
                      <div key={item.id} className="flex items-center gap-2 text-sm">
                        <span className="text-lg">{item.emoji}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-xs font-medium truncate">{item.name}</p>
                          <p className="text-amber-400 text-xs">₦{(item.price * item.qty).toLocaleString()}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          <button onClick={() => updateQty(item.id, -1)} className="w-5 h-5 flex items-center justify-center bg-gray-700 hover:bg-gray-600 rounded text-white text-xs"><Minus size={10} /></button>
                          <span className="text-white text-xs w-4 text-center">{item.qty}</span>
                          <button onClick={() => updateQty(item.id, 1)} className="w-5 h-5 flex items-center justify-center bg-gray-700 hover:bg-gray-600 rounded text-white text-xs"><Plus size={10} /></button>
                          <button onClick={() => setCart((c) => c.filter((x) => x.id !== item.id))} className="w-5 h-5 flex items-center justify-center text-gray-500 hover:text-red-400 ml-0.5"><Trash2 size={10} /></button>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Totals */}
                  <div className="border-t border-gray-700 pt-3 space-y-1.5 text-sm mb-4">
                    <div className="flex justify-between text-gray-400"><span>Subtotal</span><span>₦{subtotal.toLocaleString()}</span></div>
                    <div className="flex justify-between text-gray-400"><span>Tax (7.5%)</span><span>₦{tax.toLocaleString()}</span></div>
                    <div className="flex justify-between text-white font-bold text-base"><span>Total</span><span className="text-amber-400">₦{total.toLocaleString()}</span></div>
                  </div>

                  {/* Payment */}
                  <div className="mb-3">
                    <p className="text-gray-400 text-xs mb-1.5">Payment Method</p>
                    <div className="flex gap-1.5">
                      {(['cash', 'card', 'room'] as const).map((m) => (
                        <button key={m} onClick={() => setPayMethod(m)} className={`flex-1 py-1.5 rounded-lg text-xs font-medium capitalize transition-colors border ${payMethod === m ? 'bg-amber-600 border-amber-600 text-white' : 'border-gray-600 text-gray-400'}`}>
                          {m === 'room' ? 'Room' : m}
                        </button>
                      ))}
                    </div>
                  </div>

                  {payMethod === 'room' && (
                    <input
                      placeholder="Room number"
                      value={roomNum}
                      onChange={(e) => setRoomNum(e.target.value)}
                      className="w-full mb-3 bg-gray-800 border border-gray-600 rounded-lg px-3 py-2 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                    />
                  )}

                  <button
                    onClick={handleCheckout}
                    disabled={processing}
                    className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {processing ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <CreditCard size={15} />}
                    {processing ? 'Processing…' : `Charge ₦${total.toLocaleString()}`}
                  </button>

                  <button onClick={() => setCart([])} className="w-full mt-2 py-1.5 text-xs text-gray-500 hover:text-red-400 transition-colors">
                    Clear Cart
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
