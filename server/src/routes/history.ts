import { Router, Request, Response } from 'express';
import { DayRecord } from '../models/DayRecord';

const router = Router();

// ── GET /api/history ───────────────────────────────────────────
// Query: ?from=YYYY-MM-DD&to=YYYY-MM-DD&limit=30
router.get('/', async (req: Request, res: Response) => {
  const { from, to, limit } = req.query;
  const filter: Record<string, unknown> = {};

  if (from || to) {
    filter.date = {};
    if (from) (filter.date as Record<string, string>)['$gte'] = String(from);
    if (to)   (filter.date as Record<string, string>)['$lte'] = String(to);
  }

  const records = await DayRecord.find(filter)
    .sort({ date: -1 })
    .limit(limit ? Number(limit) : 90);

  res.json({ success: true, data: records });
});

// ── GET /api/history/:date ─────────────────────────────────────
router.get('/:date', async (req: Request, res: Response) => {
  const record = await DayRecord.findOne({ date: req.params.date });
  if (!record) {
    res.status(404).json({ success: false, message: 'No record for this date' });
    return;
  }
  res.json({ success: true, data: record });
});

// ── POST /api/history ──────────────────────────────────────────
// Upsert — create or update today's record
router.post('/', async (req: Request, res: Response) => {
  const { date, earned, max, tasks } = req.body as {
    date: string;
    earned: number;
    max: number;
    tasks: { id: string; status: string; score: number }[];
  };

  const record = await DayRecord.findOneAndUpdate(
    { date },
    { $set: { date, earned, max, tasks } },
    { new: true, upsert: true, runValidators: true }
  );
  res.status(201).json({ success: true, data: record });
});

// ── DELETE /api/history/:date ──────────────────────────────────
router.delete('/:date', async (req: Request, res: Response) => {
  await DayRecord.findOneAndDelete({ date: req.params.date });
  res.json({ success: true, message: 'Record deleted' });
});

// ── GET /api/history/stats/weekly ─────────────────────────────
router.get('/stats/weekly', async (_req: Request, res: Response) => {
  const last7 = await DayRecord.find()
    .sort({ date: -1 })
    .limit(7)
    .lean();

  const avg = last7.reduce((sum, r) => sum + (r.max > 0 ? (r.earned / r.max) * 100 : 0), 0) / (last7.length || 1);

  const best = last7.reduce<typeof last7[0] | null>((b, r) => {
    if (!b) return r;
    const bPct = b.max > 0 ? b.earned / b.max : 0;
    const rPct = r.max > 0 ? r.earned / r.max : 0;
    return rPct > bPct ? r : b;
  }, null);

  const worst = last7.reduce<typeof last7[0] | null>((b, r) => {
    if (!b) return r;
    const bPct = b.max > 0 ? b.earned / b.max : 1;
    const rPct = r.max > 0 ? r.earned / r.max : 1;
    return rPct < bPct ? r : b;
  }, null);

  res.json({
    success: true,
    data: {
      avgScore: Math.round(avg),
      bestDay: best,
      worstDay: worst,
      records: last7.reverse(),
    },
  });
});

export default router;
