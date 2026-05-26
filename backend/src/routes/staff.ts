import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';

const router = Router();

router.get('/', authenticate, requireRole('admin','staff'), (_req, res) => {
  const db = getDb();
  const staff = db.prepare(`
    SELECT s.*, u.name, u.email, u.phone, u.avatar
    FROM staff s JOIN users u ON s.user_id=u.id
    ORDER BY u.name
  `).all();
  return res.json({ success: true, staff });
});

router.get('/:id', authenticate, requireRole('admin','staff'), (req, res) => {
  const db = getDb();
  const member: any = db.prepare(`
    SELECT s.*, u.name, u.email, u.phone, u.avatar
    FROM staff s JOIN users u ON s.user_id=u.id WHERE s.id=?
  `).get(req.params.id);
  if (!member) return res.status(404).json({ success: false, message: 'Staff not found' });
  return res.json({ success: true, staff: member });
});

router.post('/', authenticate, requireRole('admin'), async (req: Request, res: Response) => {
  const db = getDb();
  const { user_id, employee_id, department, position, shift } = req.body;
  if (!user_id || !employee_id || !department || !position) {
    return res.status(400).json({ success: false, message: 'Required fields missing' });
  }
  try {
    const result = db.prepare(`
      INSERT INTO staff (user_id, employee_id, department, position, shift)
      VALUES (?,?,?,?,?)
    `).run(user_id, employee_id, department, position, shift||'morning');
    const member = db.prepare('SELECT * FROM staff WHERE id=?').get(result.lastInsertRowid);
    return res.status(201).json({ success: true, staff: member });
  } catch (err: any) {
    if (err.message?.includes('UNIQUE')) return res.status(409).json({ success: false, message: 'Employee ID already exists' });
    throw err;
  }
});

router.patch('/:id', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  const { department, position, shift, rating, is_on_duty } = req.body;
  db.prepare(`
    UPDATE staff SET
      department=COALESCE(?,department),
      position=COALESCE(?,position),
      shift=COALESCE(?,shift),
      rating=COALESCE(?,rating),
      is_on_duty=COALESCE(?,is_on_duty),
      updated_at=datetime('now')
    WHERE id=?
  `).run(department||null, position||null, shift||null, rating??null, is_on_duty??null, req.params.id);
  const member = db.prepare('SELECT * FROM staff WHERE id=?').get(req.params.id);
  return res.json({ success: true, staff: member });
});

router.delete('/:id', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  db.prepare('DELETE FROM staff WHERE id=?').run(req.params.id);
  return res.json({ success: true, message: 'Staff removed' });
});

export default router;
