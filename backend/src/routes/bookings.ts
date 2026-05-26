import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';
import { broadcast } from '../sse';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

function genRef() { return 'BK' + uuidv4().slice(0,8).toUpperCase(); }

// GET /api/bookings
router.get('/', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const user = (req as any).user;
  const { status, room_number, guest_email, date_from, date_to, limit = 50, offset = 0 } = req.query;
  let q = 'SELECT * FROM bookings WHERE 1=1';
  const p: any[] = [];
  if (user.role === 'guest') { q += ' AND guest_id=?'; p.push(user.id); }
  if (status) { q += ' AND status=?'; p.push(status); }
  if (room_number) { q += ' AND room_number=?'; p.push(room_number); }
  if (guest_email) { q += ' AND guest_email LIKE ?'; p.push(`%${guest_email}%`); }
  if (date_from) { q += ' AND check_in >= ?'; p.push(date_from); }
  if (date_to) { q += ' AND check_out <= ?'; p.push(date_to); }
  q += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  p.push(Number(limit), Number(offset));
  const bookings = db.prepare(q).all(...p);
  const total = db.prepare('SELECT COUNT(*) as c FROM bookings WHERE 1=1' + (user.role==='guest'?' AND guest_id=?':'')).get(...(user.role==='guest'?[user.id]:[])) as any;
  return res.json({ success: true, bookings, total: total.c });
});

// GET /api/bookings/stats
router.get('/stats', authenticate, requireRole('admin','staff'), (req: Request, res: Response) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status='confirmed' THEN 1 ELSE 0 END) as confirmed,
      SUM(CASE WHEN status='checked_in' THEN 1 ELSE 0 END) as checked_in,
      SUM(CASE WHEN status='checked_out' THEN 1 ELSE 0 END) as checked_out,
      SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status='cancelled' THEN 1 ELSE 0 END) as cancelled,
      SUM(CASE WHEN date(check_in)=date('now') THEN 1 ELSE 0 END) as arrivals_today,
      SUM(CASE WHEN date(check_out)=date('now') THEN 1 ELSE 0 END) as departures_today,
      SUM(amount) as total_revenue
    FROM bookings
  `).get();
  return res.json({ success: true, stats });
});

// GET /api/bookings/:ref
router.get('/:ref', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const user = (req as any).user;
  const booking: any = db.prepare('SELECT * FROM bookings WHERE booking_ref=? OR id=?').get(req.params.ref, req.params.ref);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  if (user.role === 'guest' && booking.guest_id !== user.id) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  return res.json({ success: true, booking });
});

// POST /api/bookings
router.post('/', authenticate, async (req: Request, res: Response) => {
  const db = getDb();
  const user = (req as any).user;
  const { room_id, check_in, check_out, guests = 1, special_requests, coupon_code } = req.body;
  if (!room_id || !check_in || !check_out) {
    return res.status(400).json({ success: false, message: 'room_id, check_in and check_out are required' });
  }
  const room: any = db.prepare('SELECT * FROM rooms WHERE id=? AND is_active=1').get(room_id);
  if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
  if (room.status !== 'available' && room.status !== 'reserved') {
    return res.status(409).json({ success: false, message: 'Room is not available' });
  }

  const nights = Math.max(1, Math.round((new Date(check_out).getTime() - new Date(check_in).getTime()) / 86400000));
  let amount = room.price_per_night * nights;

  // Apply coupon
  if (coupon_code) {
    const coupon: any = db.prepare('SELECT * FROM coupons WHERE code=? AND is_active=1').get(coupon_code);
    if (coupon && (!coupon.expires_at || new Date(coupon.expires_at) > new Date())) {
      if (coupon.discount_type === 'percentage') amount *= (1 - coupon.discount_value/100);
      else amount -= coupon.discount_value;
      amount = Math.max(0, amount);
      db.prepare('UPDATE coupons SET used_count=used_count+1 WHERE id=?').run(coupon.id);
    }
  }

  const userRow: any = db.prepare('SELECT name,email,phone FROM users WHERE id=?').get(user.id);
  const ref = genRef();

  const result = db.prepare(`
    INSERT INTO bookings (booking_ref, guest_id, guest_name, guest_email, guest_phone, room_id, room_number, room_type, check_in, check_out, nights, guests, amount, special_requests, status, payment_status)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,'pending','unpaid')
  `).run(ref, user.id, userRow.name, userRow.email, userRow.phone||null, room_id, room.room_number, room.type, check_in, check_out, nights, guests, amount, special_requests||null);

  // Update room status
  db.prepare("UPDATE rooms SET status='reserved', updated_at=datetime('now') WHERE id=?").run(room_id);

  const booking = db.prepare('SELECT * FROM bookings WHERE id=?').get(result.lastInsertRowid);
  broadcast('new-booking', { booking, message: `New booking ${ref}` }, (c) => c.role !== 'guest');

  return res.status(201).json({ success: true, booking });
});

// PATCH /api/bookings/:id/status
router.patch('/:id/status', authenticate, requireRole('admin','staff'), (req: Request, res: Response) => {
  const db = getDb();
  const { status, notes } = req.body;
  const booking: any = db.prepare('SELECT * FROM bookings WHERE id=?').get(req.params.id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  db.prepare("UPDATE bookings SET status=?, notes=COALESCE(?,notes), updated_at=datetime('now') WHERE id=?").run(status, notes||null, req.params.id);

  // Update room status accordingly
  if (status === 'checked_in') db.prepare("UPDATE rooms SET status='occupied', updated_at=datetime('now') WHERE id=?").run(booking.room_id);
  if (status === 'checked_out' || status === 'cancelled') db.prepare("UPDATE rooms SET status='cleaning', updated_at=datetime('now') WHERE id=?").run(booking.room_id);

  broadcast('booking-status', { bookingId: req.params.id, status }, (c) => c.role !== 'guest');
  return res.json({ success: true, message: `Booking ${status}` });
});

// DELETE /api/bookings/:id (cancel)
router.delete('/:id', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const user = (req as any).user;
  const booking: any = db.prepare('SELECT * FROM bookings WHERE id=?').get(req.params.id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
  if (user.role === 'guest' && booking.guest_id !== user.id) return res.status(403).json({ success: false, message: 'Access denied' });
  db.prepare("UPDATE bookings SET status='cancelled', updated_at=datetime('now') WHERE id=?").run(req.params.id);
  db.prepare("UPDATE rooms SET status='available', updated_at=datetime('now') WHERE id=?").run(booking.room_id);
  return res.json({ success: true, message: 'Booking cancelled' });
});

export default router;
