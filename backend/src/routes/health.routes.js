import { Router } from 'express';

const router = Router();

// GET /api/health  ->  { "ok": true }   (lets you check that the server is running)
router.get('/health', (_req, res) => res.json({ ok: true }));

export default router;
