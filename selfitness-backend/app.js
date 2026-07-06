require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const authRoutes          = require('./routes/authRoutes');
const passwordResetRoutes = require('./routes/passwordResetRoutes');
const bookingRoutes       = require('./routes/bookingRoutes');
const progressRoutes      = require('./routes/progressRoutes');
const contactRoutes       = require('./routes/contactRoutes');
const paymentRoutes       = require('./routes/paymentRoutes');

const app = express();

/* ── CORS — restrict to known origins ── */
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5000')
    .split(',')
    .map(o => o.trim());

app.use(cors({
    origin: (origin, callback) => {
        /* Allow server-to-server requests (no origin) and listed origins */
        if (!origin || allowedOrigins.some(o => origin.startsWith(o))) {
            callback(null, true);
        } else {
            callback(new Error(`CORS: origin '${origin}' not allowed`));
        }
    },
    credentials: true,
}));

app.use(express.json({ limit: '50kb' }));

/* ── MongoDB ── */
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/selfitness';
mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Error connecting to MongoDB:', err));

/* ── Routes ── */
app.use('/auth',      authRoutes);
app.use('/auth',      passwordResetRoutes);
app.use('/bookings',  bookingRoutes);
app.use('/progress',  progressRoutes);
app.use('/contact',   contactRoutes);
app.use('/payments',  paymentRoutes);

/* ── 404 catch-all ── */
app.use((req, res) => res.status(404).json({ message: 'Route not found' }));

/* ── Global error handler ── */
app.use((err, req, res, next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
