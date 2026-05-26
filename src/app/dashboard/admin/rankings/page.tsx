'use client';
import React, { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Trophy, Star, TrendingUp, Medal, Award } from 'lucide-react';

const TOP_ROOMS = [
  { rank: 1, name: 'Presidential Suite 501', type: 'Presidential Suite', revenue: 1500000, bookings: 10, rating: 4.9, occupancy: 83 },
  { rank: 2, name: 'Deluxe Suite 204', type: 'Deluxe Suite', revenue: 1320000, bookings: 22, rating: 4.7, occupancy: 88 },
  { rank: 3, name: 'Executive Room 312', type: 'Executive Room', revenue: 900000, bookings: 25, rating: 4.5, occupancy: 75 },
  { rank: 4, name: 'Family Room 202', type: 'Family Room', revenue: 720000, bookings: 16, rating: 4.4, occupancy: 72 },
  { rank: 5, name: 'Standard Room 101', type: 'Standard Room', revenue: 500000, bookings: 28, rating: 4.2, occupancy: 65 },
];

const TOP_STAFF = [
  { rank: 1, name: 'Ngozi Obi', role: 'Manager', dept: 'Management', rating: 4.9, tasks: 145, issues: 0 },
  { rank: 2, name: 'Emeka Okonkwo', role: 'Receptionist', dept: 'Front Desk', rating: 4.8, tasks: 203, issues: 2 },
  { rank: 3, name: 'Bola Adesanya', role: 'Chef', dept: 'Kitchen', rating: 4.7, tasks: 178, issues: 1 },
  { rank: 4, name: 'Amara Nwosu', role: 'Housekeeper', dept: 'Housekeeping', rating: 4.6, tasks: 312, issues: 3 },
  { rank: 5, name: 'Chioma Eze', role: 'Waiter', dept: 'Restaurant', rating: 4.4, tasks: 198, issues: 2 },
];

const TOP_VENDORS = [
  { rank: 1, name: 'HotelSupplies Co', category: 'Bath & Body', revenue: 580000, orders: 145, rating: 4.8 },
  { rank: 2, name: 'Gourmet Box', category: 'Food & Beverage', revenue: 415000, orders: 98, rating: 4.4 },
  { rank: 3, name: 'Scent Haven', category: 'Wellness', revenue: 230000, orders: 67, rating: 4.6 },
  { rank: 4, name: 'Sleep Luxe', category: 'Bedding', revenue: 180000, orders: 23, rating: 4.9 },
  { rank: 5, name: 'QuietZone', category: 'Accessories', revenue: 62000, orders: 31, rating: 4.1 },
];

const rankIcon = (rank: number) => {
  if (rank === 1) return <Trophy size={16} className="text-yellow-400" />;
  if (rank === 2) return <Medal size={16} className="text-gray-300" />;
  if (rank === 3) return <Award size={16} className="text-amber-600" />;
  return <span className="text-gray-500 font-bold text-sm w-4 text-center">#{rank}</span>;
};

