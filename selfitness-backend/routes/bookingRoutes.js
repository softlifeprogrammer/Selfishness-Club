const express = require('express');
const { body, param } = require('express-validator');
const router = express.Router();
const Booking = require('../models/booking');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

const bookingRules = [
    body('type').isIn(['class', 'trainer']).withMessage('Type must be "class" or "trainer"'),
    body('name').trim().notEmpty().withMessage('Name is required')
        .isLength({ max: 120 }).withMessage('Name too long'),
    body('date').notEmpty().withMessage('Date is required')
        .isISO8601().withMessage('Date must be a valid date (YYYY-MM-DD)').toDate(),
    body('time').trim().notEmpty().withMessage('Time is required')
        .matches(/^\d{2}:\d{2}$/).withMessage('Time must be in HH:MM format'),
];

router.get('/', protect, async (req, res) => {
    try {
        const bookings = await Booking.find({ userId: req.userId }).sort({ date: -1 });
        res.json(bookings);
    } catch (err) {
        console.error('Get bookings error:', err);
        res.status(500).json({ message: 'Could not fetch bookings' });
    }
});

router.post('/', protect, bookingRules, validate, async (req, res) => {
    try {
        const { type, name, date, time } = req.body;
        const booking = new Booking({ userId: req.userId, type, name, date, time });
        await booking.save();
        res.status(201).json(booking);
    } catch (err) {
        console.error('Create booking error:', err);
        res.status(500).json({ message: 'Could not create booking' });
    }
});

router.delete('/:id', protect,
    param('id').isMongoId().withMessage('Invalid booking ID'),
    validate,
    async (req, res) => {
        try {
            const booking = await Booking.findOne({ _id: req.params.id, userId: req.userId });
            if (!booking) return res.status(404).json({ message: 'Booking not found' });
            booking.status = 'cancelled';
            await booking.save();
            res.json({ message: 'Booking cancelled' });
        } catch (err) {
            console.error('Cancel booking error:', err);
            res.status(500).json({ message: 'Could not cancel booking' });
        }
    }
);

module.exports = router;
