import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';

const router = Router();

// GET /api/admin/dashboard
router.get('/dashboard', authenticate, requireRole('admin'), (_req, res) => {
  const db = getDb();
  const rooms = db.prepare(`SELECT COUNT(*) as total, SUM(CASE WHEN status='occupied' THEN 1 ELSE 0 END) as occupied, SUM(CASE WHEN status='available' THEN 1 ELSE 0 END) as available, SUM(CASE WHEN status='cleaning' THEN 1 ELSE 0 END) as cleaning, SUM(CASE WHEN status='maintenance' THEN 1 ELSE 0 END) as maintenance FROM rooms WHERE is_active=1`).get() as any;
  const bookings = db.prepare(`SELECT COUNT(*) as total, SUM(CASE WHEN status='checked_in' THEN 1 ELSE 0 END) as active, SUM(CASE WHEN date(check_in)=date('now') THEN 1 ELSE 0 END) as arrivals_today, SUM(CASE WHEN date(check_out)=date('now') THEN 1 ELSE 0 END) as departures_today, COALESCE(SUM(amount),0) as total_revenue FROM bookings`).get() as any;
  const users = db.prepare(`SELECT COUNT(*) as total, SUM(CASE WHEN role='guest' THEN 1 ELSE 0 END) as guests, SUM(CASE WHEN role='staff' THEN 1 ELSE 0 END) as staff FROM users WHERE is_active=1`).get() as any;
  const keycards = db.prepare(`SELECT COUNT(*) as total, SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) as active, SUM(CASE WHEN status='lost' THEN 1 ELSE 0 END) as lost FROM key_cards`).get() as any;
  const low_stock = (db.prepare('SELECT COUNT(*) as c FROM inventory WHERE quantity<=min_quantity AND is_active=1').get() as any).c;
  const reviews = db.prepare('SELECT AVG(rating) as avg FROM reviews WHERE is_published=1').get() as any;
  const occupancy = rooms.total ? Math.round((rooms.occupied / rooms.total) * 100) : 0;
  return res.json({
    success: true,
    dashboard: {
      occupancy_rate: occupancy,
      rooms, bookings, users, keycards, low_stock,
      avg_rating: reviews.avg ? Number(reviews.avg).toFixed(1) : '0.0',
    },
  });
});

// GET /api/admin/activity
router.get('/activity', authenticate, requireRole('admin'), (_req, res) => {
  const db = getDb();
  const recent_bookings = db.prepare('SELECT * FROM bookings ORDER BY created_at DESC LIMIT 10').all();
  const recent_access = db.prepare('SELECT * FROM access_logs ORDER BY timestamp DESC LIMIT 10').all();
  const pending_hk = db.prepare("SELECT * FROM housekeeping_tasks WHERE status='pending' ORDER BY created_at DESC LIMIT 10").all();
  return res.json({ success: true, recent_bookings, recent_access, pending_hk });
});

// POST /api/admin/seed
router.post('/seed', authenticate, requireRole('admin'), (_req, res) => {
  const db = getDb();
  // Seed rooms
  const roomTypes = [
    { room_number: '101', type: 'standard', floor: 1, price: 150000, amenities: ['WiFi','TV','AC','Mini Bar'], desc: 'Cosy standard room' },
    { room_number: '201', type: 'deluxe', floor: 2, price: 250000, amenities: ['WiFi','TV','AC','Balcony','Sea View'], desc: 'Deluxe with sea view balcony' },
    { room_number: '301', type: 'suite', floor: 3, price: 450000, amenities: ['WiFi','TV','AC','Jacuzzi','Living Room'], desc: 'Suite with Jacuzzi & lounge' },
    { room_number: '401', type: 'presidential', floor: 4, price: 900000, amenities: ['WiFi','Pool','Butler','Jacuzzi','Sea View'], desc: 'Ultimate luxury presidential suite' },
    { room_number: '102', type: 'standard', floor: 1, price: 150000, amenities: ['WiFi','TV','AC'], desc: 'Comfortable standard room' },
    { room_number: '202', type: 'deluxe', floor: 2, price: 250000, amenities: ['WiFi','TV','AC','Balcony'], desc: 'Deluxe room with balcony' },
  ];
  for (const r of roomTypes) {
    const exists = db.prepare('SELECT id FROM rooms WHERE room_number=?').get(r.room_number);
    if (!exists) {
      db.prepare('INSERT INTO rooms (room_number, type, floor, price_per_night, amenities, description) VALUES (?,?,?,?,?,?)')
        .run(r.room_number, r.type, r.floor, r.price, JSON.stringify(r.amenities), r.desc);
    }
  }
  return res.json({ success: true, message: 'Seed data inserted' });
});

export default router;
