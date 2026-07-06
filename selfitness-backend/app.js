require('dotenv').config();
const express   = require('express');
const mongoose  = require('mongoose');
const cors      = require('cors');
const path      = require('path');
const rateLimit = require('express-rate-limit');

const authRoutes          = require('./routes/authRoutes');
const passwordResetRoutes = require('./routes/passwordResetRoutes');
const bookingRoutes       = require('./routes/bookingRoutes');
const progressRoutes      = require('./routes/progressRoutes');
const contactRoutes       = require('./routes/contactRoutes');
const paymentRoutes       = require('./routes/paymentRoutes');

const app = express();

/* ── CORS ── */
const allowedOrigins = (process.env.ALLOWED_ORIGINS || 'http://localhost:5000')
    .split(',').map(o => o.trim());

app.use(cors({
    origin: (origin, callback) => {
        if (!origin) return callback(null, true); // server-to-server / same-origin
        const ok = allowedOrigins.some(o => origin.startsWith(o)) ||
                   /\.replit\.(app|dev)$/.test(origin);  // all Replit domains trusted
        if (ok) callback(null, true);
        else callback(new Error(`CORS: origin '${origin}' not allowed`));
    },
    credentials: true,
}));

app.use(express.json({ limit: '50kb' }));

/* ── Rate limiters ─────────────────────────────────────────────────────────
 *
 *  Tier 1 — Global:   200 req / 15 min  (catches scrapers / bad bots)
 *  Tier 2 — Auth:      10 req / 15 min  (login, register, password reset)
 *  Tier 3 — Contact:    5 req / hour    (email-sending endpoint)
 *
 * ───────────────────────────────────────────────────────────────────────── */
const globalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 200,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests, please try again later.' },
});

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many attempts, please try again in 15 minutes.' },
});

const contactLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    max: 5,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Message limit reached. Please wait an hour before sending another.' },
});

/* Apply global limiter to every route */
app.use(globalLimiter);

/* ── Serve uploaded profile photos ── */
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

/* ── Serve frontend static files (production: single-port deployment) ── */
const frontendDir = path.join(__dirname, '../selFitness');
app.use(express.static(frontendDir, {
    setHeaders(res, filePath) {
        const ext = path.extname(filePath).toLowerCase();
        if (['.html', '.css', '.js'].includes(ext)) {
            res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
        }
    }
}));

/* ── MongoDB ── */
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/selfitness';
mongoose.connect(MONGODB_URI)
    .then(() => console.log('Connected to MongoDB'))
    .catch(err => console.error('Error connecting to MongoDB:', err));

/* ── Routes (stricter limiters applied before sensitive handlers) ── */
app.use('/auth/signin',          authLimiter);
app.use('/auth/signup',          authLimiter);
app.use('/auth/forgot-password', authLimiter);
app.use('/auth/reset-password',  authLimiter);
app.use('/auth',     authRoutes);
app.use('/auth',     passwordResetRoutes);
app.use('/bookings', bookingRoutes);
app.use('/progress', progressRoutes);
app.use('/contact',  contactLimiter, contactRoutes);
app.use('/payments', paymentRoutes);

/* ── 404 ── */
app.use((_req, res) => res.status(404).json({ message: 'Route not found' }));

/* ── Global error handler ── */
app.use((err, _req, res, _next) => {
    console.error('Unhandled error:', err);
    res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