export default function AdminRankingsPage() {
  const [tab, setTab] = useState<'rooms' | 'staff' | 'vendors'>('rooms');

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Rankings & Leaderboards</h1>
          <p className="text-gray-400 text-sm mt-0.5">Top performers across all categories</p>
        </div>

        <div className="flex gap-1 bg-gray-800 p-1 rounded-lg w-fit">
          {(['rooms', 'staff', 'vendors'] as const).map((t) => (
            <button key={t} onClick={() => setTab(t)} className={`px-4 py-1.5 rounded-md text-sm font-medium capitalize transition-colors ${tab === t ? 'bg-amber-600 text-white' : 'text-gray-400 hover:text-white'}`}>
              {t}
            </button>
          ))}
        </div>

        {tab === 'rooms' && (
          <div className="space-y-3">
            <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
              <h3 className="text-white font-semibold mb-5 flex items-center gap-2"><Trophy size={18} className="text-amber-400" /> Top Performing Rooms</h3>
              <div className="space-y-3">
                {TOP_ROOMS.map((room) => (
                  <div key={room.rank} className={`flex items-center gap-4 p-4 rounded-xl border transition-colors ${room.rank === 1 ? 'bg-yellow-900/20 border-yellow-700/30' : 'bg-gray-800 border-gray-700'}`}>
                    <div className="w-8 flex justify-center shrink-0">{rankIcon(room.rank)}</div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white font-semibold text-sm">{room.name}</h4>
                      <p className="text-gray-400 text-xs">{room.type}</p>
                    </div>
                    <div className="flex items-center gap-6 text-sm shrink-0">
                      <div className="text-center hidden sm:block">
                        <p className="text-amber-400 font-bold">₦{(room.revenue / 1000).toFixed(0)}k</p>
                        <p className="text-gray-500 text-xs">Revenue</p>
                      </div>
                      <div className="text-center hidden sm:block">
                        <p className="text-white font-semibold">{room.bookings}</p>
                        <p className="text-gray-500 text-xs">Bookings</p>
                      </div>
                      <div className="text-center">
                        <p className={`font-bold ${room.occupancy >= 80 ? 'text-green-400' : 'text-yellow-400'}`}>{room.occupancy}%</p>
                        <p className="text-gray-500 text-xs">Occupancy</p>
                      </div>
                      <div className="text-center flex items-center gap-1">
                        <Star size={13} className="text-amber-400 fill-amber-400" />
                        <span className="text-white font-semibold">{room.rating}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'staff' && (
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-5 flex items-center gap-2"><Trophy size={18} className="text-amber-400" /> Top Staff Members</h3>
            <div className="space-y-3">
              {TOP_STAFF.map((staff) => (
                <div key={staff.rank} className={`flex items-center gap-4 p-4 rounded-xl border ${staff.rank === 1 ? 'bg-yellow-900/20 border-yellow-700/30' : 'bg-gray-800 border-gray-700'}`}>
                  <div className="w-8 flex justify-center shrink-0">{rankIcon(staff.rank)}</div>
                  <div className="w-9 h-9 bg-amber-900/40 rounded-full flex items-center justify-center text-amber-400 font-bold text-sm shrink-0">
                    {staff.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white font-semibold text-sm">{staff.name}</h4>
                    <p className="text-gray-400 text-xs">{staff.role} · {staff.dept}</p>
                  </div>
                  <div className="flex items-center gap-6 text-sm shrink-0">
                    <div className="text-center hidden sm:block">
                      <p className="text-white font-bold">{staff.tasks}</p>
                      <p className="text-gray-500 text-xs">Tasks</p>
                    </div>
                    <div className="text-center hidden sm:block">
                      <p className={`font-bold ${staff.issues === 0 ? 'text-green-400' : 'text-yellow-400'}`}>{staff.issues}</p>
                      <p className="text-gray-500 text-xs">Issues</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star size={13} className="text-amber-400 fill-amber-400" />
                      <span className="text-white font-semibold">{staff.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'vendors' && (
          <div className="bg-gray-900 border border-gray-700 rounded-xl p-5">
            <h3 className="text-white font-semibold mb-5 flex items-center gap-2"><Trophy size={18} className="text-amber-400" /> Top Vendors</h3>
            <div className="space-y-3">
              {TOP_VENDORS.map((vendor) => (
                <div key={vendor.rank} className={`flex items-center gap-4 p-4 rounded-xl border ${vendor.rank === 1 ? 'bg-yellow-900/20 border-yellow-700/30' : 'bg-gray-800 border-gray-700'}`}>
                  <div className="w-8 flex justify-center shrink-0">{rankIcon(vendor.rank)}</div>
                  <div className="flex-1 min-w-0">
                    <h4 className="text-white font-semibold text-sm">{vendor.name}</h4>
                    <p className="text-gray-400 text-xs">{vendor.category}</p>
                  </div>
                  <div className="flex items-center gap-6 text-sm shrink-0">
                    <div className="text-center hidden sm:block">
                      <p className="text-amber-400 font-bold">₦{(vendor.revenue / 1000).toFixed(0)}k</p>
                      <p className="text-gray-500 text-xs">Revenue</p>
                    </div>
                    <div className="text-center hidden sm:block">
                      <p className="text-white font-bold">{vendor.orders}</p>
                      <p className="text-gray-500 text-xs">Orders</p>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star size={13} className="text-amber-400 fill-amber-400" />
                      <span className="text-white font-semibold">{vendor.rating}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
