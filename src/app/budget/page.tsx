'use client';
import Link from 'next/link';
import { useState } from 'react';

const DEMO_BUDGETS = [
  { category: 'Housekeeping', allocated: 500000, spent: 312000, icon: '🧹' },
  { category: 'F&B / Restaurant', allocated: 1200000, spent: 876000, icon: '🍽️' },
  { category: 'Maintenance', allocated: 400000, spent: 195000, icon: '🔧' },
  { category: 'Marketing', allocated: 300000, spent: 210000, icon: '📣' },
  { category: 'Staff Salaries', allocated: 3000000, spent: 3000000, icon: '👔' },
  { category: 'Utilities', allocated: 600000, spent: 487000, icon: '⚡' },
  { category: 'Inventory', allocated: 800000, spent: 634000, icon: '📦' },
  { category: 'IT & Technology', allocated: 200000, spent: 85000, icon: '💻' },
];

export default function BudgetPage() {
  const [period, setPeriod] = useState('This Month');
  const totalAllocated = DEMO_BUDGETS.reduce((s, b) => s + b.allocated, 0);
  const totalSpent = DEMO_BUDGETS.reduce((s, b) => s + b.spent, 0);

  return (
    <div className="min-h-screen bg-[#111] p-6">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <Link href="/dashboard/admin" className="text-gray-500 text-sm hover:text-gray-300 transition-colors">← Admin Dashboard</Link>
            <h1 className="text-2xl font-bold text-white mt-1">Budget Overview</h1>
            <p className="text-gray-400 text-sm mt-0.5">Track spending across all hotel departments</p>
          </div>
          <select
            value={period} onChange={e => setPeriod(e.target.value)}
            className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.2)] text-white rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#C9A96E]"
          >
            {['This Month', 'Last Month', 'Q1 2025', 'Q2 2025', 'Year 2025'].map(p => <option key={p}>{p}</option>)}
          </select>
        </div>

        {/* Summary KPIs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: 'Total Budget', value: `₦${totalAllocated.toLocaleString()}`, icon: '💰', color: '#C9A96E' },
            { label: 'Total Spent', value: `₦${totalSpent.toLocaleString()}`, icon: '📤', color: totalSpent > totalAllocated ? '#EF4444' : '#10B981' },
            { label: 'Remaining', value: `₦${(totalAllocated - totalSpent).toLocaleString()}`, icon: '💳', color: '#3B82F6' },
          ].map(k => (
            <div key={k.label} className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-2xl p-6">
              <div className="text-3xl mb-2">{k.icon}</div>
              <div className="text-2xl font-bold text-white">{k.value}</div>
              <div className="text-xs text-gray-400 mt-1">{k.label}</div>
              <div className="mt-3 w-full bg-[#2c2c2c] rounded-full h-1.5">
                <div className="h-1.5 rounded-full transition-all" style={{ width: k.label === 'Total Spent' ? `${Math.min(100, Math.round((totalSpent / totalAllocated) * 100))}%` : '100%', background: k.color }} />
              </div>
            </div>
          ))}
        </div>

        {/* Overall Progress */}
        <div className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.1)] rounded-2xl p-6">
          <div className="flex justify-between items-center mb-3">
            <span className="text-white font-semibold text-sm">Overall Budget Utilisation</span>
            <span className="text-[#C9A96E] font-bold">{Math.round((totalSpent / totalAllocated) * 100)}%</span>
          </div>
          <div className="w-full bg-[#2c2c2c] rounded-full h-3">
            <div className="h-3 rounded-full bg-gradient-to-r from-[#C9A96E] to-[#E8D5A3] transition-all"
              style={{ width: `${Math.min(100, Math.round((totalSpent / totalAllocated) * 100))}%` }} />
          </div>
          <div className="flex justify-between text-xs text-gray-500 mt-2">
            <span>₦0</span>
            <span>₦{totalAllocated.toLocaleString()}</span>
          </div>
        </div>

        {/* Department Breakdown */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Department Breakdown</h2>
          {DEMO_BUDGETS.map(b => {
            const pct = Math.min(100, Math.round((b.spent / b.allocated) * 100));
            const isOver = b.spent > b.allocated;
            return (
              <div key={b.category} className="bg-[#1a1a1a] border border-[rgba(201,169,110,0.08)] rounded-xl p-5 hover:border-[rgba(201,169,110,0.2)] transition-all">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{b.icon}</span>
                    <div>
                      <div className="text-white font-medium text-sm">{b.category}</div>
                      <div className="text-gray-500 text-xs">
                        ₦{b.spent.toLocaleString()} spent of ₦{b.allocated.toLocaleString()}
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-sm font-bold ${isOver ? 'text-red-400' : pct >= 90 ? 'text-yellow-400' : 'text-green-400'}`}>
                      {pct}%
                    </div>
                    <div className={`text-xs ${isOver ? 'text-red-400' : 'text-gray-500'}`}>
                      {isOver ? `Over by ₦${(b.spent - b.allocated).toLocaleString()}` : `₦${(b.allocated - b.spent).toLocaleString()} left`}
                    </div>
                  </div>
                </div>
                <div className="w-full bg-[#2c2c2c] rounded-full h-2">
                  <div className={`h-2 rounded-full transition-all ${isOver ? 'bg-red-500' : pct >= 90 ? 'bg-yellow-500' : 'bg-[#C9A96E]'}`}
                    style={{ width: `${Math.min(100, pct)}%` }} />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
