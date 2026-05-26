import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';
import { broadcast } from '../sse';

const router = Router();

function genCardUid() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let uid = 'KC-';
  for (let i = 0; i < 8; i++) uid += chars[Math.floor(Math.random() * chars.length)];
  return uid;
}

// GET /api/keycards
router.get('/', authenticate, requireRole('admin','staff'), (req: Request, res: Response) => {
  const db = getDb();
  const { status, type, room_number } = req.query;
  let q = 'SELECT * FROM key_cards WHERE 1=1';
  const p: any[] = [];
  if (status) { q += ' AND status=?'; p.push(status); }
  if (type) { q += ' AND type=?'; p.push(type); }
  if (room_number) { q += ' AND room_number=?'; p.push(room_number); }
  q += ' ORDER BY created_at DESC';
  return res.json({ success: true, keycards: db.prepare(q).all(...p) });
});

// GET /api/keycards/stats
router.get('/stats', authenticate, requireRole('admin','staff'), (req: Request, res: Response) => {
  const db = getDb();
  const stats = db.prepare(`
    SELECT
      COUNT(*) as total,
      SUM(CASE WHEN status='active' THEN 1 ELSE 0 END) as active,
      SUM(CASE WHEN status='inactive' THEN 1 ELSE 0 END) as inactive,
      SUM(CASE WHEN status='lost' THEN 1 ELSE 0 END) as lost,
      SUM(CASE WHEN status='expired' THEN 1 ELSE 0 END) as expired,
      SUM(CASE WHEN type='guest' THEN 1 ELSE 0 END) as guest_cards,
      SUM(CASE WHEN type='staff' THEN 1 ELSE 0 END) as staff_cards,
      SUM(CASE WHEN type='master' THEN 1 ELSE 0 END) as master_cards
    FROM key_cards
  `).get();
  const logStats = db.prepare(`
    SELECT
      COUNT(*) as total_logs,
      SUM(CASE WHEN result='denied' THEN 1 ELSE 0 END) as denied,
      SUM(CASE WHEN is_override=1 THEN 1 ELSE 0 END) as overrides
    FROM access_logs
  `).get();
  return res.json({ success: true, stats: { ...stats as any, ...logStats as any } });
});

// GET /api/keycards/:id
router.get('/:id', authenticate, requireRole('admin','staff'), (req: Request, res: Response) => {
  const db = getDb();
  const card = db.prepare('SELECT * FROM key_cards WHERE id=? OR card_uid=?').get(req.params.id, req.params.id);
  if (!card) return res.status(404).json({ success: false, message: 'Key card not found' });
  return res.json({ success: true, keycard: card });
});

// POST /api/keycards
router.post('/', authenticate, requireRole('admin','staff'), (req: Request, res: Response) => {
  const db = getDb();
  const { type = 'guest', assigned_to, assigned_to_id, room_id, room_number, expires_at, notes } = req.body;
  const card_uid = genCardUid();
  const result = db.prepare(`
    INSERT INTO key_cards (card_uid, type, assigned_to, assigned_to_id, room_id, room_number, expires_at, notes)
    VALUES (?,?,?,?,?,?,?,?)
  `).run(card_uid, type, assigned_to||null, assigned_to_id||null, room_id||null, room_number||null, expires_at||null, notes||null);
  const card = db.prepare('SELECT * FROM key_cards WHERE id=?').get(result.lastInsertRowid);
  broadcast('keycard-issued', { card }, (c) => c.role === 'admin' || c.role === 'staff');
  return res.status(201).json({ success: true, keycard: card });
});

// PATCH /api/keycards/:id
router.patch('/:id', authenticate, requireRole('admin','staff'), (req: Request, res: Response) => {
  const db = getDb();
  const { status, assigned_to, room_number, expires_at, notes } = req.body;
  db.prepare(`
    UPDATE key_cards SET
      status=COALESCE(?,status),
      assigned_to=COALESCE(?,assigned_to),
      room_number=COALESCE(?,room_number),
      expires_at=COALESCE(?,expires_at),
      notes=COALESCE(?,notes),
      updated_at=datetime('now')
    WHERE id=?
  `).run(status||null, assigned_to||null, room_number||null, expires_at||null, notes||null, req.params.id);
  const card = db.prepare('SELECT * FROM key_cards WHERE id=?').get(req.params.id);
  return res.json({ success: true, keycard: card });
});

// DELETE /api/keycards/:id
router.delete('/:id', authenticate, requireRole('admin'), (req: Request, res: Response) => {
  const db = getDb();
  db.prepare("UPDATE key_cards SET status='inactive', updated_at=datetime('now') WHERE id=?").run(req.params.id);
  return res.json({ success: true, message: 'Key card deactivated' });
});

// POST /api/keycards/validate
router.post('/validate', (req: Request, res: Response) => {
  const db = getDb();
  const { card_uid, room_number, action = 'entry' } = req.body;
  if (!card_uid || !room_number) return res.status(400).json({ success: false, message: 'card_uid and room_number required' });

  const card: any = db.prepare('SELECT * FROM key_cards WHERE card_uid=?').get(card_uid);
  const room: any = db.prepare('SELECT id FROM rooms WHERE room_number=?').get(room_number);

  let result: 'granted'|'denied' = 'denied';
  let reason = '';

  if (!card) { reason = 'Card not found'; }
  else if (card.status === 'lost') { reason = 'Card reported lost'; }
  else if (card.status === 'expired' || card.status === 'inactive') { reason = `Card ${card.status}`; }
  else if (card.expires_at && new Date(card.expires_at) < new Date()) {
    reason = 'Key card has expired';
    db.prepare("UPDATE key_cards SET status='expired' WHERE id=?").run(card.id);
  }
  else if (card.type !== 'master' && card.room_number && card.room_number !== room_number) {
    reason = 'Card not authorised for this room';
  }
  else { result = 'granted'; reason = 'Access granted'; }

  // Log
  db.prepare(`
    INSERT INTO access_logs (key_card_id, card_uid, room_id, room_number, action, result, reason, is_override)
    VALUES (?,?,?,?,?,?,?,0)
  `).run(card?.id||null, card_uid, room?.id||null, room_number, action, result, reason);

  broadcast('access-event', { card_uid, room_number, action, result, reason }, (c) => c.role === 'admin' || c.role === 'staff');
  return res.json({ success: true, result, reason });
});

// POST /api/keycards/override
router.post('/override', authenticate, requireRole('admin','staff'), (req: Request, res: Response) => {
  const db = getDb();
  const { master_card_uid, room_number, reason = 'Admin override' } = req.body;
  const user = (req as any).user;
  const master: any = db.prepare("SELECT * FROM key_cards WHERE card_uid=? AND type='master' AND status='active'").get(master_card_uid);
  if (!master) return res.status(403).json({ success: false, message: 'Invalid master card' });
  const room: any = db.prepare('SELECT id FROM rooms WHERE room_number=?').get(room_number);
  db.prepare(`
    INSERT INTO access_logs (key_card_id, card_uid, room_id, room_number, action, result, reason, performed_by, is_override)
    VALUES (?,?,?,?,'override','granted',?,?,1)
  `).run(master.id, master_card_uid, room?.id||null, room_number, reason, user.name);
  broadcast('access-override', { room_number, reason, performed_by: user.name });
  return res.json({ success: true, result: 'granted', reason });
});

export default router;
