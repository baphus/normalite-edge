import prisma from '../config/db';
import { notificationService } from './notification.service';
import {
    SNOW_DAYS_PER_MONTH,
    buildStreakHistory,
    computeNextStreak,
    dateKey,
    deriveStreakState,
    formatStreakDate,
    getLocalClock,
    isValidTimeZone,
    reconcilePlan,
    snowDaysRemaining,
    snowDaysUsedInMonth,
    toUtcMidnight,
    type StreakState,
} from './streak.logic';

export { computeNextStreak };

type DbClient = typeof prisma | Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

const HISTORY_DAYS = 30;
const SNOW_NOTICE_TYPE = 'STREAK_SNOW';

const STREAK_LOCK = (userId: string) => `streak:${userId}`;

function toDateKey(value: Date | null | undefined): string | null {
    return value ? dateKey(toUtcMidnight(value)) : null;
}

/** Rows created only to persist settings have no real activity date yet. */
function lastActiveDateKey(
    streak: { lastActiveDate: Date; currentStreak: number; longestStreak: number } | null,
): string | null {
    if (!streak || (streak.currentStreak <= 0 && streak.longestStreak <= 0)) return null;
    return toDateKey(streak.lastActiveDate);
}

async function lockUserStreak(tx: DbClient, userId: string) {
    await tx.$executeRaw`SELECT pg_advisory_xact_lock(hashtext(${STREAK_LOCK(userId)}))`;
}

/**
 * Apply missed days up to yesterday. Auto-applies Snow Days for uncovered days
 * while the monthly allowance lasts; the first day beyond the allowance ends
 * the streak and preserves the streak length that ended.
 */
async function reconcileWithinTx(
    tx: DbClient,
    userStreak: {
        userId: string;
        currentStreak: number;
        longestStreak: number;
        lastActiveDate: Date;
        endedStreak: number | null;
        endedOn: Date | null;
        streakNotificationsEnabled: boolean;
    } | null,
    todayMidnight: Date,
) {
    if (!userStreak || userStreak.currentStreak <= 0) {
        return {
            streak: userStreak,
            createdSnowDates: [] as Date[],
            snowDateKeys: new Set<string>(),
        };
    }

    const snowRows = await tx.streakDay.findMany({
        where: { userId: userStreak.userId, activityType: 'SNOW_DAY' },
        select: { date: true },
    });
    const snowDates = snowRows.map((row) => toUtcMidnight(row.date));
    const snowDateKeys = new Set(snowDates.map(dateKey));

    const plan = reconcilePlan(userStreak, todayMidnight, snowDates);

    for (const date of plan.snowDatesToCreate) {
        await tx.streakDay.upsert({
            where: { userId_date: { userId: userStreak.userId, date } },
            update: {},
            create: {
                userId: userStreak.userId,
                date,
                activityType: 'SNOW_DAY',
            },
        });
        snowDateKeys.add(dateKey(date));
    }

    if (plan.endedOn) {
        const updated = await tx.userStreak.update({
            where: { userId: userStreak.userId },
            data: {
                currentStreak: 0,
                endedStreak: plan.endedStreak,
                endedOn: plan.endedOn,
            },
        });
        return { streak: updated, createdSnowDates: plan.snowDatesToCreate, snowDateKeys };
    }

    return {
        streak: userStreak,
        createdSnowDates: plan.snowDatesToCreate,
        snowDateKeys,
    };
}

async function notifySnowDays(
    userId: string,
    createdSnowDates: Date[],
    notificationsEnabled: boolean,
) {
    if (createdSnowDates.length === 0 || !notificationsEnabled) return;

    const sorted = [...createdSnowDates].sort((a, b) => a.getTime() - b.getTime());
    const latestKey = dateKey(sorted[sorted.length - 1]);
    const formatted = sorted.map(formatStreakDate).join(', ');
    const message =
        sorted.length === 1
            ? `We used a Snow Day to protect ${formatted}. Your streak is still here — no action needed.`
            : `We used ${sorted.length} Snow Days to protect ${formatted}. Your streak is still here — no action needed.`;

    await notificationService.createNotification({
        recipientUserId: userId,
        type: SNOW_NOTICE_TYPE,
        title: 'A Snow Day kept your streak warm',
        message,
        link: '/dashboard',
        entityType: 'STREAK',
        severity: 'INFO',
        dedupeKey: `streak:snow:${userId}:${latestKey}`,
    });
}

