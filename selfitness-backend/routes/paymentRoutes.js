const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const https = require('https');
const { protect } = require('../middleware/authMiddleware');
const validate = require('../middleware/validate');

/* Expected amounts in GHS (kobo × 100 sent to Paystack) */
const PLAN_AMOUNTS = {
    'walkin':    4000,
    '1week':    13000,
    '2weeks':   20000,
    '1month':   40000,
    '3months':  90000,
    '6months': 160000,
    '1year':   250000,
};

router.post('/verify', protect,
    [
        body('reference').trim().notEmpty().withMessage('Payment reference is required'),
        body('plan').optional().isIn(Object.keys(PLAN_AMOUNTS)).withMessage('Invalid plan'),
    ],
    validate,
    async (req, res) => {
        try {
            const { reference, plan } = req.body;

            const paystackRes = await new Promise((resolve, reject) => {
                const request = https.request({
                    hostname: 'api.paystack.co',
                    port: 443,
                    path: `/transaction/verify/${encodeURIComponent(reference)}`,
                    method: 'GET',
                    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
                }, (response) => {
                    let data = '';
                    response.on('data', chunk => { data += chunk; });
                    response.on('end', () => resolve(JSON.parse(data)));
                });
                request.on('error', reject);
                request.end();
            });

            if (!paystackRes.status || paystackRes.data.status !== 'success') {
                return res.status(400).json({ message: 'Payment verification failed' });
            }

            /* Verify amount matches the selected plan (prevents price manipulation) */
            if (plan && PLAN_AMOUNTS[plan]) {
                const paid = paystackRes.data.amount; // in kobo
                if (paid < PLAN_AMOUNTS[plan]) {
                    return res.status(400).json({
                        message: `Payment amount does not match the selected plan. Expected ₵${PLAN_AMOUNTS[plan] / 100}.`
                    });
                }
            }

            res.json({ message: 'Payment verified successfully', data: paystackRes.data });
        } catch (err) {
            console.error('Payment verify error:', err);
            res.status(500).json({ message: 'Internal server error' });
        }
    }
);

module.exports = router;
