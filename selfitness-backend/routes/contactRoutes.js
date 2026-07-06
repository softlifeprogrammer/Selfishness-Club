const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const nodemailer = require('nodemailer');
const validate = require('../middleware/validate');

const contactRules = [
    body('name').trim().notEmpty().withMessage('Name is required')
        .isLength({ max: 100 }).withMessage('Name too long'),
    body('email').trim().notEmpty().withMessage('Email is required')
        .isEmail().withMessage('Enter a valid email address').normalizeEmail(),
    body('subject').optional().trim().isLength({ max: 150 }).withMessage('Subject too long'),
    body('message').trim().notEmpty().withMessage('Message is required')
        .isLength({ max: 2000 }).withMessage('Message must be under 2000 characters'),
];

router.post('/', contactRules, validate, async (req, res) => {
    try {
        const { name, email, subject, message } = req.body;

        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        });

        await transporter.sendMail({
            from: `"${name}" <${process.env.EMAIL_USER}>`,
            replyTo: email,
            to: process.env.EMAIL_USER,
            subject: subject || 'New Contact Form Message',
            html: `<p><strong>From:</strong> ${name} (${email})</p><p><strong>Message:</strong></p><p>${message.replace(/\n/g, '<br>')}</p>`,
        });

        res.json({ message: 'Message sent successfully' });
    } catch (err) {
        console.error('Contact email error:', err);
        res.status(500).json({ message: 'Failed to send message. Please try again later.' });
    }
});

module.exports = router;