export interface ReconcileResult {
    userId: string;
    currentStreak: number;
    longestStreak: number;
    lastActiveDate: string;
    state: StreakState;
    endedStreak: number | null;
    endedOn: string | null;
    snowDatesCreated: string[];
    notificationsEnabled: boolean;
    timezone: string | null;
}

export class StreakService {
    /**
     * Get reconciled streak data for a user. Missed days are resolved before
     * returning so `currentStreak` and `state` are never stale.
     */
    async getStreak(
        userId: string,
        timezoneOffsetMinutes: number = 0,
        timezone?: string | null,
        nowMs: number = Date.now(),
    ) {
        const explicitTimezone = isValidTimeZone(timezone) ? timezone.trim() : null;

        const initial = await prisma.userStreak.findUnique({ where: { userId } });
        const storedTimezone = isValidTimeZone(initial?.timezone) ? initial!.timezone! : null;
        const effectiveTimezone = explicitTimezone ?? storedTimezone;
        const clock = getLocalClock(nowMs, effectiveTimezone, timezoneOffsetMinutes);
        const todayMidnight = clock.date;

        const outcome = await prisma.$transaction(async (tx) => {
            await lockUserStreak(tx, userId);

            let streak = await tx.userStreak.findUnique({ where: { userId } });
            if (streak && explicitTimezone && streak.timezone !== explicitTimezone) {
                streak = await tx.userStreak.update({
                    where: { userId },
                    data: { timezone: explicitTimezone },
                });
            }

            const reconciled = await reconcileWithinTx(tx, streak, todayMidnight);
            return {
                streak: reconciled.streak,
                createdSnowDates: reconciled.createdSnowDates,
                snowDateKeys: reconciled.snowDateKeys,
            };
        });

        const streak = outcome.streak;
        const notificationsEnabled = streak?.streakNotificationsEnabled ?? true;
        await notifySnowDays(userId, outcome.createdSnowDates, notificationsEnabled);

        const [activityRows, allSnow, pushCount] = await Promise.all([
            prisma.streakDay.findMany({
                where: { userId, activityType: { not: 'SNOW_DAY' } },
                select: { date: true },
                orderBy: { date: 'asc' },
            }),
            prisma.streakDay.findMany({
                where: { userId, activityType: 'SNOW_DAY' },
                select: { date: true },
                orderBy: { date: 'asc' },
            }),
            prisma.pushSubscription.count({ where: { userId } }),
        ]);

        const activeDays = activityRows.map((d) => dateKey(toUtcMidnight(d.date)));
        const activeKeys = new Set(activeDays);
        const snowDates = allSnow.map((d) => toUtcMidnight(d.date));
        const snowKeys = new Set(snowDates.map(dateKey));
        const state = deriveStreakState(streak, todayMidnight, snowKeys);

        return {
            currentStreak: streak?.currentStreak ?? 0,
            longestStreak: streak?.longestStreak ?? 0,
            activeDays,
            completedTotal: activeDays.length,
            lastActiveDate: lastActiveDateKey(streak),
            today: clock.dateKey,
            state,
            endedStreak: streak?.endedStreak ?? null,
            endedOn: streak?.endedOn ? dateKey(toUtcMidnight(streak.endedOn)) : null,
            snowDays: {
                allowance: SNOW_DAYS_PER_MONTH,
                usedThisMonth: snowDaysUsedInMonth(snowDates, todayMidnight),
                remainingThisMonth: snowDaysRemaining(snowDates, todayMidnight),
                protectedDates: snowDates.map(dateKey),
            },
            history: buildStreakHistory(todayMidnight, HISTORY_DAYS, activeKeys, snowKeys),
            notificationsEnabled,
            hasPushSubscription: pushCount > 0,
            timezone: effectiveTimezone,
        };
    }

