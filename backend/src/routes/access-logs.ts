import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';

const router = Router();

// GET /api/access-logs
router.get('/', authenticate, requireRole('admin','staff'), (req: Request, res: Response) => {
  const db = getDb();
  const { room_number, result, action, date_from, date_to, limit = 50, offset = 0 } = req.query;
  let q = 'SELECT * FROM access_logs WHERE 1=1';
  const p: any[] = [];
  if (room_number) { q += ' AND room_number=?'; p.push(room_number); }
  if (result) { q += ' AND result=?'; p.push(result); }
  if (action) { q += ' AND action=?'; p.push(action); }
  if (date_from) { q += ' AND timestamp >= ?'; p.push(date_from); }
  if (date_to) { q += ' AND timestamp <= ?'; p.push(date_to); }
  q += ' ORDER BY timestamp DESC LIMIT ? OFFSET ?';
  p.push(Number(limit), Number(offset));
  const logs = db.prepare(q).all(...p);
  const total = (db.prepare('SELECT COUNT(*) as c FROM access_logs').get() as any).c;
  return res.json({ success: true, logs, total });
});

// GET /api/access-logs/stats
router.get('/stats', authenticate, requireRole('admin','staff'), (_req: Request, res: Response) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN result='granted' THEN 1 ELSE 0 END) as granted,
      SUM(CASE WHEN result='denied' THEN 1 ELSE 0 END) as denied,
      SUM(CASE WHEN is_override=1 THEN 1 ELSE 0 END) as overrides,
      SUM(CASE WHEN action='entry' THEN 1 ELSE 0 END) as entries,
      SUM(CASE WHEN action='exit' THEN 1 ELSE 0 END) as exits
    FROM access_logs
  `).get();
  return res.json({ success: true, stats });
});

export default router;
