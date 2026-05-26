import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';

const router = Router();

// GET /api/reports/overview
router.get('/overview', authenticate, requireRole('admin'), (_req, res) => {
  const db = getDb();
  const rooms = db.prepare(`SELECT COUNT(*) as total, SUM(CASE WHEN status='occupied' THEN 1 ELSE 0 END) as occupied FROM rooms WHERE is_active=1`).get() as any;
  const bookings = db.prepare(`SELECT COUNT(*) as total, SUM(amount) as revenue, SUM(CASE WHEN status='checked_in' THEN 1 ELSE 0 END) as active FROM bookings`).get() as any;
  const pos = db.prepare(`SELECT SUM(total) as revenue FROM pos_orders WHERE status='delivered'`).get() as any;
  const reviews = db.prepare(`SELECT AVG(rating) as avg_rating, COUNT(*) as total FROM reviews WHERE is_published=1`).get() as any;
  const occupancy = rooms.total ? Math.round((rooms.occupied / rooms.total) * 100) : 0;
  return res.json({
    success: true,
    overview: {
      occupancy_rate: occupancy,
      total_rooms: rooms.total,
      occupied_rooms: rooms.occupied,
      total_bookings: bookings.total,
      room_revenue: bookings.revenue || 0,
      pos_revenue: pos.revenue || 0,
      total_revenue: (bookings.revenue || 0) + (pos.revenue || 0),
      active_guests: bookings.active || 0,
      avg_rating: reviews.avg_rating ? Number(reviews.avg_rating).toFixed(1) : '0.0',
      total_reviews: reviews.total,
    },
  });
});

// GET /api/reports/revenue
router.get('/revenue', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  const { period = 'monthly', year = new Date().getFullYear() } = req.query;
  let query: string;
  if (period === 'daily') {
    query = `SELECT date(check_in) as period, SUM(amount) as revenue, COUNT(*) as bookings FROM bookings WHERE strftime('%Y', check_in)=? GROUP BY date(check_in) ORDER BY period DESC LIMIT 30`;
  } else if (period === 'weekly') {
    query = `SELECT strftime('%W', check_in) as period, SUM(amount) as revenue, COUNT(*) as bookings FROM bookings WHERE strftime('%Y', check_in)=? GROUP BY strftime('%W', check_in) ORDER BY period DESC LIMIT 12`;
  } else {
    query = `SELECT strftime('%m', check_in) as period, SUM(amount) as revenue, COUNT(*) as bookings FROM bookings WHERE strftime('%Y', check_in)=? GROUP BY strftime('%m', check_in) ORDER BY period`;
  }
  const data = db.prepare(query).all(String(year));
  return res.json({ success: true, data, period, year });
});

// GET /api/reports/occupancy
router.get('/occupancy', authenticate, requireRole('admin'), (_req, res) => {
  const db = getDb();
  const byType = db.prepare(`
    SELECT r.type, COUNT(*) as total, SUM(CASE WHEN r.status='occupied' THEN 1 ELSE 0 END) as occupied
    FROM rooms r WHERE r.is_active=1 GROUP BY r.type
  `).all();
  return res.json({ success: true, by_type: byType });
});

// GET /api/reports/housekeeping
router.get('/housekeeping', authenticate, requireRole('admin','staff'), (_req, res) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT task_type, status, priority, COUNT(*) as count
    FROM housekeeping_tasks
    GROUP BY task_type, status, priority
  `).all();
  return res.json({ success: true, stats });
});

// GET /api/reports/keycards
router.get('/keycards', authenticate, requireRole('admin'), (_req, res) => {
  const db = getDb();
  const cardStats = db.prepare(`SELECT type, status, COUNT(*) as count FROM key_cards GROUP BY type, status`).all();
  const logStats = db.prepare(`SELECT action, result, COUNT(*) as count FROM access_logs GROUP BY action, result`).all();
  const recent = db.prepare(`SELECT * FROM access_logs ORDER BY timestamp DESC LIMIT 20`).all();
  return res.json({ success: true, card_stats: cardStats, log_stats: logStats, recent_activity: recent });
});

export default router;
