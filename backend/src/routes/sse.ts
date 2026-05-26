import { Router, Request, Response } from 'express';
import { sseHandler, getConnectedCount } from '../sse';

const router = Router();

// GET /api/sse/events - SSE stream
router.get('/events', (req: Request, res: Response) => {
  sseHandler(req, res);
});

// GET /api/sse/stats
router.get('/stats', (_req, res) => {
  res.json({ success: true, connected_clients: getConnectedCount() });
});

export default router;
