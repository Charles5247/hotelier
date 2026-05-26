import { Router, Request, Response } from 'express';
import { getDb } from '../lib/db';
import { authenticate, requireRole } from '../auth';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

function genPayRef() { return 'PAY' + uuidv4().slice(0,8).toUpperCase(); }

// Initiate payment
router.post('/initiate', authenticate, async (req: Request, res: Response) => {
  const db = getDb();
  const user = (req as any).user;
  const { booking_id, amount, currency = 'NGN', method, provider = 'paystack' } = req.body;
  if (!booking_id || !amount || !method) return res.status(400).json({ success: false, message: 'booking_id, amount, method required' });
  const booking: any = db.prepare('SELECT * FROM bookings WHERE id=?').get(booking_id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  const pay_ref = genPayRef();
  db.prepare(`INSERT INTO payments (payment_ref, booking_id, guest_id, amount, currency, method, provider, status) VALUES (?,?,?,?,?,?,?,'pending')`)
    .run(pay_ref, booking_id, user.id, amount, currency, method, provider);

  // In production, call Paystack/Flutterwave APIs here
  // For now return a mock authorization URL
  const mockAuthUrl = `https://checkout.paystack.com/mock_${pay_ref}`;
  return res.json({ success: true, payment_ref: pay_ref, authorization_url: mockAuthUrl, provider });
});

// Verify payment (webhook / manual verify)
router.post('/verify/:ref', authenticate, async (req: Request, res: Response) => {
  const db = getDb();
  const { ref } = req.params;
  const payment: any = db.prepare('SELECT * FROM payments WHERE payment_ref=?').get(ref);
  if (!payment) return res.status(404).json({ success: false, message: 'Payment not found' });

  // Mock verification success
  db.prepare("UPDATE payments SET status='success', updated_at=datetime('now') WHERE payment_ref=?").run(ref);
  db.prepare("UPDATE bookings SET payment_status='paid', status='confirmed', payment_ref=?, updated_at=datetime('now') WHERE id=?")
    .run(ref, payment.booking_id);

  return res.json({ success: true, message: 'Payment verified', status: 'success' });
});

// Paystack webhook
router.post('/webhook/paystack', (req: Request, res: Response) => {
  const event = req.body;
  if (event.event === 'charge.success') {
    const db = getDb();
    const ref = event.data?.reference;
    db.prepare("UPDATE payments SET status='success', provider_ref=?, updated_at=datetime('now') WHERE payment_ref=?").run(ref, ref);
    db.prepare("UPDATE bookings SET payment_status='paid', status='confirmed', updated_at=datetime('now') WHERE payment_ref=?").run(ref);
  }
  return res.sendStatus(200);
});

// GET /api/payments
router.get('/', authenticate, requireRole('admin'), (req, res) => {
  const db = getDb();
  const payments = db.prepare('SELECT * FROM payments ORDER BY created_at DESC LIMIT 100').all();
  return res.json({ success: true, payments });
});

export default router;
