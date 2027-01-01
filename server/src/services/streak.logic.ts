/**
 * Pure streak calendar math. Dates are UTC midnights that represent the
 * user's local calendar day, matching the existing `DATE` column convention.
 */

export const SNOW_DAYS_PER_MONTH = 2;

export type StreakState = 'NONE' | 'ON_TRACK' | 'COOLING' | 'FROZEN' | 'ENDED';

export interface LocalClock {
    /** UTC midnight for the user's local calendar date. */
    date: Date;
    dateKey: string;
    hour: number;
    minute: number;
    /** IANA zone when available, otherwise null (offset fallback). */
    timeZone: string | null;
    offsetMinutes: number;
}

export interface ReconcilePlan {
    snowDatesToCreate: Date[];
    endedOn: Date | null;
    endedStreak: number | null;
}

export function addDays(date: Date, days: number): Date {
    const next = new Date(date);
    next.setUTCDate(next.getUTCDate() + days);
    return next;
}

export function toUtcMidnight(date: Date): Date {
    return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function dateKey(date: Date): string {
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}-${String(date.getUTCDate()).padStart(2, '0')}`;
}

export function monthKey(date: Date): string {
    return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
}

export function formatStreakDate(date: Date): string {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        timeZone: 'UTC',
    }).format(date);
}

export function isValidTimeZone(value: unknown): value is string {
    if (typeof value !== 'string') return false;
    const trimmed = value.trim();
    if (!trimmed || trimmed.length > 64) return false;
    try {
        new Intl.DateTimeFormat('en-US', { timeZone: trimmed }).format();
        return true;
    } catch {
        return false;
    }
}

/** Clamp a client UTC offset to the real world range (UTC-12 … UTC+14). */
export function normalizeTimezoneOffset(value: unknown): number {
    const parsed = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10);
    if (!Number.isFinite(parsed)) return 0;
    return Math.min(840, Math.max(-840, Math.trunc(parsed)));
}

/**
 * The user's local date and hour. Prefers the IANA zone (needed for DST-aware
 * scheduling); falls back to the JS offset convention when only `tz` is known
 * (UTC+8 = -480).
 */
export function getLocalClock(
    nowMs: number,
    timeZone?: string | null,
    offsetMinutes: number = 0,
): LocalClock {
    offsetMinutes = normalizeTimezoneOffset(offsetMinutes);
    if (isValidTimeZone(timeZone)) {
        const parts = new Intl.DateTimeFormat('en-US', {
            timeZone: timeZone.trim(),
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            hourCycle: 'h23',
        }).formatToParts(new Date(nowMs));
        const values: Record<string, string> = {};
        for (const part of parts) {
            if (part.type !== 'literal') values[part.type] = part.value;
        }
        const year = Number(values.year);
        const month = Number(values.month);
        const day = Number(values.day);
        const date = new Date(Date.UTC(year, month - 1, day));
        return {
            date,
            dateKey: dateKey(date),
            hour: Number(values.hour) % 24,
            minute: Number(values.minute),
            timeZone: timeZone.trim(),
            offsetMinutes,
        };
    }

    const shifted = new Date(nowMs - offsetMinutes * 60_000);
    const date = new Date(
        Date.UTC(shifted.getUTCFullYear(), shifted.getUTCMonth(), shifted.getUTCDate()),
    );
    return {
        date,
        dateKey: dateKey(date),
        hour: shifted.getUTCHours(),
        minute: shifted.getUTCMinutes(),
        timeZone: null,
        offsetMinutes,
    };
}

/**
 * Extend or keep a streak on an activity day. `gapCoveredBySnow` is true when
 * every missed day between the last activity and today is protected, so a gap
 * still extends the streak by exactly one rather than restarting it.
 */
export function computeNextStreak(
    existing: { currentStreak: number; longestStreak: number; lastActiveDate: Date } | null,
    todayMidnight: Date,
    options?: { gapCoveredBySnow?: boolean },
) {
    if (!existing) {
        return { currentStreak: 1, longestStreak: 1 };
    }

    if (existing.currentStreak <= 0) {
        return {
            currentStreak: 1,
            longestStreak: Math.max(existing.longestStreak, 1),
        };
    }

    const lastActiveMidnight = toUtcMidnight(existing.lastActiveDate);
    const diffDays = Math.round(
        (todayMidnight.getTime() - lastActiveMidnight.getTime()) / 86_400_000,
    );

    if (diffDays === 0) {
        return { currentStreak: existing.currentStreak, longestStreak: existing.longestStreak };
    }
    if (diffDays === 1 || (diffDays > 1 && options?.gapCoveredBySnow)) {
        const currentStreak = existing.currentStreak + 1;
        return { currentStreak, longestStreak: Math.max(existing.longestStreak, currentStreak) };
    }
    if (diffDays < 0) {
        // Travelled backwards across the date line — keep the streak intact.
        return { currentStreak: existing.currentStreak, longestStreak: existing.longestStreak };
    }
    return { currentStreak: 1, longestStreak: Math.max(existing.longestStreak, 1) };
}

/**
 * Walk every missed day from the day after the last real activity through
 * yesterday. Each missed day consumes a Snow Day if that calendar month still
 * has an allowance; the first uncovered day ends the streak.
 *
 * If the gap cannot be fully covered, no new Snow Days are consumed: they only
 * count when they actually keep the streak alive. (Existing Snow Day rows stay
 * as history.)
 *
 * Stops as soon as a day cannot be covered (at most five iterations after a
 * gap, because two Snow Days are available per month), so a year-long gap is
 * constant work rather than a loop over 365 days.
 */
export function reconcilePlan(
    existing: { currentStreak: number; lastActiveDate: Date } | null,
    todayMidnight: Date,
    snowDates: Date[],
): ReconcilePlan {
    if (!existing || existing.currentStreak <= 0) {
        return { snowDatesToCreate: [], endedOn: null, endedStreak: null };
    }

    const lastActive = toUtcMidnight(existing.lastActiveDate);
    const yesterday = addDays(todayMidnight, -1);
    if (lastActive >= yesterday) {
        return { snowDatesToCreate: [], endedOn: null, endedStreak: null };
    }

    const snowKeys = new Set(snowDates.map(dateKey));
    const usedByMonth = new Map<string, number>();
    for (const snowDate of snowDates) {
        const key = monthKey(snowDate);
        usedByMonth.set(key, (usedByMonth.get(key) ?? 0) + 1);
    }

    const snowDatesToCreate: Date[] = [];
    let cursor = addDays(lastActive, 1);

    while (cursor <= yesterday) {
        const cursorKey = dateKey(cursor);
        if (snowKeys.has(cursorKey)) {
            cursor = addDays(cursor, 1);
            continue;
        }

        const month = monthKey(cursor);
        const used = usedByMonth.get(month) ?? 0;
        if (used >= SNOW_DAYS_PER_MONTH) {
            return {
                snowDatesToCreate: [],
                endedOn: cursor,
                endedStreak: existing.currentStreak,
            };
        }

        snowDatesToCreate.push(cursor);
        snowKeys.add(cursorKey);
        usedByMonth.set(month, used + 1);
        cursor = addDays(cursor, 1);
    }

    return { snowDatesToCreate, endedOn: null, endedStreak: null };
}

export function snowDaysUsedInMonth(snowDates: Date[], monthDate: Date): number {
    const target = monthKey(monthDate);
    return snowDates.filter((date) => monthKey(date) === target).length;
}

export function snowDaysRemaining(snowDates: Date[], monthDate: Date): number {
    return Math.max(0, SNOW_DAYS_PER_MONTH - snowDaysUsedInMonth(snowDates, monthDate));
}

export function deriveStreakState(
    existing: { currentStreak: number; longestStreak: number; lastActiveDate: Date } | null,
    todayMidnight: Date,
    snowDateKeys: Set<string>,
): StreakState {
    if (!existing || existing.currentStreak <= 0) {
        return existing && existing.longestStreak > 0 ? 'ENDED' : 'NONE';
    }
    if (dateKey(toUtcMidnight(existing.lastActiveDate)) >= dateKey(todayMidnight)) {
        return 'ON_TRACK';
    }
    return snowDateKeys.has(dateKey(addDays(todayMidnight, -1))) ? 'FROZEN' : 'COOLING';
}

export function buildStreakHistory(
    todayMidnight: Date,
    days: number,
    activeDateKeys: Set<string>,
    snowDateKeys: Set<string>,
): Array<{ date: string; status: 'active' | 'snow' | 'none' }> {
    const history: Array<{ date: string; status: 'active' | 'snow' | 'none' }> = [];
    for (let offset = days - 1; offset >= 0; offset -= 1) {
        const key = dateKey(addDays(todayMidnight, -offset));
        history.push({
            date: key,
            status: activeDateKeys.has(key) ? 'active' : snowDateKeys.has(key) ? 'snow' : 'none',
        });
    }
    return history;
}
