const express = require('express');
const { body } = require('express-validator');
const path = require('path');
const fs = require('fs');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');
const upload = require('../middleware/upload');
const User = require('../models/user');

/* ── Validation rules ── */
const signUpRules = [
    body('username').trim().notEmpty().withMessage('Username is required')
        .isLength({ min: 3, max: 30 }).withMessage('Username must be 3–30 characters')
        .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username may only contain letters, numbers and underscores'),
    body('email').trim().notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Enter a valid email address').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required')
        .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
        .matches(/[0-9]/).withMessage('Password must contain at least one number'),
    body('firstName').optional().trim().isLength({ max: 50 }).withMessage('First name too long'),
    body('lastName').optional().trim().isLength({ max: 50 }).withMessage('Last name too long'),
    body('mobile').optional().trim().isMobilePhone().withMessage('Enter a valid phone number'),
];

const signInRules = [
    body('email').trim().notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Enter a valid email address').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
];

const profileUpdateRules = [
    body('username').optional().trim()
        .isLength({ min: 3, max: 30 }).withMessage('Username must be 3–30 characters')
        .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username may only contain letters, numbers and underscores'),
    body('email').optional().trim().isEmail().withMessage('Enter a valid email address').normalizeEmail(),
    body('password').optional().isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
        .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
        .matches(/[0-9]/).withMessage('Password must contain at least one number'),
    body('firstName').optional().trim().isLength({ max: 50 }).withMessage('First name too long'),
    body('lastName').optional().trim().isLength({ max: 50 }).withMessage('Last name too long'),
    body('mobile').optional().trim().isMobilePhone().withMessage('Enter a valid phone number'),
    body('address').optional().trim().isLength({ max: 200 }).withMessage('Address too long'),
    body('occupation').optional().trim().isLength({ max: 100 }).withMessage('Occupation too long'),
];

/* ── Auth routes ── */
router.post('/signup', signUpRules, validate, authController.signUp);
router.post('/signin', signInRules, validate, authController.signIn);

/* ── GET /auth/profile — return current user (no password) ── */
router.get('/profile', protect, async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password');
        if (!user) return res.status(404).json({ message: 'User not found' });
        res.json(user);
    } catch (err) {
        console.error('Get profile error:', err);
        res.status(500).json({ message: 'Could not fetch profile' });
    }
});

/* ── PUT /auth/profile — update text fields ── */
router.put('/profile', protect, profileUpdateRules, validate, async (req, res) => {
    try {
        const { username, email, password, firstName, lastName, mobile, address, occupation } = req.body;

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        /* Check uniqueness only if values actually changed */
        if (username && username !== user.username) {
            const exists = await User.findOne({ username, _id: { $ne: req.userId } });
            if (exists) return res.status(409).json({ message: 'Username already taken' });
            user.username = username;
        }
        if (email && email !== user.email) {
            const exists = await User.findOne({ email, _id: { $ne: req.userId } });
            if (exists) return res.status(409).json({ message: 'Email already in use' });
            user.email = email;
        }
        if (password) user.password = password; // pre-save hook hashes it
        if (firstName !== undefined) user.firstName = firstName;
        if (lastName  !== undefined) user.lastName  = lastName;
        if (mobile    !== undefined) user.mobile    = mobile;
        if (address   !== undefined) user.address   = address;
        if (occupation !== undefined) user.occupation = occupation;

        await user.save();

        const updated = await User.findById(req.userId).select('-password');
        res.json({ message: 'Profile updated successfully', user: updated });
    } catch (err) {
        console.error('Update profile error:', err);
        res.status(500).json({ message: 'Could not update profile' });
    }
});

/* ── POST /auth/profile/photo — upload profile picture ── */
router.post('/profile/photo', protect, (req, res, next) => {
    upload.single('photo')(req, res, (err) => {
        if (err) return res.status(400).json({ message: err.message });
        next();
    });
}, async (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No image file provided' });

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        /* Delete old profile picture file if it exists */
        if (user.profilePicture) {
            const oldFile = path.join(__dirname, '../uploads', path.basename(user.profilePicture));
            if (fs.existsSync(oldFile)) fs.unlinkSync(oldFile);
        }

        /* Store as a URL path the frontend can fetch */
        const photoUrl = `/uploads/${req.file.filename}`;
        user.profilePicture = photoUrl;
        await user.save();

        res.json({ message: 'Photo uploaded successfully', profilePicture: photoUrl });
    } catch (err) {
        console.error('Photo upload error:', err);
        res.status(500).json({ message: 'Could not upload photo' });
    }
});

module.exports = router;
