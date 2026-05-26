'use client';
import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { CreditCard, Shield, CheckCircle, AlertCircle, ArrowLeft, Lock } from 'lucide-react';
import { toast } from 'sonner';

function PaymentForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [step, setStep] = useState<'details' | 'processing' | 'success' | 'failed'>('details');
  const [method, setMethod] = useState<'card' | 'transfer' | 'ussd'>('card');
  const [loading, setLoading] = useState(false);

  const amount = searchParams.get('amount') || '0';
  const reference = searchParams.get('ref') || `PAY-${Date.now()}`;
  const description = searchParams.get('desc') || 'Hotel Payment';

  const [form, setForm] = useState({
    cardNumber: '',
    expiry: '',
    cvv: '',
    cardName: '',
  });

  const formatCard = (v: string) =>
    v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();

  const formatExpiry = (v: string) => {
    const digits = v.replace(/\D/g, '').slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  };

  const handlePay = async () => {
    setLoading(true);
    setStep('processing');
    await new Promise((r) => setTimeout(r, 2500));
    const ok = Math.random() > 0.1;
    setStep(ok ? 'success' : 'failed');
    setLoading(false);
  };

  if (step === 'processing') {
    return (
      <div className="text-center py-16">
        <div className="w-16 h-16 border-4 border-amber-600 border-t-transparent rounded-full animate-spin mx-auto mb-6" />
        <h2 className="text-xl font-semibold text-white mb-2">Processing Payment</h2>
        <p className="text-gray-400">Please do not close this page…</p>
      </div>
    );
  }

  if (step === 'success') {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-green-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} className="text-green-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Payment Successful!</h2>
        <p className="text-gray-400 mb-1">Amount: <span className="text-white font-semibold">₦{Number(amount).toLocaleString()}</span></p>
        <p className="text-gray-500 text-sm mb-8">Reference: {reference}</p>
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => router.push('/dashboard/guest')} className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors">
            Go to Dashboard
          </button>
          <button onClick={() => router.push('/')} className="px-5 py-2 border border-gray-600 text-gray-300 hover:border-amber-600 hover:text-amber-400 rounded-lg text-sm transition-colors">
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  if (step === 'failed') {
    return (
      <div className="text-center py-16">
        <div className="w-20 h-20 bg-red-900/40 rounded-full flex items-center justify-center mx-auto mb-6">
          <AlertCircle size={40} className="text-red-400" />
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Payment Failed</h2>
        <p className="text-gray-400 mb-8">Your payment could not be processed. Please try again.</p>
        <div className="flex items-center justify-center gap-3">
          <button onClick={() => setStep('details')} className="px-5 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors">
            Try Again
          </button>
          <button onClick={() => router.back()} className="px-5 py-2 border border-gray-600 text-gray-300 hover:border-amber-600 hover:text-amber-400 rounded-lg text-sm transition-colors">
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Left: Payment Form */}
      <div className="flex-1">
        {/* Payment Methods */}
        <div className="flex gap-3 mb-6">
          {(['card', 'transfer', 'ussd'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium capitalize transition-colors border ${
                method === m
                  ? 'bg-amber-600 border-amber-600 text-white'
                  : 'border-gray-600 text-gray-400 hover:border-gray-500'
              }`}
            >
              {m === 'card' ? 'Card' : m === 'transfer' ? 'Bank Transfer' : 'USSD'}
            </button>
          ))}
        </div>

        {method === 'card' && (
          <div className="space-y-4">
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Card Number</label>
              <div className="relative">
                <CreditCard size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg pl-9 pr-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="0000 0000 0000 0000"
                  value={form.cardNumber}
                  onChange={(e) => setForm((f) => ({ ...f, cardNumber: formatCard(e.target.value) }))}
                  maxLength={19}
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">Expiry</label>
                <input
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="MM/YY"
                  value={form.expiry}
                  onChange={(e) => setForm((f) => ({ ...f, expiry: formatExpiry(e.target.value) }))}
                  maxLength={5}
                />
              </div>
              <div>
                <label className="text-sm text-gray-400 mb-1.5 block">CVV</label>
                <input
                  className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                  placeholder="000"
                  type="password"
                  value={form.cvv}
                  onChange={(e) => setForm((f) => ({ ...f, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) }))}
                  maxLength={4}
                />
              </div>
            </div>
            <div>
              <label className="text-sm text-gray-400 mb-1.5 block">Cardholder Name</label>
              <input
                className="w-full bg-gray-800 border border-gray-600 rounded-lg px-4 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
                placeholder="As it appears on card"
                value={form.cardName}
                onChange={(e) => setForm((f) => ({ ...f, cardName: e.target.value }))}
              />
            </div>
          </div>
        )}

        {method === 'transfer' && (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 space-y-3">
            <h3 className="text-white font-medium">Bank Transfer Details</h3>
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-gray-500">Bank</p><p className="text-white font-medium">Guaranty Trust Bank</p></div>
              <div><p className="text-gray-500">Account Number</p><p className="text-white font-medium">0123456789</p></div>
              <div><p className="text-gray-500">Account Name</p><p className="text-white font-medium">The Hotelier Ltd</p></div>
              <div><p className="text-gray-500">Amount</p><p className="text-amber-400 font-bold">₦{Number(amount).toLocaleString()}</p></div>
            </div>
            <div className="bg-amber-900/30 border border-amber-700/40 rounded-lg p-3 text-sm text-amber-300">
              Use <span className="font-mono font-bold">{reference}</span> as payment reference
            </div>
          </div>
        )}

        {method === 'ussd' && (
          <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 space-y-4">
            <h3 className="text-white font-medium">USSD Payment</h3>
            <p className="text-gray-400 text-sm">Dial the code below on your phone to complete payment:</p>
            <div className="bg-gray-900 rounded-lg p-4 text-center">
              <p className="text-2xl font-mono font-bold text-amber-400">*737*000*{amount}#</p>
              <p className="text-gray-500 text-xs mt-1">(GTBank USSD)</p>
            </div>
            <div className="space-y-1.5 text-sm text-gray-400">
              <p>1. Dial the code above</p>
              <p>2. Select &quot;Pay Bills&quot;</p>
              <p>3. Enter reference: <span className="text-white font-mono">{reference}</span></p>
              <p>4. Confirm payment</p>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2 mt-5 text-gray-500 text-xs">
          <Lock size={12} />
          <span>Your payment is secured with 256-bit SSL encryption</span>
        </div>
      </div>

      {/* Right: Order Summary */}
      <div className="lg:w-72 shrink-0">
        <div className="bg-gray-800 border border-gray-700 rounded-xl p-5 sticky top-6">
          <h3 className="text-white font-semibold mb-4">Order Summary</h3>
          <div className="space-y-3 text-sm mb-4">
            <div className="flex justify-between text-gray-300">
              <span>{description}</span>
              <span>₦{Number(amount).toLocaleString()}</span>
            </div>
            <div className="flex justify-between text-gray-400">
              <span>Processing Fee</span>
              <span>₦0</span>
            </div>
            <div className="border-t border-gray-700 pt-3 flex justify-between font-semibold text-white text-base">
              <span>Total</span>
              <span className="text-amber-400">₦{Number(amount).toLocaleString()}</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-gray-500 mb-5">
            <Shield size={12} className="text-green-400 shrink-0" />
            <span>Payments processed securely. Refundable within 24hrs.</span>
          </div>
          <button
            onClick={handlePay}
            disabled={loading}
            className="w-full py-3 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
          >
            <Lock size={16} />
            Pay ₦{Number(amount).toLocaleString()}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function PaymentPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex items-center gap-3 mb-8">
          <button onClick={() => window.history.back()} className="p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-lg transition-colors">
            <ArrowLeft size={20} />
          </button>
          <div>
            <h1 className="text-xl font-bold text-white">Secure Checkout</h1>
            <p className="text-gray-400 text-sm">Complete your payment</p>
          </div>
        </div>
        <div className="bg-gray-900 border border-gray-700 rounded-2xl p-6 sm:p-8">
          <Suspense fallback={<div className="py-16 text-center text-gray-400">Loading payment…</div>}>
            <PaymentForm />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