    /** Reconcile a single user without building the full dashboard payload. */
    async reconcileUser(userId: string, nowMs: number = Date.now()): Promise<ReconcileResult | null> {
        const initial = await prisma.userStreak.findUnique({ where: { userId } });
        if (!initial) return null;

        const effectiveTimezone = isValidTimeZone(initial.timezone) ? initial.timezone : null;
        const clock = getLocalClock(nowMs, effectiveTimezone, 0);
        const todayMidnight = clock.date;

        const outcome = await prisma.$transaction(async (tx) => {
            await lockUserStreak(tx, userId);
            const streak = await tx.userStreak.findUnique({ where: { userId } });
            const reconciled = await reconcileWithinTx(tx, streak, todayMidnight);
            return reconciled;
        });

        const streak = outcome.streak;
        if (!streak) return null;

        const notificationsEnabled = streak.streakNotificationsEnabled;
        await notifySnowDays(userId, outcome.createdSnowDates, notificationsEnabled);

        const snowKeys = new Set<string>(outcome.snowDateKeys);
        const state = deriveStreakState(streak, todayMidnight, snowKeys);

        return {
            userId,
            currentStreak: streak.currentStreak,
            longestStreak: streak.longestStreak,
            lastActiveDate: lastActiveDateKey(streak) ?? '',
            state,
            endedStreak: streak.endedStreak,
            endedOn: streak.endedOn ? dateKey(toUtcMidnight(streak.endedOn)) : null,
            snowDatesCreated: outcome.createdSnowDates.map(dateKey),
            notificationsEnabled,
            timezone: effectiveTimezone,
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
        const initial = await prisma.userStreak.findUnique({
            where: { userId },
            select: { timezone: true },
        });
        const effectiveTimezone = isValidTimeZone(initial?.timezone) ? initial!.timezone : null;
        const clock = getLocalClock(nowMs, effectiveTimezone, timezoneOffsetMinutes);
        const todayMidnight = clock.date;

        const outcome = await prisma.$transaction(async (tx) => {
            await lockUserStreak(tx, userId);

            const current = await tx.userStreak.findUnique({ where: { userId } });
            const reconciled = await reconcileWithinTx(tx, current, todayMidnight);
            const afterReconcile = reconciled.streak;

            const lastActive = afterReconcile ? toUtcMidnight(afterReconcile.lastActiveDate) : null;
            // Crossing the date line westwards can land on an earlier local day;
            // never move the stored activity date backwards.
            const storedActiveDate =
                lastActive && lastActive.getTime() > todayMidnight.getTime()
                    ? lastActive
                    : todayMidnight;
            const diffDays = lastActive
                ? Math.round((todayMidnight.getTime() - lastActive.getTime()) / 86_400_000)
                : 0;
            const gapCoveredBySnow =
                Boolean(afterReconcile) &&
                afterReconcile!.currentStreak > 0 &&
                diffDays > 1 &&
                !afterReconcile!.endedOn;

            const { currentStreak, longestStreak } = computeNextStreak(
                afterReconcile,
                todayMidnight,
                { gapCoveredBySnow },
            );

            if (!afterReconcile) {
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
                        lastActiveDate: storedActiveDate,
                        endedStreak: null,
                        endedOn: null,
                    },
                });
            }

            // Register the activity day (idempotent). Overwrites a snow marker
            // if the local date shifted back onto a protected day.
            await tx.streakDay.upsert({
                where: { userId_date: { userId, date: todayMidnight } },
                update: { activityType },
                create: { userId, date: todayMidnight, activityType },
            });

            return {
                currentStreak,
                longestStreak,
                createdSnowDates: reconciled.createdSnowDates,
                notificationsEnabled: afterReconcile?.streakNotificationsEnabled ?? true,
            };
        });

        await notifySnowDays(userId, outcome.createdSnowDates, outcome.notificationsEnabled);

        return {
            currentStreak: outcome.currentStreak,
            longestStreak: outcome.longestStreak,
        };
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

    async updateSettings(userId: string, data: { notificationsEnabled: boolean }) {
        return prisma.$transaction(async (tx) => {
            await lockUserStreak(tx, userId);
            // Users who have not started a streak yet still need their preference
            // to survive until the first activity creates the row.
            return tx.userStreak.upsert({
                where: { userId },
                update: { streakNotificationsEnabled: data.notificationsEnabled },
                create: {
                    userId,
                    currentStreak: 0,
                    longestStreak: 0,
                    lastActiveDate: toUtcMidnight(new Date()),
                    streakNotificationsEnabled: data.notificationsEnabled,
                },
            });
        });
    }
}

export const streakService = new StreakService();
