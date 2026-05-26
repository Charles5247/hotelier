import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';

const router = Router();

// GET /api/verification - list all KYC/verification requests (admin)
router.get('/', authenticate, requireRole('admin', 'staff'), (req: Request, res: Response) => {
  try {
    const db = getDb();
    const { status, page = '1', limit = '20' } = req.query as any;
    const offset = (parseInt(page) - 1) * parseInt(limit);
    let where = '';
    const params: any[] = [];
    if (status) { where = 'WHERE v.status = ?'; params.push(status); }
    const rows = db.prepare(`
      SELECT v.*, u.name as user_name, u.email as user_email, u.role as user_role
      FROM verifications v
      LEFT JOIN users u ON v.user_id = u.id
      ${where}
      ORDER BY v.created_at DESC
      LIMIT ? OFFSET ?
    `).all(...params, parseInt(limit), offset);
    const total = (db.prepare(`SELECT COUNT(*) as c FROM verifications v ${where}`).get(...params) as any).c;
    return res.json({ success: true, data: rows, pagination: { page: parseInt(page), limit: parseInt(limit), total } });
  } catch (err) {
    console.error('Verification list error:', err);
    return res.status(500).json({ success: false, message: 'Failed to fetch verifications' });
  }
});

// POST /api/verification/submit - guest submits KYC docs
router.post('/submit', authenticate, async (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const { doc_type, doc_number, doc_url, selfie_url } = req.body;
    if (!doc_type || !doc_number) {
      return res.status(400).json({ success: false, message: 'Document type and number required' });
    }
    const db = getDb();
    // Ensure table exists
    db.exec(`
      CREATE TABLE IF NOT EXISTS verifications (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        user_id INTEGER NOT NULL REFERENCES users(id),
        doc_type TEXT NOT NULL,
        doc_number TEXT NOT NULL,
        doc_url TEXT,
        selfie_url TEXT,
        status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
        reviewer_id INTEGER REFERENCES users(id),
        reviewer_notes TEXT,
        submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
        reviewed_at TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
      );
    `);
    const existing = db.prepare('SELECT id, status FROM verifications WHERE user_id = ? AND status = ?').get(user.id, 'pending');
    if (existing) return res.status(409).json({ success: false, message: 'A pending verification already exists' });
    const result = db.prepare(`
      INSERT INTO verifications (user_id, doc_type, doc_number, doc_url, selfie_url)
      VALUES (?, ?, ?, ?, ?)
    `).run(user.id, doc_type, doc_number, doc_url || null, selfie_url || null);
    return res.status(201).json({ success: true, message: 'Verification submitted', id: result.lastInsertRowid });
  } catch (err) {
    console.error('Verification submit error:', err);
    return res.status(500).json({ success: false, message: 'Submission failed' });
  }
});

// GET /api/verification/status - get own verification status
router.get('/status', authenticate, (req: Request, res: Response) => {
  try {
    const user = (req as any).user;
    const db = getDb();
    db.exec(`CREATE TABLE IF NOT EXISTS verifications (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id),
      doc_type TEXT NOT NULL, doc_number TEXT NOT NULL, doc_url TEXT, selfie_url TEXT,
      status TEXT NOT NULL DEFAULT 'pending', reviewer_id INTEGER REFERENCES users(id),
      reviewer_notes TEXT, submitted_at TEXT NOT NULL DEFAULT (datetime('now')),
      reviewed_at TEXT, created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );`);
    const record = db.prepare('SELECT * FROM verifications WHERE user_id = ? ORDER BY created_at DESC LIMIT 1').get(user.id);
    return res.json({ success: true, data: record || null });
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Failed to fetch status' });
  }
});

// PATCH /api/verification/:id/review - admin approves or rejects
router.patch('/:id/review', authenticate, requireRole('admin'), async (req: Request, res: Response) => {
  try {
    const reviewer = (req as any).user;
    const { id } = req.params;
    const { status, notes } = req.body;
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ success: false, message: 'Status must be approved or rejected' });
    }
    const db = getDb();
    const v = db.prepare('SELECT * FROM verifications WHERE id = ?').get(id);
    if (!v) return res.status(404).json({ success: false, message: 'Verification not found' });
    db.prepare(`
      UPDATE verifications SET status=?, reviewer_id=?, reviewer_notes=?, reviewed_at=datetime('now'), updated_at=datetime('now') WHERE id=?
    `).run(status, reviewer.id, notes || null, id);
    if (status === 'approved') {
      db.prepare("UPDATE users SET is_verified=1, updated_at=datetime('now') WHERE id=?").run((v as any).user_id);
    }
    return res.json({ success: true, message: `Verification ${status}` });
  } catch (err) {
    console.error('Review error:', err);
    return res.status(500).json({ success: false, message: 'Review failed' });
  }
});

export default router;
