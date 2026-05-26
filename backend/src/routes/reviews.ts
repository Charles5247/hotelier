import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';

const router = Router();

router.get('/', (_req, res) => {
  const db = getDb();
  const reviews = db.prepare(`
    SELECT r.*, u.name as guest_name, u.avatar, rm.room_number, rm.type as room_type
    FROM reviews r
    JOIN users u ON r.guest_id=u.id
    LEFT JOIN rooms rm ON r.room_id=rm.id
    WHERE r.is_published=1
    ORDER BY r.created_at DESC LIMIT 50
  `).all();
  const stats = db.prepare('SELECT AVG(rating) as avg, COUNT(*) as total FROM reviews WHERE is_published=1').get() as any;
  return res.json({ success: true, reviews, stats: { avg: Number(stats.avg||0).toFixed(1), total: stats.total } });
});

router.post('/', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const user = (req as any).user;
  const { booking_id, room_id, rating, comment } = req.body;
  if (!rating) return res.status(400).json({ success: false, message: 'Rating is required' });
  const result = db.prepare('INSERT INTO reviews (booking_id, guest_id, room_id, rating, comment) VALUES (?,?,?,?,?)')
    .run(booking_id||null, user.id, room_id||null, rating, comment||null);
  return res.status(201).json({ success: true, review: db.prepare('SELECT * FROM reviews WHERE id=?').get(result.lastInsertRowid) });
});

router.patch('/:id/publish', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  const { is_published } = req.body;
  db.prepare('UPDATE reviews SET is_published=? WHERE id=?').run(is_published ? 1 : 0, req.params.id);
  return res.json({ success: true });
});

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM reviews WHERE id=?').run(req.params.id);
  return res.json({ success: true, message: 'Review deleted' });
});

export default router;
