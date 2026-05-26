import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';

const router = Router();

router.get('/', authenticate, requireRole('admin'), (_req, res) => {
  const db = getDb();
  return res.json({ success: true, coupons: db.prepare('SELECT * FROM coupons ORDER BY created_at DESC').all() });
});

router.post('/validate', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const { code, amount } = req.body;
  const coupon: any = db.prepare("SELECT * FROM coupons WHERE code=? AND is_active=1").get(code);
  if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon code' });
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) return res.status(400).json({ success: false, message: 'Coupon expired' });
  if (coupon.max_uses && coupon.used_count >= coupon.max_uses) return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
  if (coupon.min_amount && amount < coupon.min_amount) return res.status(400).json({ success: false, message: `Minimum amount is ₦${coupon.min_amount}` });
  const discount = coupon.discount_type === 'percentage' ? (amount * coupon.discount_value / 100) : coupon.discount_value;
  return res.json({ success: true, coupon, discount, final_amount: Math.max(0, amount - discount) });
});

router.post('/', authenticate, requireRole('admin'), (req: Request, res: Response) => {
  const db = getDb();
  const { code, description, discount_type, discount_value, min_amount, max_uses, expires_at } = req.body;
  if (!code || !discount_type || !discount_value) return res.status(400).json({ success: false, message: 'code, discount_type, discount_value required' });
  try {
    const result = db.prepare(`
      INSERT INTO coupons (code, description, discount_type, discount_value, min_amount, max_uses, expires_at)
      VALUES (?,?,?,?,?,?,?)
    `).run(code.toUpperCase(), description||null, discount_type, discount_value, min_amount||0, max_uses||null, expires_at||null);
    return res.status(201).json({ success: true, coupon: db.prepare('SELECT * FROM coupons WHERE id=?').get(result.lastInsertRowid) });
  } catch (err: any) {
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ success: false, message: 'Coupon code already exists' });
    throw err;
  }
});

router.patch('/:id', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  const { is_active, expires_at, max_uses } = req.body;
  db.prepare('UPDATE coupons SET is_active=COALESCE(?,is_active), expires_at=COALESCE(?,expires_at), max_uses=COALESCE(?,max_uses) WHERE id=?')
    .run(is_active??null, expires_at||null, max_uses??null, req.params.id);
  return res.json({ success: true, coupon: db.prepare('SELECT * FROM coupons WHERE id=?').get(req.params.id) });
});

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM coupons WHERE id=?').run(req.params.id);
  return res.json({ success: true, message: 'Coupon deleted' });
});

export default router;
