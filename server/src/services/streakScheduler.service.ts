import prisma from '../config/db';
import { logger } from '../utils/logger';
import { notificationService } from './notification.service';
import { pushService } from './push.service';
import { streakService, type ReconcileResult } from './streak.service';
import { addDays, dateKey, getLocalClock, isValidTimeZone, toUtcMidnight } from './streak.logic';

const TICK_INTERVAL_MS = 5 * 60_000;
const COOLING_HOUR = 20;
const ENDED_START_HOUR = 9;
const ENDED_END_HOUR = 12;

export interface StreakNudge {
    kind: 'cooling' | 'frozen' | 'ended';
    title: string;
    message: string;
    dedupeKey: string;
}

/**
 * Decide whether a reconciled streak deserves a notification right now.
 * Pure so the time windows and copy can be unit tested without a database.
 */
export function getStreakNudge(
    result: Pick<
        ReconcileResult,
        'currentStreak' | 'longestStreak' | 'lastActiveDate' | 'state' | 'endedStreak' | 'endedOn'
    >,
    clock: { date: Date; dateKey: string; hour: number },
): StreakNudge | null {
    if (result.currentStreak > 0 && result.lastActiveDate < clock.dateKey) {
        if (clock.hour < COOLING_HOUR) return null;
        if (result.state !== 'COOLING' && result.state !== 'FROZEN') return null;
        const frozen = result.state === 'FROZEN';
        return {
            kind: frozen ? 'frozen' : 'cooling',
            title: frozen
                ? 'A Snow Day protected your streak'
                : `Your ${result.currentStreak}-day streak is cooling`,
            message: frozen
                ? `Your ${result.currentStreak}-day streak is safe for now. One daily question today keeps it glowing.`
                : `One daily question keeps it warm before midnight. You've got this.`,
            dedupeKey: `streak:nudge:${clock.dateKey}`,
        };
    }

    if (result.state === 'ENDED' && result.endedOn) {
        const yesterdayKey = dateKey(addDays(clock.date, -1));
        if (result.endedOn !== yesterdayKey) return null;
        if (clock.hour < ENDED_START_HOUR || clock.hour >= ENDED_END_HOUR) return null;
        const ended = result.endedStreak ?? result.longestStreak;
        return {
            kind: 'ended',
            title: `Your ${ended}-day streak ended yesterday`,
            message: `No pressure — your best is still ${result.longestStreak} days. Start again whenever you're ready.`,
            dedupeKey: `streak:nudge:${clock.dateKey}`,
        };
    }

    return null;
}

export interface SchedulerCandidate {
    currentStreak: number;
    lastActiveDate: Date;
    endedOn: Date | null;
}

/**
 * Cheap pre-check so the 5-minute tick only opens a reconciliation transaction
 * for users who could actually receive a nudge in their local time window.
 */
export function shouldReconcileCandidate(
    candidate: SchedulerCandidate,
    clock: { date: Date; dateKey: string; hour: number },
): boolean {
    const yesterdayKey = dateKey(addDays(clock.date, -1));
    if (candidate.currentStreak > 0) {
        const lastActiveKey = dateKey(toUtcMidnight(candidate.lastActiveDate));
        if (clock.hour >= COOLING_HOUR) {
            return lastActiveKey < clock.dateKey;
        }
        const endedWindow =
            clock.hour >= ENDED_START_HOUR && clock.hour < ENDED_END_HOUR;
        return endedWindow && lastActiveKey < yesterdayKey;
    }
    if (candidate.endedOn) {
        return (
            clock.hour >= ENDED_START_HOUR &&
            clock.hour < ENDED_END_HOUR &&
            dateKey(toUtcMidnight(candidate.endedOn)) === yesterdayKey
        );
    }
    return false;
}

async function processCandidate(userId: string, nowMs: number) {
    const result = await streakService.reconcileUser(userId, nowMs);
    if (!result || !result.notificationsEnabled || !result.timezone) return;

    const clock = getLocalClock(nowMs, result.timezone, 0);
    const nudge = getStreakNudge(result, clock);
    if (!nudge) return;

    // Scope the dedupe key to the user while still allowing only one nudge/day.
    const dedupeKey = `${nudge.dedupeKey}:${userId}`;
    const created = await notificationService.createNotification({
        recipientUserId: userId,
        type: 'STREAK_REMINDER',
        title: nudge.title,
        message: nudge.message,
        link: '/dashboard',
        entityType: 'STREAK',
        severity: nudge.kind === 'ended' ? 'WARNING' : 'INFO',
        dedupeKey,
    });
    if (!created) return;

    await pushService.sendToUser(userId, {
        title: nudge.title,
        body: nudge.message,
        url: '/dashboard',
        tag: dedupeKey,
    });
}

let tickInFlight = false;

export async function runStreakSchedulerTick(nowMs: number = Date.now()) {
    if (tickInFlight) return;
    tickInFlight = true;
    try {
        const recentEndedCutoff = new Date(nowMs - 3 * 86_400_000);
        const candidates = await prisma.userStreak.findMany({
            where: {
                streakNotificationsEnabled: true,
                timezone: { not: null },
                OR: [
                    { currentStreak: { gt: 0 } },
                    { endedOn: { gte: recentEndedCutoff } },
                ],
            },
            select: {
                userId: true,
                timezone: true,
                currentStreak: true,
                lastActiveDate: true,
                endedOn: true,
            },
        });

        for (const candidate of candidates) {
            try {
                if (!isValidTimeZone(candidate.timezone)) continue;
                const clock = getLocalClock(nowMs, candidate.timezone, 0);
                if (!shouldReconcileCandidate(candidate, clock)) continue;
                await processCandidate(candidate.userId, nowMs);
            } catch (error) {
                logger.error(`Streak scheduler failed for user ${candidate.userId}`, error);
            }
        }
    } catch (error) {
        logger.error('Streak scheduler tick failed', error);
    } finally {
        tickInFlight = false;
    }
}

let schedulerTimer: ReturnType<typeof setInterval> | null = null;

export function startStreakScheduler() {
    if (schedulerTimer) return;
    const run = () => {
        void runStreakSchedulerTick();
    };
    run();
    schedulerTimer = setInterval(run, TICK_INTERVAL_MS);
    schedulerTimer.unref?.();
}

export function stopStreakScheduler() {
    if (schedulerTimer) {
        clearInterval(schedulerTimer);
        schedulerTimer = null;
    }
}
