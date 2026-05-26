import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate } from '../auth';
import { broadcastToUser } from '../sse';

const router = Router();

router.get('/', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const user = (req as any).user;
  const { unread } = req.query;
  let q = 'SELECT * FROM notifications WHERE user_id=?';
  const p: any[] = [user.id];
  if (unread === 'true') { q += ' AND is_read=0'; }
  q += ' ORDER BY created_at DESC LIMIT 50';
  return res.json({ success: true, notifications: db.prepare(q).all(...p) });
});

router.get('/count', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const user = (req as any).user;
  const count = db.prepare('SELECT COUNT(*) as c FROM notifications WHERE user_id=? AND is_read=0').get(user.id) as any;
  return res.json({ success: true, unread: count.c });
});

router.patch('/:id/read', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const user = (req as any).user;
  db.prepare('UPDATE notifications SET is_read=1 WHERE id=? AND user_id=?').run(req.params.id, user.id);
  return res.json({ success: true });
});

router.patch('/read-all', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const user = (req as any).user;
  db.prepare('UPDATE notifications SET is_read=1 WHERE user_id=?').run(user.id);
  return res.json({ success: true, message: 'All notifications marked as read' });
});

router.post('/send', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const { user_id, title, message, type = 'info', action_url } = req.body;
  if (!user_id || !title || !message) return res.status(400).json({ success: false, message: 'user_id, title, message required' });
  const result = db.prepare(`
    INSERT INTO notifications (user_id, title, message, type, action_url)
    VALUES (?,?,?,?,?)
  `).run(user_id, title, message, type, action_url||null);
  const notif = db.prepare('SELECT * FROM notifications WHERE id=?').get(result.lastInsertRowid);
  broadcastToUser(user_id, 'notification', notif);
  return res.status(201).json({ success: true, notification: notif });
});

export default router;
