import prisma from '../config/db';

/**
 * Compute the user's local calendar date, represented as a UTC midnight.
 *
 * Server time is UTC (e.g. on Vercel), but users are in the Philippines
 * (UTC+8, timezoneOffsetMinutes = -480). Without the offset, a streak
 * activity just after midnight local time would land on the wrong day.
 *
 * We deliberately return a Date whose *UTC* date components are the user's
 * local year/month/day (e.g. `2026-08-07T00:00:00.000Z` for a Philippine
 * Aug 7) rather than a server-local midnight. A `DATE` column truncates the
 * timestamp to the connection's timezone (UTC on Supabase), so a server-local
 * midnight for UTC+8 users (Aug 7 00:00 +08 = Aug 6 16:00Z) would be stored
 * and read back as the previous day.
 *
 * `timezoneOffsetMinutes` follows the JS convention: minutes ahead of UTC
 * are negative (UTC+8 = -480).
 */
function userLocalDate(timezoneOffsetMinutes: number, nowMs: number = Date.now()): Date {
    // Epoch ms are UTC; shifting by the user's offset gives their wall-clock
    // date when read back with UTC getters, independent of server timezone.
    const local = new Date(nowMs - timezoneOffsetMinutes * 60_000);
    return new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()));
}

export function computeNextStreak(
    existing: { currentStreak: number; longestStreak: number; lastActiveDate: Date } | null,
    todayMidnight: Date,
) {
    if (!existing) {
        return { currentStreak: 1, longestStreak: 1 };
    }

    const lastActiveMidnight = new Date(Date.UTC(
        existing.lastActiveDate.getUTCFullYear(),
        existing.lastActiveDate.getUTCMonth(),
        existing.lastActiveDate.getUTCDate(),
    ));
    const diffDays = Math.round((todayMidnight.getTime() - lastActiveMidnight.getTime()) / 86_400_000);

    if (diffDays === 0) {
        return { currentStreak: existing.currentStreak, longestStreak: existing.longestStreak };
    }
    if (diffDays === 1) {
        const currentStreak = existing.currentStreak + 1;
        return { currentStreak, longestStreak: Math.max(existing.longestStreak, currentStreak) };
    }
    return { currentStreak: 1, longestStreak: Math.max(existing.longestStreak, 1) };
}

export class StreakService {
    /**
     * Get streak data for a user.
     * Returns current streak, longest streak, active days in the current week (Sun-Sat),
     * and the last active date.
     */
    async getStreak(userId: string, timezoneOffsetMinutes: number = 0) {
        const streak = await prisma.userStreak.findUnique({
            where: { userId },
        });

        const todayMidnight = userLocalDate(timezoneOffsetMinutes);

        // Get active days in the current week (Sun-Sat)
        const startOfWeek = new Date(Date.UTC(
            todayMidnight.getUTCFullYear(),
            todayMidnight.getUTCMonth(),
            todayMidnight.getUTCDate() - todayMidnight.getUTCDay(),
        ));

        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setUTCDate(startOfWeek.getUTCDate() + 6);
        endOfWeek.setUTCHours(23, 59, 59, 999);

        const activeDaysInWeek = await prisma.streakDay.findMany({
            where: {
                userId,
                date: {
                    gte: startOfWeek,
                    lte: endOfWeek,
                },
            },
            select: { date: true },
            orderBy: { date: 'asc' },
        });

        const activeDays = activeDaysInWeek.map((d) => {
            const date = new Date(d.date);
            return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
        });

        // A "Pulse" is one completed activity day (one StreakDay row), so this
        // is the lifetime count of distinct days the user kept their streak.
        const completedTotal = await prisma.streakDay.count({ where: { userId } });

        return {
            currentStreak: streak?.currentStreak ?? 0,
            longestStreak: streak?.longestStreak ?? 0,
            activeDays,
            completedTotal,
            lastActiveDate: streak?.lastActiveDate
                ? `${streak.lastActiveDate.getUTCFullYear()}-${String(streak.lastActiveDate.getUTCMonth() + 1).padStart(2, '0')}-${String(streak.lastActiveDate.getUTCDate()).padStart(2, '0')}`
                : null,
        };
    }

    /**
     * Record a streak activity for a user.
     * Call this when: exam submitted, deck session completed, or daily question answered.
     */
    async recordActivity(
        userId: string,
        activityType: 'DAILY_QUESTION' | 'DECK_SESSION' | 'EXAM_SUBMISSION',
        timezoneOffsetMinutes: number = 0,
        nowMs: number = Date.now(),
    ) {
        const todayMidnight = userLocalDate(timezoneOffsetMinutes, nowMs);

        // Atomically update the streak count AND register the activity day in a
        // single transaction. Order matters: `streak_days.user_id` has a FK to
        // `user_streaks.user_id` (streak_days_streak_fkey), so the UserStreak
        // row must exist before the StreakDay can be written.
        await prisma.$transaction(async (tx) => {
            await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${`streak:${userId}`}))`;

            const existing = await tx.userStreak.findUnique({
                where: { userId },
            });

            const { currentStreak, longestStreak } = computeNextStreak(existing, todayMidnight);

            if (!existing) {
                await tx.userStreak.create({
                    data: {
                        userId,
                        currentStreak,
                        longestStreak,
                        lastActiveDate: todayMidnight,
                    },
                });
            } else {
                await tx.userStreak.update({
                    where: { userId },
                    data: {
                        currentStreak,
                        longestStreak,
                        lastActiveDate: todayMidnight,
                    },
                });
            }

            // Register the activity day (idempotent — same day same user = no-op
            // on unique constraint). Must run AFTER the UserStreak row exists
            // to satisfy the foreign key.
            await tx.streakDay.upsert({
                where: {
                    userId_date: {
                        userId,
                        date: todayMidnight,
                    },
                },
                update: {
                    // Already exists for today — no change needed
                },
                create: {
                    userId,
                    date: todayMidnight,
                    activityType,
                },
            });
        });
    }

    private recordActivityInBackground(
        userId: string,
        activityType: 'DAILY_QUESTION' | 'DECK_SESSION' | 'EXAM_SUBMISSION',
        timezoneOffsetMinutes: number = 0,
    ) {
        this.recordActivity(userId, activityType, timezoneOffsetMinutes)
            .catch((err) => console.error(`[streak] ${activityType} recordActivity failed:`, err));
    }

    recordDailyQuestion(userId: string, timezoneOffsetMinutes: number = 0) {
        this.recordActivityInBackground(userId, 'DAILY_QUESTION', timezoneOffsetMinutes);
    }

    recordExamSubmission(userId: string, timezoneOffsetMinutes: number = 0) {
        this.recordActivityInBackground(userId, 'EXAM_SUBMISSION', timezoneOffsetMinutes);
    }

    /** Deck sessions only count as activity when completed with at least one viewed item. */
    recordDeckSessionIfCompleted(
        userId: string,
        result: { status?: string | null; viewedItems: number },
        timezoneOffsetMinutes: number = 0,
    ) {
        if (result.status === 'COMPLETED' && result.viewedItems > 0) {
            this.recordActivityInBackground(userId, 'DECK_SESSION', timezoneOffsetMinutes);
        }
    }
}

export const streakService = new StreakService();
