const express = require('express');
const router = express.Router();
const https = require('https');
const { protect } = require('../middleware/authMiddleware');

router.post('/verify', protect, async (req, res) => {
  try {
    const { reference } = req.body;
    if (!reference) return res.status(400).json({ message: 'Payment reference is required' });

    const options = {
      hostname: 'api.paystack.co',
      port: 443,
      path: `/transaction/verify/${reference}`,
      method: 'GET',
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
    };

    const paystackRes = await new Promise((resolve, reject) => {
      const request = https.request(options, (response) => {
        let data = '';
        response.on('data', (chunk) => { data += chunk; });
        response.on('end', () => resolve(JSON.parse(data)));
      });
      request.on('error', reject);
      request.end();
    });

    if (!paystackRes.status || paystackRes.data.status !== 'success') {
      return res.status(400).json({ message: 'Payment verification failed' });
    }

    res.json({ message: 'Payment verified successfully', data: paystackRes.data });
  } catch (err) {
    console.error('Payment verify error:', err);
    res.status(500).json({ message: 'Internal server error' });
  }
});

module.exports = router;
