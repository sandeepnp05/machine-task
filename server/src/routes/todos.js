import { Router } from 'express';
import mongoose from 'mongoose';
import Todo from '../models/Todo.js';

const router = Router();
const VALID_STATUSES = ['pending', 'in-progress', 'completed'];
const MAX_PAGE_SIZE = 100;

const parsePagination = (req) => {
  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 5) || 5, 1), MAX_PAGE_SIZE);
  return { page, limit };
};

const validateStatus = (value) => {
  if (!value) return undefined;
  if (!VALID_STATUSES.includes(value)) {
    const err = new Error('Invalid status');
    err.status = 400;
    throw err;
  }
  return value;
};

const ensureObjectId = (id) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    const err = new Error('Invalid todo id');
    err.status = 400;
    throw err;
  }
};

router.get('/', async (req, res, next) => {
  try {
    const { page, limit } = parsePagination(req);
    const statusFilter = validateStatus(req.query.status);

    const query = statusFilter ? { status: statusFilter } : {};
    const [items, total] = await Promise.all([
      Todo.find(query)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
      Todo.countDocuments(query)
    ]);

    res.json({
      data: items,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const title = (req.body.title || '').trim();
    const description = (req.body.description || '').trim();
    const status = validateStatus(req.body.status) || 'pending';

    if (!title) {
      return res.status(400).json({ message: 'Title is required' });
    }

    const todo = await Todo.create({ title, description, status });
    res.status(201).json(todo);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    ensureObjectId(req.params.id);

    const updates = {};
    if (req.body.title !== undefined) updates.title = (req.body.title || '').trim();
    if (req.body.description !== undefined) updates.description = (req.body.description || '').trim();
    if (req.body.status !== undefined) updates.status = validateStatus(req.body.status);

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: 'No fields provided to update' });
    }

    const todo = await Todo.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true
    });

    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }

    res.json(todo);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    ensureObjectId(req.params.id);
    const todo = await Todo.findByIdAndDelete(req.params.id);
    if (!todo) {
      return res.status(404).json({ message: 'Todo not found' });
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

export default router;
