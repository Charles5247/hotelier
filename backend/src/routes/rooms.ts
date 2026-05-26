import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';

const router = Router();

// GET /api/rooms
router.get('/', (req: Request, res: Response) => {
  const db = getDb();
  const { type, status, floor, min_price, max_price } = req.query;
  let query = 'SELECT * FROM rooms WHERE is_active = 1';
  const params: any[] = [];
  if (type) { query += ' AND type = ?'; params.push(type); }
  if (status) { query += ' AND status = ?'; params.push(status); }
  if (floor) { query += ' AND floor = ?'; params.push(Number(floor)); }
  if (min_price) { query += ' AND price_per_night >= ?'; params.push(Number(min_price)); }
  if (max_price) { query += ' AND price_per_night <= ?'; params.push(Number(max_price)); }
  query += ' ORDER BY room_number ASC';
  const rooms = db.prepare(query).all(...params) as any[];
  return res.json({ success: true, rooms: rooms.map(r => ({ ...r, amenities: JSON.parse(r.amenities || '[]') })) });
});

// GET /api/rooms/stats
router.get('/stats', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status='available' THEN 1 ELSE 0 END) as available,
      SUM(CASE WHEN status='occupied' THEN 1 ELSE 0 END) as occupied,
      SUM(CASE WHEN status='cleaning' THEN 1 ELSE 0 END) as cleaning,
      SUM(CASE WHEN status='maintenance' THEN 1 ELSE 0 END) as maintenance,
      SUM(CASE WHEN status='reserved' THEN 1 ELSE 0 END) as reserved
    FROM rooms WHERE is_active=1
  `).get();
  return res.json({ success: true, stats });
});

// GET /api/rooms/:id
router.get('/:id', (req: Request, res: Response) => {
  const db = getDb();
  const room: any = db.prepare('SELECT * FROM rooms WHERE id = ? AND is_active = 1').get(req.params.id);
  if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
  return res.json({ success: true, room: { ...room, amenities: JSON.parse(room.amenities || '[]') } });
});

// POST /api/rooms
router.post('/', authenticate, requireRole('admin'), (req: Request, res: Response) => {
  const db = getDb();
  const { room_number, type, floor, price_per_night, max_occupancy, amenities, description, image_url } = req.body;
  if (!room_number || !type || !price_per_night) {
    return res.status(400).json({ success: false, message: 'room_number, type and price_per_night are required' });
  }
  try {
    const result = db.prepare(`
      INSERT INTO rooms (room_number, type, floor, price_per_night, max_occupancy, amenities, description, image_url)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(room_number, type, floor || 1, price_per_night, max_occupancy || 2,
        JSON.stringify(amenities || []), description || null, image_url || null);
    const room: any = db.prepare('SELECT * FROM rooms WHERE id=?').get(result.lastInsertRowid);
    return res.status(201).json({ success: true, room: { ...room, amenities: JSON.parse(room.amenities) } });
  } catch (err: any) {
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ success: false, message: 'Room number already exists' });
    throw err;
  }
});

// PATCH /api/rooms/:id
router.patch('/:id', authenticate, requireRole('admin', 'staff'), (req: Request, res: Response) => {
  const db = getDb();
  const { status, price_per_night, description, amenities, max_occupancy } = req.body;
  db.prepare(`
    UPDATE rooms SET
      status = COALESCE(?, status),
      price_per_night = COALESCE(?, price_per_night),
      description = COALESCE(?, description),
      amenities = COALESCE(?, amenities),
      max_occupancy = COALESCE(?, max_occupancy),
      updated_at = datetime('now')
    WHERE id = ?
  `).run(status || null, price_per_night || null, description || null,
      amenities ? JSON.stringify(amenities) : null, max_occupancy || null, req.params.id);
  const room: any = db.prepare('SELECT * FROM rooms WHERE id=?').get(req.params.id);
  if (!room) return res.status(404).json({ success: false, message: 'Room not found' });
  return res.json({ success: true, room: { ...room, amenities: JSON.parse(room.amenities) } });
});

// DELETE /api/rooms/:id
router.delete('/:id', authenticate, requireRole('admin'), (req: Request, res: Response) => {
  const db = getDb();
  db.prepare('UPDATE rooms SET is_active=0, updated_at=datetime("now") WHERE id=?').run(req.params.id);
  return res.json({ success: true, message: 'Room deactivated' });
});

export default router;
