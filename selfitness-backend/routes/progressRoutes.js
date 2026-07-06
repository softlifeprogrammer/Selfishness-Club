const express = require('express');
const router = express.Router();
const Progress = require('../models/progress');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, async (req, res) => {
  try {
    const entries = await Progress.find({ userId: req.userId }).sort({ date: 1 });
    res.json(entries);
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { date, exercise, sets, reps, weight, duration, notes } = req.body;
    if (!date || !exercise) {
      return res.status(400).json({ message: 'Date and exercise are required' });
    }
    const entry = new Progress({ userId: req.userId, date, exercise, sets, reps, weight, duration, notes });
    await entry.save();
    res.status(201).json(entry);
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const entry = await Progress.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    if (!entry) return res.status(404).json({ message: 'Entry not found' });
    res.json({ message: 'Entry deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
