const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const Progress = require('../models/progress');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const progressRules = [
    body('date').notEmpty().withMessage('Date is required')
        .isISO8601().withMessage('Date must be a valid date (YYYY-MM-DD)').toDate(),
    body('exercise').trim().notEmpty().withMessage('Exercise name is required')
        .isLength({ max: 120 }).withMessage('Exercise name too long'),
    body('sets').optional().isInt({ min: 0, max: 999 }).withMessage('Sets must be 0–999'),
    body('reps').optional().isInt({ min: 0, max: 9999 }).withMessage('Reps must be 0–9999'),
    body('weight').optional().isFloat({ min: 0, max: 9999 }).withMessage('Weight must be 0–9999'),
    body('duration').optional().isInt({ min: 0, max: 9999 }).withMessage('Duration must be 0–9999 minutes'),
    body('notes').optional().trim().isLength({ max: 500 }).withMessage('Notes must be under 500 characters'),
];

router.get('/', protect, async (req, res) => {
    try {
        const entries = await Progress.find({ userId: req.userId }).sort({ date: 1 });
        res.json(entries);
    } catch (err) {
        console.error('Get progress error:', err);
        res.status(500).json({ message: 'Could not fetch progress entries' });
    }
});

router.post('/', protect, progressRules, validate, async (req, res) => {
    try {
        const { date, exercise, sets, reps, weight, duration, notes } = req.body;
        const entry = new Progress({ userId: req.userId, date, exercise, sets, reps, weight, duration, notes });
        await entry.save();
        res.status(201).json(entry);
    } catch (err) {
        console.error('Create progress error:', err);
        res.status(500).json({ message: 'Could not save progress entry' });
    }
});

router.delete('/:id', protect,
    param('id').isMongoId().withMessage('Invalid entry ID'),
    validate,
    async (req, res) => {
        try {
            const entry = await Progress.findOneAndDelete({ _id: req.params.id, userId: req.userId });
            if (!entry) return res.status(404).json({ message: 'Entry not found' });
            res.json({ message: 'Entry deleted' });
        } catch (err) {
            console.error('Delete progress error:', err);
            res.status(500).json({ message: 'Could not delete entry' });
        }
    }
);

module.exports = router;
