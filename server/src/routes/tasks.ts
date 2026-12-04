import { Router, Request, Response } from 'express';
import { Task } from '../models/Task';
import { v4 as uuidv4 } from 'uuid';

const router = Router();

// Query params: type, status
router.get('/', async (req: Request, res: Response) => {
  const filter: Record<string, unknown> = {};
  if (req.query.type)   filter.type   = String(req.query.type);
  if (req.query.status) filter.status = String(req.query.status);

  const tasks = await Task.find(filter).sort({ isStarred: -1, createdAt: -1 });
  res.json({ success: true, data: tasks });
});

// ── GET /api/tasks/:id ─────────────────────────────────────────
router.get('/:id', async (req: Request, res: Response) => {
  const task = await Task.findOne({ id: req.params.id });
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  res.json({ success: true, data: task });
});

// ── POST /api/tasks ────────────────────────────────────────────
router.post('/', async (req: Request, res: Response) => {
  const taskData = {
    ...req.body,
    id: req.body.id ?? uuidv4(),
    createdAt: req.body.createdAt ?? new Date(),
  };
  const task = await Task.create(taskData);
  res.status(201).json({ success: true, data: task });
});

// ── PUT /api/tasks/:id ─────────────────────────────────────────
router.put('/:id', async (req: Request, res: Response) => {
  const { _id, __v, id: _bodyId, createdAt: _ca, updatedAt: _ua, ...safePatch } = req.body as Record<string, unknown>;
  const task = await Task.findOneAndUpdate(
    { id: req.params.id },
    { $set: safePatch },
    { new: true, runValidators: true }
  );
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  res.json({ success: true, data: task });
});

// ── PATCH /api/tasks/:id/status ────────────────────────────────
router.patch('/:id/status', async (req: Request, res: Response) => {
  const { status, notes } = req.body as { status: string; notes?: string };
  const update: Record<string, unknown> = { status };
  if (notes !== undefined) update.notes = notes;
  if (status === 'completed') update.completedAt = new Date();
  else update.completedAt = null;

  const task = await Task.findOneAndUpdate(
    { id: req.params.id },
    { $set: update },
    { new: true }
  );
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  res.json({ success: true, data: task });
});

// ── PATCH /api/tasks/:id/toggle-date ───────────────────────────
router.patch('/:id/toggle-date', async (req: Request, res: Response) => {
  const { date } = req.body as { date: string };
  const task = await Task.findOne({ id: req.params.id });
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  if (!task.completedDates) {
    task.completedDates = [];
  }
  const index = task.completedDates.indexOf(date);
  if (index === -1) {
    task.completedDates.push(date);
  } else {
    task.completedDates.splice(index, 1);
  }
  await task.save();
  res.json({ success: true, data: task });
});

// ── PATCH /api/tasks/:id/star ──────────────────────────────────
router.patch('/:id/star', async (req: Request, res: Response) => {
  const task = await Task.findOne({ id: req.params.id });
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  task.isStarred = !task.isStarred;
  await task.save();
  res.json({ success: true, data: task });
});

// ── PATCH /api/tasks/:id/subtask/:subId ────────────────────────
router.patch('/:id/subtask/:subId', async (req: Request, res: Response) => {
  const task = await Task.findOne({ id: req.params.id });
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  const sub = task.subTasks.find(s => s.id === req.params.subId);
  if (!sub) {
    res.status(404).json({ success: false, message: 'Subtask not found' });
    return;
  }
  sub.completed = !sub.completed;
  await task.save();
  res.json({ success: true, data: task });
});

// ── POST /api/tasks/:id/topics ─────────────────────────────────
router.post('/:id/topics', async (req: Request, res: Response) => {
  const { id: topicId, text, createdAt } = req.body as { id?: string; text: string; createdAt?: string };
  if (!text?.trim()) {
    res.status(400).json({ success: false, message: 'Topic text is required' });
    return;
  }
  const task = await Task.findOne({ id: req.params.id });
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  if (!task.topics) task.topics = [];
  task.topics.push({
    id: topicId ?? uuidv4(),
    text: text.trim(),
    createdAt: createdAt ?? new Date().toISOString(),
  });
  await task.save();
  res.json({ success: true, data: task });
});

// ── DELETE /api/tasks/:id/topics/:topicId ──────────────────────
router.delete('/:id/topics/:topicId', async (req: Request, res: Response) => {
  const task = await Task.findOne({ id: req.params.id });
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  task.topics = (task.topics ?? []).filter(tp => tp.id !== req.params.topicId);
  await task.save();
  res.json({ success: true, data: task });
});

// ── DELETE /api/tasks/:id ──────────────────────────────────────
router.delete('/:id', async (req: Request, res: Response) => {
  const task = await Task.findOneAndDelete({ id: req.params.id });
  if (!task) {
    res.status(404).json({ success: false, message: 'Task not found' });
    return;
  }
  res.json({ success: true, message: 'Task deleted' });
});

// ── POST /api/tasks/reset-daily ────────────────────────────────
// Resets all daily tasks to pending, removes completed recovered tasks
router.post('/reset-daily', async (_req: Request, res: Response) => {
  // Remove completed recovered tasks
  await Task.deleteMany({ recoveredFrom: { $exists: true, $ne: null }, status: 'completed' });

  // Reset daily tasks
  const result = await Task.updateMany(
    { type: 'daily', recoveredFrom: { $exists: false } },
    { $set: { status: 'pending', completedAt: null } }
  );
  res.json({ success: true, message: `Reset ${result.modifiedCount} daily tasks` });
});

// ── POST /api/tasks/bulk ───────────────────────────────────────
// Seed / bulk-insert default tasks
router.post('/bulk', async (req: Request, res: Response) => {
  const tasks = req.body as unknown[];
  const ops = (tasks as Array<Record<string, unknown>>).map(t => ({
    updateOne: {
      filter: { id: t.id },
      update: { $setOnInsert: t },
      upsert: true,
    },
  }));
  const result = await Task.bulkWrite(ops);
  res.status(201).json({ success: true, upserted: result.upsertedCount });
});

export default router;
