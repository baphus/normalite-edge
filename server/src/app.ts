import express from 'express';
import compression from 'compression';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { slidingWindowLimiter } from './middleware/slidingWindowLimiter';
import { corsOptions } from './config/cors';
import { errorHandler } from './middleware/errorHandler';
import v1Routes from './routes/v1';

const app = express();
app.set('trust proxy', 1); // Trust Render's reverse proxy for correct IP identification

// ─── Security Headers ──────────────────────────────────
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            scriptSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"], // Tailwind requires inline styles
            imgSrc: ["'self'", 'data:', 'https://res.cloudinary.com', 'https://*.googleusercontent.com', 'https://ui-avatars.com'],
            connectSrc: ["'self'", 'https://res.cloudinary.com'],
            fontSrc: ["'self'"],
            objectSrc: ["'none'"],
            frameAncestors: ["'none'"],
            baseUri: ["'self'"],
            formAction: ["'self'"],
        },
    },
    crossOriginEmbedderPolicy: false, // Allow Cloudinary images
}));

// ─── Rate Limiting ─────────────────────────────────────
// Anonymous traffic is keyed by IP only. Deriving a key from the JWT payload
// before verification is worthless: an attacker can vary `sub` on every forged
// token and receive a fresh bucket each request. The per-identity quota lives
// in `middleware/authenticatedRateLimit.ts`, after `authenticate` has proven
// who the caller is.

// Coarse ceiling for anonymous traffic. Deliberately high: a campus NAT shares
// one address, so this bounds a flood rather than policing normal browsing.
// The real per-user quota is applied after authentication.
const anonymousLimiter = slidingWindowLimiter({
    windowMs: 15 * 60 * 1000,
    max: 3000,
    message: 'Too many requests, please try again later',
});

// Strict: 10 attempts per 15 minutes for unauthenticated account creation
const authLimiter = slidingWindowLimiter({
    windowMs: 15 * 60 * 1000,
    max: 10,
    message: 'Too many authentication attempts, please try again later',
});

// Upload limits are per-identity and live on the uploads router itself — an
// `app.use` prefix is matched against the un-normalised URL, so `//uploads/…`
// would slip past one registered here.

// ─── Middleware ─────────────────────────────────────────
app.use(cors(corsOptions));

// Compress JSON responses above 1 KB. SSE is skipped explicitly: buffering a
// long-lived notification stream in a compression transform would delay events
// until the buffer fills.
app.use(compression({
    threshold: 1024,
    filter: (req, res) => {
        if (req.path.includes('/notifications/stream')) return false;
        if (String(res.getHeader('Content-Type') || '').includes('text/event-stream')) return false;
        return compression.filter(req, res);
    },
}));

// One body limit for everything, uploads included. A separate 5mb mount for
// /api/v1/uploads used to sit here; it was dead (registered against the
// singular /api/v1/upload, and behind this parser, which consumes the stream
// first) and pointless either way — `uploadImageSchema` caps a payload at
// 2,000,000 characters, which already fits inside 2mb. Reinstating it would
// only have raised how much an unauthenticated caller can make us buffer.
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// Apply rate limiters.
// Sign-in itself is rate-limited by Supabase, since it never reaches this
// service. What is limited here is account creation, the admin provisioning
// surface, and the anonymous traffic floor. Authenticated requests also pass
// through the per-identity limiter inside `authenticate`.
app.use('/api/v1/auth/complete-profile', authLimiter);
app.use('/api/v1/auth/session-start', authLimiter);
app.use('/api/v1', anonymousLimiter);

// ─── Health Check ──────────────────────────────────────
app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// ─── API Routes ────────────────────────────────────────
app.use('/api/v1', v1Routes);

// ─── 404 Handler ───────────────────────────────────────
app.use((_req, res) => {
    res.status(404).json({ success: false, message: 'Route not found' });
});

// ─── Global Error Handler ──────────────────────────────
app.use(errorHandler);

export default app;
