import { Router, Request, Response } from 'express';
import { Settings } from '../models/Settings';

const router = Router();

const USER_ID = 'default'; // Single-user; ready to swap with JWT auth

// ── GET /api/settings ──────────────────────────────────────────
router.get('/', async (_req: Request, res: Response) => {
  let settings = await Settings.findOne({ userId: USER_ID });
  if (!settings) {
    settings = await Settings.create({ userId: USER_ID });
  }
  res.json({ success: true, data: settings });
});

// ── PUT /api/settings ──────────────────────────────────────────
router.put('/', async (req: Request, res: Response) => {
  const settings = await Settings.findOneAndUpdate(
    { userId: USER_ID },
    { $set: req.body },
    { new: true, upsert: true, runValidators: true }
  );
  res.json({ success: true, data: settings });
});

export default router;
