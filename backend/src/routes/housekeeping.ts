import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';
import { broadcast } from '../sse';

const router = Router();

// GET /api/housekeeping
router.get('/', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const { status, priority, assigned_to, room_number } = req.query;
  const user = (req as any).user;
  let q = 'SELECT * FROM housekeeping_tasks WHERE 1=1';
  const p: any[] = [];
  if (user.role === 'staff') { q += ' AND assigned_to=?'; p.push(user.id); }
  if (status) { q += ' AND status=?'; p.push(status); }
  if (priority) { q += ' AND priority=?'; p.push(priority); }
  if (assigned_to) { q += ' AND assigned_to=?'; p.push(assigned_to); }
  if (room_number) { q += ' AND room_number=?'; p.push(room_number); }
  q += ' ORDER BY CASE priority WHEN "urgent" THEN 1 WHEN "high" THEN 2 WHEN "normal" THEN 3 ELSE 4 END, created_at DESC';
  return res.json({ success: true, tasks: db.prepare(q).all(...p) });
});

// GET /api/housekeeping/stats
router.get('/stats', authenticate, requireRole('admin','staff'), (_req, res) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status='pending' THEN 1 ELSE 0 END) as pending,
      SUM(CASE WHEN status='in_progress' THEN 1 ELSE 0 END) as in_progress,
      SUM(CASE WHEN status='completed' THEN 1 ELSE 0 END) as completed,
      SUM(CASE WHEN priority='urgent' THEN 1 ELSE 0 END) as urgent
    FROM housekeeping_tasks
  `).get();
  return res.json({ success: true, stats });
});

// POST /api/housekeeping
router.post('/', authenticate, requireRole('admin','staff'), (req: Request, res: Response) => {
  const db = getDb();
  const { room_id, room_number, task_type, priority, assigned_to, assigned_name, notes, scheduled_at } = req.body;
  if (!room_number || !task_type) return res.status(400).json({ success: false, message: 'room_number and task_type required' });
  const result = db.prepare(`
    INSERT INTO housekeeping_tasks (room_id, room_number, task_type, priority, assigned_to, assigned_name, notes, scheduled_at)
    VALUES (?,?,?,?,?,?,?,?)
  `).run(room_id||null, room_number, task_type, priority||'normal', assigned_to||null, assigned_name||null, notes||null, scheduled_at||null);
  const task = db.prepare('SELECT * FROM housekeeping_tasks WHERE id=?').get(result.lastInsertRowid);
  broadcast('housekeeping-task', { task }, (c) => c.role === 'admin' || c.role === 'staff');
  return res.status(201).json({ success: true, task });
});

// PATCH /api/housekeeping/:id
router.patch('/:id', authenticate, (req: Request, res: Response) => {
  const db = getDb();
  const { status, notes, assigned_to, assigned_name, priority } = req.body;
  const updates: string[] = [];
  const params: any[] = [];
  if (status) {
    updates.push('status=?'); params.push(status);
    if (status === 'in_progress') { updates.push("started_at=datetime('now')"); }
    if (status === 'completed') { updates.push("completed_at=datetime('now')"); }
  }
  if (notes !== undefined) { updates.push('notes=?'); params.push(notes); }
  if (assigned_to) { updates.push('assigned_to=?'); params.push(assigned_to); }
  if (assigned_name) { updates.push('assigned_name=?'); params.push(assigned_name); }
  if (priority) { updates.push('priority=?'); params.push(priority); }
  updates.push("updated_at=datetime('now')");
  params.push(req.params.id);
  db.prepare(`UPDATE housekeeping_tasks SET ${updates.join(',')} WHERE id=?`).run(...params);
  const task = db.prepare('SELECT * FROM housekeeping_tasks WHERE id=?').get(req.params.id);
  if (status === 'completed') {
    const t = task as any;
    db.prepare("UPDATE rooms SET status='available', updated_at=datetime('now') WHERE room_number=?").run(t.room_number);
  }
  broadcast('housekeeping-update', { task });
  return res.json({ success: true, task });
});

// DELETE /api/housekeeping/:id
router.delete('/:id', authenticate, requireRole('admin'), (req: Request, res: Response) => {
  const db = getDb();
  db.prepare('DELETE FROM housekeeping_tasks WHERE id=?').run(req.params.id);
  return res.json({ success: true, message: 'Task deleted' });
});

export default router;
