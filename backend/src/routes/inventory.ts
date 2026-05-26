import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';

const router = Router();

router.get('/', authenticate, requireRole('admin','staff'), (req, res) => {
  const db = getDb();
  const { category, low_stock } = req.query;
  let q = 'SELECT * FROM inventory WHERE is_active=1';
  const p: any[] = [];
  if (category) { q += ' AND category=?'; p.push(category); }
  if (low_stock === 'true') { q += ' AND quantity <= min_quantity'; }
  q += ' ORDER BY name';
  return res.json({ success: true, inventory: db.prepare(q).all(...p) });
});

router.get('/stats', authenticate, requireRole('admin','staff'), (_req, res) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT COUNT(*) as total,
      SUM(CASE WHEN quantity<=min_quantity THEN 1 ELSE 0 END) as low_stock,
      SUM(quantity*unit_cost) as total_value
    FROM inventory WHERE is_active=1
  `).get();
  return res.json({ success: true, stats });
});

router.post('/', authenticate, requireRole('admin','staff'), (req: Request, res: Response) => {
  const db = getDb();
  const { name, category, sku, quantity, min_quantity, unit, unit_cost, supplier, location } = req.body;
  if (!name || !category || !sku) return res.status(400).json({ success: false, message: 'name, category, sku required' });
  try {
    const result = db.prepare(`
      INSERT INTO inventory (name, category, sku, quantity, min_quantity, unit, unit_cost, supplier, location)
      VALUES (?,?,?,?,?,?,?,?,?)
    `).run(name, category, sku, quantity||0, min_quantity||5, unit||'pcs', unit_cost||0, supplier||null, location||null);
    return res.status(201).json({ success: true, item: db.prepare('SELECT * FROM inventory WHERE id=?').get(result.lastInsertRowid) });
  } catch (err: any) {
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ success: false, message: 'SKU already exists' });
    throw err;
  }
});

router.patch('/:id', authenticate, requireRole('admin','staff'), (req, res) => {
  const db = getDb();
  const { quantity, min_quantity, unit_cost, supplier, location, name } = req.body;
  db.prepare(`
    UPDATE inventory SET
      name=COALESCE(?,name), quantity=COALESCE(?,quantity),
      min_quantity=COALESCE(?,min_quantity), unit_cost=COALESCE(?,unit_cost),
      supplier=COALESCE(?,supplier), location=COALESCE(?,location),
      updated_at=datetime('now')
    WHERE id=?
  `).run(name||null, quantity??null, min_quantity??null, unit_cost??null, supplier||null, location||null, req.params.id);
  return res.json({ success: true, item: db.prepare('SELECT * FROM inventory WHERE id=?').get(req.params.id) });
});

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  db.prepare("UPDATE inventory SET is_active=0, updated_at=datetime('now') WHERE id=?").run(req.params.id);
  return res.json({ success: true, message: 'Item removed' });
});

export default router;
