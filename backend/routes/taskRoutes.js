const router = require('express').Router();
const mongoose = require('mongoose');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

router.use(auth);

const validId = (id) => mongoose.Types.ObjectId.isValid(id);

router.get('/', async (req, res, next) => {
  try {
    const filter = { user: req.userId };
    if (req.query.completed !== undefined) {
      if (!['true', 'false'].includes(req.query.completed))
        return res.status(400).json({ error: 'completed must be true or false' });
      filter.isCompleted = req.query.completed === 'true';
    }
    res.json(await Task.find(filter).sort({ createdAt: -1 }));
  } catch (e) {
    next(e);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, description = '', dueDate = null } = req.body;
    if (typeof title !== 'string' || !title.trim())
      return res.status(400).json({ error: 'A non-empty title is required.' });
    const task = await Task.create({
      user: req.userId,
      title: title.trim(),
      description,
      dueDate: dueDate || null,
    });
    res.status(201).json(task);
  } catch (e) {
    next(e);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id))
      return res.status(400).json({ error: 'Invalid task ID.' });
    const task = await Task.findOne({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ error: 'Task not found.' });
    res.json(task);
  } catch (e) {
    next(e);
  }
});

async function update(req, res, next) {
  try {
    if (!validId(req.params.id))
      return res.status(400).json({ error: 'Invalid task ID.' });
    const allowed = ['title', 'description', 'isCompleted', 'dueDate'];
    const updates = {};
    for (const f of allowed)
      if (Object.hasOwn(req.body, f)) updates[f] = req.body[f];
    if (!Object.keys(updates).length)
      return res.status(400).json({ error: 'Provide at least one valid task field.' });
    if (
      updates.title !== undefined &&
      (typeof updates.title !== 'string' || !updates.title.trim())
    )
      return res.status(400).json({ error: 'Title must not be empty.' });
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      updates,
      { new: true, runValidators: true }
    );
    if (!task) return res.status(404).json({ error: 'Task not found.' });
    res.json(task);
  } catch (e) {
    next(e);
  }
}

router.patch('/:id', update);
router.put('/:id', update);

router.delete('/:id', async (req, res, next) => {
  try {
    if (!validId(req.params.id))
      return res.status(400).json({ error: 'Invalid task ID.' });
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
    if (!task) return res.status(404).json({ error: 'Task not found.' });
    res.json({ message: 'Task deleted successfully.' });
  } catch (e) {
    next(e);
  }
});

module.exports = router;