'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Settings, Save, Hotel, Mail, CreditCard, Shield, Bell, Database } from 'lucide-react';
import { toast } from 'sonner';

export default function AdminSettingsPage() {
  const [activeTab, setActiveTab] = useState('general');
  const [saving, setSaving] = useState(false);

  const [general, setGeneral] = useState({
    hotelName: 'The Hotelier Grand',
    address: '14 Hotel Close, Victoria Island, Lagos',
    phone: '+234 800 468 3543',
    email: 'info@thehotelier.com',
    website: 'https://thehotelier.com',
    checkInTime: '14:00',
    checkOutTime: '12:00',
    currency: 'NGN',
    timezone: 'Africa/Lagos',
  });

  const [email, setEmail] = useState({
    smtpHost: 'smtp.gmail.com',
    smtpPort: '587',
    smtpUser: '',
    smtpPass: '',
    fromName: 'The Hotelier',
    fromEmail: 'noreply@thehotelier.com',
  });

  const [payment, setPayment] = useState({
    paystackPublic: '',
    paystackSecret: '',
    flutterwavePublic: '',
    flutterwaveSecret: '',
    taxRate: '7.5',
    serviceCharge: '0',
  });

  const [security, setSecurity] = useState({
    jwtExpiry: '7d',
    maxLoginAttempts: '5',
    sessionTimeout: '30',
    requireEmailVerification: true,
    requireKyc: false,
    allowGuestBooking: true,
  });

  const handleSave = async () => {
    setSaving(true);
    await new Promise((r) => setTimeout(r, 1000));
    setSaving(false);
    toast.success('Settings saved successfully');
  };

  const tabs = [
    { id: 'general', label: 'General', icon: Hotel },
    { id: 'email', label: 'Email', icon: Mail },
    { id: 'payment', label: 'Payment', icon: CreditCard },
    { id: 'security', label: 'Security', icon: Shield },
  ];

  const InputField = ({ label, value, onChange, type = 'text', placeholder = '' }: any) => (
    <div>
      <label className="text-sm text-gray-400 mb-1.5 block">{label}</label>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-amber-500"
      />
    </div>
  );

  const Toggle = ({ label, desc, checked, onChange }: any) => (
    <div className="flex items-center justify-between py-3 border-b border-gray-700/50 last:border-0">
      <div>
        <p className="text-white text-sm font-medium">{label}</p>
        {desc && <p className="text-gray-500 text-xs mt-0.5">{desc}</p>}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative w-11 h-6 rounded-full transition-colors ${checked ? 'bg-amber-600' : 'bg-gray-600'}`}
      >
        <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-transform ${checked ? 'translate-x-6' : 'translate-x-1'}`} />
      </button>
    </div>
  );

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">System Settings</h1>
            <p className="text-gray-400 text-sm mt-0.5">Configure hotel management system</p>
          </div>
          <button
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-60"
          >
            {saving ? <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" /> : <Save size={16} />}
            {saving ? 'Saving…' : 'Save Changes'}
          </button>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-44 shrink-0">
            <nav className="flex flex-col gap-1">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
                      activeTab === tab.id ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white hover:bg-gray-800'
                    }`}
                  >
                    <Icon size={16} /> {tab.label}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1 bg-gray-900 border border-gray-700 rounded-xl p-6">
            {activeTab === 'general' && (
              <div className="space-y-5">
                <h2 className="text-white font-semibold mb-4">Hotel Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField label="Hotel Name" value={general.hotelName} onChange={(v: string) => setGeneral((g) => ({ ...g, hotelName: v }))} />
                  <InputField label="Email" value={general.email} onChange={(v: string) => setGeneral((g) => ({ ...g, email: v }))} type="email" />
                  <InputField label="Phone" value={general.phone} onChange={(v: string) => setGeneral((g) => ({ ...g, phone: v }))} />
                  <InputField label="Website" value={general.website} onChange={(v: string) => setGeneral((g) => ({ ...g, website: v }))} />
                  <div className="sm:col-span-2">
                    <InputField label="Address" value={general.address} onChange={(v: string) => setGeneral((g) => ({ ...g, address: v }))} />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Check-In Time</label>
                    <input type="time" value={general.checkInTime} onChange={(e) => setGeneral((g) => ({ ...g, checkInTime: e.target.value }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Check-Out Time</label>
                    <input type="time" value={general.checkOutTime} onChange={(e) => setGeneral((g) => ({ ...g, checkOutTime: e.target.value }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Currency</label>
                    <select value={general.currency} onChange={(e) => setGeneral((g) => ({ ...g, currency: e.target.value }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                      <option value="NGN">NGN - Nigerian Naira</option>
                      <option value="USD">USD - US Dollar</option>
                      <option value="GBP">GBP - British Pound</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Timezone</label>
                    <select value={general.timezone} onChange={(e) => setGeneral((g) => ({ ...g, timezone: e.target.value }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                      <option value="Africa/Lagos">Africa/Lagos (WAT)</option>
                      <option value="UTC">UTC</option>
                      <option value="Europe/London">Europe/London</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'email' && (
              <div className="space-y-4">
                <h2 className="text-white font-semibold mb-4">SMTP Configuration</h2>
                <div className="bg-amber-900/20 border border-amber-700/30 rounded-lg p-3 text-sm text-amber-300 mb-4">
                  Configure your SMTP settings to send automated emails for bookings, confirmations, and alerts.
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InputField label="SMTP Host" value={email.smtpHost} onChange={(v: string) => setEmail((e) => ({ ...e, smtpHost: v }))} placeholder="smtp.gmail.com" />
                  <InputField label="SMTP Port" value={email.smtpPort} onChange={(v: string) => setEmail((e) => ({ ...e, smtpPort: v }))} placeholder="587" />
                  <InputField label="SMTP Username" value={email.smtpUser} onChange={(v: string) => setEmail((e) => ({ ...e, smtpUser: v }))} placeholder="your@email.com" />
                  <InputField label="SMTP Password" value={email.smtpPass} onChange={(v: string) => setEmail((e) => ({ ...e, smtpPass: v }))} type="password" placeholder="••••••••" />
                  <InputField label="From Name" value={email.fromName} onChange={(v: string) => setEmail((e) => ({ ...e, fromName: v }))} placeholder="The Hotelier" />
                  <InputField label="From Email" value={email.fromEmail} onChange={(v: string) => setEmail((e) => ({ ...e, fromEmail: v }))} type="email" placeholder="noreply@hotel.com" />
                </div>
              </div>
            )}

            {activeTab === 'payment' && (
              <div className="space-y-4">
                <h2 className="text-white font-semibold mb-4">Payment Gateway</h2>
                <div className="bg-gray-800 rounded-xl p-4 mb-4">
                  <h3 className="text-white font-medium text-sm mb-3">Paystack</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Public Key" value={payment.paystackPublic} onChange={(v: string) => setPayment((p) => ({ ...p, paystackPublic: v }))} placeholder="pk_live_…" />
                    <InputField label="Secret Key" value={payment.paystackSecret} onChange={(v: string) => setPayment((p) => ({ ...p, paystackSecret: v }))} type="password" placeholder="sk_live_…" />
                  </div>
                </div>
                <div className="bg-gray-800 rounded-xl p-4 mb-4">
                  <h3 className="text-white font-medium text-sm mb-3">Flutterwave</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <InputField label="Public Key" value={payment.flutterwavePublic} onChange={(v: string) => setPayment((p) => ({ ...p, flutterwavePublic: v }))} placeholder="FLWPUBK_…" />
                    <InputField label="Secret Key" value={payment.flutterwaveSecret} onChange={(v: string) => setPayment((p) => ({ ...p, flutterwaveSecret: v }))} type="password" placeholder="FLWSECK_…" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Tax Rate (%)</label>
                    <input type="number" value={payment.taxRate} onChange={(e) => setPayment((p) => ({ ...p, taxRate: e.target.value }))} min="0" max="30" className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Service Charge (%)</label>
                    <input type="number" value={payment.serviceCharge} onChange={(e) => setPayment((p) => ({ ...p, serviceCharge: e.target.value }))} min="0" max="30" className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'security' && (
              <div className="space-y-2">
                <h2 className="text-white font-semibold mb-4">Security Settings</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-5">
                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">JWT Expiry</label>
                    <select value={security.jwtExpiry} onChange={(e) => setSecurity((s) => ({ ...s, jwtExpiry: e.target.value }))} className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500">
                      {['1h', '6h', '1d', '7d', '30d'].map((o) => <option key={o}>{o}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Max Login Attempts</label>
                    <input type="number" value={security.maxLoginAttempts} onChange={(e) => setSecurity((s) => ({ ...s, maxLoginAttempts: e.target.value }))} min="3" max="10" className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
                  </div>
                  <div>
                    <label className="text-sm text-gray-400 mb-1.5 block">Session Timeout (min)</label>
                    <input type="number" value={security.sessionTimeout} onChange={(e) => setSecurity((s) => ({ ...s, sessionTimeout: e.target.value }))} min="5" max="480" className="w-full bg-gray-800 border border-gray-600 rounded-lg px-3 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500" />
                  </div>
                </div>
                <Toggle label="Require Email Verification" desc="Users must verify email before accessing the system" checked={security.requireEmailVerification} onChange={(v: boolean) => setSecurity((s) => ({ ...s, requireEmailVerification: v }))} />
                <Toggle label="Require KYC Verification" desc="Users must complete KYC before making bookings" checked={security.requireKyc} onChange={(v: boolean) => setSecurity((s) => ({ ...s, requireKyc: v }))} />
                <Toggle label="Allow Guest Booking" desc="Allow bookings without full account registration" checked={security.allowGuestBooking} onChange={(v: boolean) => setSecurity((s) => ({ ...s, allowGuestBooking: v }))} />
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
