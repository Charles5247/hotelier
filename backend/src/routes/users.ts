import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';

const router = Router();

router.get('/', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  const { role, search, limit = 50, offset = 0 } = req.query;
  let q = 'SELECT id,uid,name,email,phone,role,is_verified,is_active,referral_code,created_at FROM users WHERE 1=1';
  const p: any[] = [];
  if (role) { q += ' AND role=?'; p.push(role); }
  if (search) { q += ' AND (name LIKE ? OR email LIKE ?)'; p.push(`%${search}%`, `%${search}%`); }
  q += ' ORDER BY created_at DESC LIMIT ? OFFSET ?';
  p.push(Number(limit), Number(offset));
  const users = db.prepare(q).all(...p);
  const total = (db.prepare('SELECT COUNT(*) as c FROM users').get() as any).c;
  return res.json({ success: true, users, total });
});

router.get('/:id', authenticate, (req, res) => {
  const db = getDb();
  const user = (req as any).user;
  if (user.role !== 'admin' && user.id !== Number(req.params.id)) {
    return res.status(403).json({ success: false, message: 'Access denied' });
  }
  const found: any = db.prepare('SELECT id,uid,name,email,phone,role,is_verified,is_active,avatar,referral_code,referred_by,created_at FROM users WHERE id=?').get(req.params.id);
  if (!found) return res.status(404).json({ success: false, message: 'User not found' });
  return res.json({ success: true, user: found });
});

router.patch('/:id', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  const { name, phone, role, is_active, is_verified } = req.body;
  db.prepare(`
    UPDATE users SET
      name=COALESCE(?,name), phone=COALESCE(?,phone), role=COALESCE(?,role),
      is_active=COALESCE(?,is_active), is_verified=COALESCE(?,is_verified),
      updated_at=datetime('now')
    WHERE id=?
  `).run(name||null, phone||null, role||null, is_active??null, is_verified??null, req.params.id);
  return res.json({ success: true, user: db.prepare('SELECT id,uid,name,email,phone,role,is_verified,is_active FROM users WHERE id=?').get(req.params.id) });
});

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  db.prepare("UPDATE users SET is_active=0, updated_at=datetime('now') WHERE id=?").run(req.params.id);
  return res.json({ success: true, message: 'User deactivated' });
});

export default router;
