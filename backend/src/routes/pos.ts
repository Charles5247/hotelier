import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

function genOrderRef() { return 'POS' + uuidv4().slice(0,6).toUpperCase(); }

router.get('/', authenticate, requireRole('admin','staff'), (req, res) => {
  const db = getDb();
  const { status, category, room_number } = req.query;
  let q = 'SELECT * FROM pos_orders WHERE 1=1';
  const p: any[] = [];
  if (status) { q += ' AND status=?'; p.push(status); }
  if (category) { q += ' AND category=?'; p.push(category); }
  if (room_number) { q += ' AND room_number=?'; p.push(room_number); }
  q += ' ORDER BY created_at DESC LIMIT 100';
  const orders = db.prepare(q).all(...p);
  return res.json({ success: true, orders: orders.map((o: any) => ({ ...o, items: JSON.parse(o.items||'[]') })) });
});

router.post('/', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const { booking_id, room_number, guest_name, category, items, notes } = req.body;
  if (!category || !items?.length) return res.status(400).json({ success: false, message: 'category and items required' });
  const subtotal = items.reduce((s: number, i: any) => s + (i.price * i.qty), 0);
  const tax = subtotal * 0.075;
  const total = subtotal + tax;
  const result = db.prepare(`
    INSERT INTO pos_orders (order_ref, booking_id, room_number, guest_name, category, items, subtotal, tax, total, notes)
    VALUES (?,?,?,?,?,?,?,?,?,?)
  `).run(genOrderRef(), booking_id||null, room_number||null, guest_name||null, category, JSON.stringify(items), subtotal, tax, total, notes||null);
  const order: any = db.prepare('SELECT * FROM pos_orders WHERE id=?').get(result.lastInsertRowid);
  return res.status(201).json({ success: true, order: { ...order, items: JSON.parse(order.items) } });
});

router.patch('/:id/status', authenticate, requireRole('admin','staff'), (req, res) => {
  const db = getDb();
  const { status } = req.body;
  db.prepare("UPDATE pos_orders SET status=?, updated_at=datetime('now') WHERE id=?").run(status, req.params.id);
  const order: any = db.prepare('SELECT * FROM pos_orders WHERE id=?').get(req.params.id);
  return res.json({ success: true, order: { ...order, items: JSON.parse(order.items||'[]') } });
});

router.get('/stats', authenticate, requireRole('admin','staff'), (_req, res) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT COUNT(*) as total, SUM(total) as revenue,
      SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status='delivered' THEN 1 ELSE 0 END) as delivered
    FROM pos_orders
  `).get();
  return res.json({ success: true, stats });
});

export default router;
