const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const crypto = require('crypto');
const nodemailer = require('nodemailer');
const User = require('../models/user');
const PasswordReset = require('../models/passwordReset');
const validate = require('../middleware/validate');

router.post('/forgot-password',
    body('email').trim().notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Enter a valid email address').normalizeEmail(),
    validate,
    async (req, res) => {
        try {
            const { email } = req.body;
            const user = await User.findOne({ email });

            /* Always return the same message — prevents email enumeration */
            const genericMsg = 'If an account with that email exists, a reset link has been sent.';
            if (!user) return res.json({ message: genericMsg });

            await PasswordReset.deleteMany({ userId: user._id });

            const token = crypto.randomBytes(32).toString('hex');
            const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
            await PasswordReset.create({ userId: user._id, token, expiresAt });

            const baseUrl = process.env.FRONTEND_URL || 'http://localhost:5000';
            const resetUrl = `${baseUrl}/reset-password.html?token=${token}`;

            const transporter = nodemailer.createTransport({
                service: 'gmail',
                auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
            });

            await transporter.sendMail({
                from: `"Selfitness Club" <${process.env.EMAIL_USER}>`,
                to: email,
                subject: 'Password Reset Request',
                html: `
                  <h2>Password Reset</h2>
                  <p>You requested a password reset for your Selfitness Club account.</p>
                  <p>Click the link below — it expires in 1 hour.</p>
                  <a href="${resetUrl}" style="background:#ffd900;color:#000;padding:10px 20px;text-decoration:none;border-radius:5px;">Reset Password</a>
                  <p>If you did not request this, ignore this email.</p>
                `,
            });

            res.json({ message: genericMsg });
        } catch (err) {
            console.error('Forgot password error:', err);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
);

router.post('/reset-password',
    [
        body('token').notEmpty().withMessage('Reset token is required'),
        body('password').notEmpty().withMessage('Password is required')
            .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
            .matches(/[A-Z]/).withMessage('Password must contain at least one uppercase letter')
            .matches(/[0-9]/).withMessage('Password must contain at least one number'),
    ],
    validate,
    async (req, res) => {
        try {
            const { token, password } = req.body;
            const resetRecord = await PasswordReset.findOne({ token });

            if (!resetRecord || resetRecord.expiresAt < new Date()) {
                return res.status(400).json({ message: 'Invalid or expired reset token' });
            }

            const user = await User.findById(resetRecord.userId);
            if (!user) return res.status(404).json({ message: 'User not found' });

            user.password = password;
            await user.save();
            await PasswordReset.deleteMany({ userId: user._id });

            res.json({ message: 'Password reset successfully' });
        } catch (err) {
            console.error('Reset password error:', err);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
);

module.exports = router;
