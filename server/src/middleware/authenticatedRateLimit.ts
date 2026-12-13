import { slidingWindowLimiter } from './slidingWindowLimiter';

/**
 * Per-identity quota for authenticated traffic.
 *
 * Keyed by the verified application user id, which exists only after
 * `authenticate` has read it from the database. The anonymous floor in
 * `app.ts` is IP-keyed and deliberately coarse, because a campus NAT shares one
 * address; this restores a meaningful per-user limit without trusting an
 * unverified token payload.
 */
export const authenticatedUserLimiter = slidingWindowLimiter({
    windowMs: 15 * 60 * 1000,
    max: 600,
    keyGenerator: (req) => `user:${req.user?.userId ?? 'unknown'}`,
    message: 'Too many requests, please try again later',
});
