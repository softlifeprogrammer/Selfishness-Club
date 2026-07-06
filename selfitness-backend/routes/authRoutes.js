const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/authController');
const validate = require('../middleware/validate');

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

router.post('/signup', signUpRules, validate, authController.signUp);
router.post('/signin', signInRules, validate, authController.signIn);

module.exports = router;
