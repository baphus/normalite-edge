import prisma from '../config/db';
import { TtlCache } from '../utils/ttlCache';

export interface AuthUserRow {
    id: string;
    status: string;
    role: string;
    email: string;
}

/**
 * Short-lived cache for the user lookup every authenticated request performs.
 * 15 seconds keeps role/status changes from lingering long while removing one
 * database round-trip from almost every API call during exam windows.
 * Mutating services must call `invalidateAuthUser` for immediate effect.
 */
const AUTH_USER_TTL_MS = 15_000;
const cache = new TtlCache<AuthUserRow | null>();

export function getAuthUser(userId: string): Promise<AuthUserRow | null> {
    return cache.getOrSet(userId, AUTH_USER_TTL_MS, () =>
        prisma.user.findUnique({
            where: { id: userId },
            select: { id: true, status: true, role: true, email: true },
        }),
    );
}

export function invalidateAuthUser(userId: string): void {
    cache.delete(userId);
}
