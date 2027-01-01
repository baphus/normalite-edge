export type StreakState = 'NONE' | 'ON_TRACK' | 'COOLING' | 'FROZEN' | 'ENDED';

export type StreakHistoryStatus = 'active' | 'snow' | 'none';

export interface StreakHistoryDay {
    date: string;
    status: StreakHistoryStatus;
}

export interface StreakSnowDays {
    allowance: number;
    usedThisMonth: number;
    remainingThisMonth: number;
    protectedDates: string[];
}

export interface StreakData {
    currentStreak: number;
    longestStreak: number;
    /** Every active "YYYY-MM-DD" date, not just the current week. */
    activeDays: string[];
    completedTotal: number;
    lastActiveDate: string | null;
    today: string;
    state: StreakState;
    endedStreak: number | null;
    endedOn: string | null;
    snowDays: StreakSnowDays;
    history: StreakHistoryDay[];
    notificationsEnabled: boolean;
    hasPushSubscription: boolean;
    timezone: string | null;
}

export type StreakMomentKind = 'daily' | 'snow' | 'milestone' | 'personal-best';

export interface StreakMoment {
    kind: StreakMomentKind;
    streak: number;
    milestone?: number;
    snowDates?: string[];
}

/** Milestone days that earn a full celebration. */
export const STREAK_MILESTONES = [3, 7, 14, 30, 50, 100, 365] as const;

export const SNOW_DAYS_PER_MONTH = 2;

/** Format a Date as "YYYY-MM-DD" in the browser's local timezone. */
export function toLocalDateKey(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

export function getUserTimeZone(): string | undefined {
    try {
        return Intl.DateTimeFormat().resolvedOptions().timeZone || undefined;
    } catch {
        return undefined;
    }
}

export function nextMilestone(currentStreak: number): number | null {
    for (const milestone of STREAK_MILESTONES) {
        if (milestone > currentStreak) return milestone;
    }
    return null;
}

type RawStreak = Partial<StreakData> & {
    currentStreak?: number;
    longestStreak?: number;
    activeDays?: string[];
    completedTotal?: number;
};

/**
 * Fill fields that older API payloads (and test mocks) omit so consumers never
 * have to guard every property.
 */
export function normalizeStreakData(raw: RawStreak): StreakData {
    const currentStreak = raw.currentStreak ?? 0;
    const longestStreak = raw.longestStreak ?? 0;
    const state: StreakState =
        raw.state ?? (currentStreak > 0 ? 'ON_TRACK' : longestStreak > 0 ? 'ENDED' : 'NONE');

    return {
        currentStreak,
        longestStreak,
        activeDays: raw.activeDays ?? [],
        completedTotal: raw.completedTotal ?? 0,
        lastActiveDate: raw.lastActiveDate ?? null,
        today: raw.today ?? toLocalDateKey(new Date()),
        state,
        endedStreak: raw.endedStreak ?? (state === 'ENDED' && longestStreak > 0 ? longestStreak : null),
        endedOn: raw.endedOn ?? null,
        snowDays: {
            allowance: raw.snowDays?.allowance ?? SNOW_DAYS_PER_MONTH,
            usedThisMonth: raw.snowDays?.usedThisMonth ?? 0,
            remainingThisMonth:
                raw.snowDays?.remainingThisMonth ??
                Math.max(0, SNOW_DAYS_PER_MONTH - (raw.snowDays?.usedThisMonth ?? 0)),
            protectedDates: raw.snowDays?.protectedDates ?? [],
        },
        history: raw.history ?? [],
        notificationsEnabled: raw.notificationsEnabled ?? true,
        hasPushSubscription: raw.hasPushSubscription ?? false,
        timezone: raw.timezone ?? null,
    };
}

/**
 * Decide which moment to show after a fresh streak fetch. The first fetch is
 * always quiet; afterwards priority is milestone > personal best > Snow Day >
 * ordinary daily extension.
 */
export function detectStreakMoment(
    prev: StreakData | null,
    next: StreakData,
): StreakMoment | null {
    if (!prev) return null;

    const streakIncreased = next.currentStreak > prev.currentStreak;
    let milestone: StreakMoment | null = null;
    let personalBest: StreakMoment | null = null;
    let daily: StreakMoment | null = null;

    if (streakIncreased) {
        if ((STREAK_MILESTONES as readonly number[]).includes(next.currentStreak)) {
            milestone = {
                kind: 'milestone',
                streak: next.currentStreak,
                milestone: next.currentStreak,
            };
        } else if (
            // Only a return past a previous best feels like a personal record;
            // the initial climb is every day a new best, which would be noisy.
            prev.currentStreak > 0 &&
            prev.longestStreak > prev.currentStreak &&
            next.currentStreak > prev.longestStreak
        ) {
            personalBest = { kind: 'personal-best', streak: next.currentStreak };
        }
        daily = { kind: 'daily', streak: next.currentStreak };
    }

    const prevSnow = new Set(prev.snowDays.protectedDates);
    const newSnow = next.snowDays.protectedDates.filter((date) => !prevSnow.has(date));
    const snow: StreakMoment | null =
        newSnow.length > 0 && next.state !== 'ENDED'
            ? { kind: 'snow', streak: next.currentStreak, snowDates: newSnow }
            : null;

    return milestone ?? personalBest ?? snow ?? daily;
}
