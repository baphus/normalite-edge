import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeNextStreak } from '../services/streak.service';
import {
    buildStreakHistory,
    dateKey,
    deriveStreakState,
    getLocalClock,
    normalizeTimezoneOffset,
    reconcilePlan,
    snowDaysRemaining,
    snowDaysUsedInMonth,
    SNOW_DAYS_PER_MONTH,
} from '../services/streak.logic';
import { getStreakNudge, shouldReconcileCandidate } from '../services/streakScheduler.service';
import { isAllowedPushEndpoint, isValidPushKey } from '../services/push.service';

const day = (iso: string) => new Date(`${iso}T00:00:00.000Z`);

describe('computeNextStreak', () => {
    it('starts a new streak at 1', () => {
        assert.deepEqual(computeNextStreak(null, day('2026-08-10')), { currentStreak: 1, longestStreak: 1 });
    });

    it('is idempotent on the same day', () => {
        const existing = { currentStreak: 4, longestStreak: 7, lastActiveDate: day('2026-08-10') };
        assert.deepEqual(computeNextStreak(existing, day('2026-08-10')), { currentStreak: 4, longestStreak: 7 });
    });

    it('extends a streak on the next day and updates the longest streak', () => {
        const existing = { currentStreak: 4, longestStreak: 4, lastActiveDate: day('2026-08-09') };
        assert.deepEqual(computeNextStreak(existing, day('2026-08-10')), { currentStreak: 5, longestStreak: 5 });
    });

    it('resets after a gap but preserves the longest streak', () => {
        const existing = { currentStreak: 4, longestStreak: 9, lastActiveDate: day('2026-08-07') };
        assert.deepEqual(computeNextStreak(existing, day('2026-08-10')), { currentStreak: 1, longestStreak: 9 });
    });

    it('extends by one across a gap fully covered by Snow Days', () => {
        const existing = { currentStreak: 4, longestStreak: 4, lastActiveDate: day('2026-08-07') };
        assert.deepEqual(
            computeNextStreak(existing, day('2026-08-10'), { gapCoveredBySnow: true }),
            { currentStreak: 5, longestStreak: 5 },
        );
    });

    it('restarts at 1 when the previous streak already ended', () => {
        const existing = { currentStreak: 0, longestStreak: 9, lastActiveDate: day('2026-08-07') };
        assert.deepEqual(computeNextStreak(existing, day('2026-08-10')), { currentStreak: 1, longestStreak: 9 });
    });
});

describe('reconcilePlan', () => {
    it('auto-applies Snow Days to missed days through yesterday', () => {
        const existing = { currentStreak: 5, lastActiveDate: day('2026-08-10') };
        const plan = reconcilePlan(existing, day('2026-08-13'), []);
        assert.deepEqual(plan.snowDatesToCreate.map(dateKey), ['2026-08-11', '2026-08-12']);
        assert.equal(plan.endedOn, null);
        assert.equal(plan.endedStreak, null);
    });

    it('ends the streak without consuming Snow Days when the gap cannot be fully covered', () => {
        const existing = { currentStreak: 5, lastActiveDate: day('2026-08-10') };
        const plan = reconcilePlan(existing, day('2026-08-14'), []);
        assert.deepEqual(plan.snowDatesToCreate, []);
        assert.equal(dateKey(plan.endedOn!), '2026-08-13');
        assert.equal(plan.endedStreak, 5);
    });

    it('leaves existing Snow Days alone and creates none once the streak ends', () => {
        const existing = { currentStreak: 5, lastActiveDate: day('2026-08-10') };
        const plan = reconcilePlan(existing, day('2026-08-14'), [day('2026-08-11')]);
        assert.deepEqual(plan.snowDatesToCreate, []);
        assert.equal(dateKey(plan.endedOn!), '2026-08-13');
        assert.equal(plan.endedStreak, 5);
    });

    it('reuses existing Snow Days without consuming allowance twice', () => {
        const existing = { currentStreak: 5, lastActiveDate: day('2026-08-10') };
        const plan = reconcilePlan(existing, day('2026-08-13'), [day('2026-08-11')]);
        assert.deepEqual(plan.snowDatesToCreate.map(dateKey), ['2026-08-12']);
        assert.equal(plan.endedOn, null);
    });

    it('respects a fresh monthly allowance across a month boundary', () => {
        const existing = { currentStreak: 5, lastActiveDate: day('2026-01-30') };
        const plan = reconcilePlan(existing, day('2026-02-03'), []);
        assert.deepEqual(plan.snowDatesToCreate.map(dateKey), [
            '2026-01-31',
            '2026-02-01',
            '2026-02-02',
        ]);
        assert.equal(plan.endedOn, null);
    });

    it('does nothing when the user was active yesterday or today', () => {
        const activeYesterday = { currentStreak: 5, lastActiveDate: day('2026-08-12') };
        assert.deepEqual(reconcilePlan(activeYesterday, day('2026-08-13'), []), {
            snowDatesToCreate: [],
            endedOn: null,
            endedStreak: null,
        });
    });

    it('does nothing for an inactive streak', () => {
        const ended = { currentStreak: 0, lastActiveDate: day('2026-08-01') };
        assert.deepEqual(reconcilePlan(ended, day('2026-08-13'), []), {
            snowDatesToCreate: [],
            endedOn: null,
            endedStreak: null,
        });
    });

    it('reports Snow Day balance for the current month only', () => {
        const snow = [day('2026-07-30'), day('2026-08-03')];
        assert.equal(snowDaysUsedInMonth(snow, day('2026-08-10')), 1);
        assert.equal(snowDaysRemaining(snow, day('2026-08-10')), SNOW_DAYS_PER_MONTH - 1);
    });
});

describe('deriveStreakState', () => {
    const active = day('2026-08-12');
    const today = day('2026-08-13');

    it('returns NONE when there is no streak history', () => {
        assert.equal(deriveStreakState(null, today, new Set()), 'NONE');
        assert.equal(
            deriveStreakState({ currentStreak: 0, longestStreak: 0, lastActiveDate: active }, today, new Set()),
            'NONE',
        );
    });

    it('returns ENDED when a previous streak was lost', () => {
        assert.equal(
            deriveStreakState({ currentStreak: 0, longestStreak: 8, lastActiveDate: active }, today, new Set()),
            'ENDED',
        );
    });

    it('returns ON_TRACK when active today', () => {
        assert.equal(
            deriveStreakState({ currentStreak: 5, longestStreak: 5, lastActiveDate: today }, today, new Set()),
            'ON_TRACK',
        );
    });

    it('returns COOLING when yesterday was active but today is not done', () => {
        assert.equal(
            deriveStreakState({ currentStreak: 5, longestStreak: 5, lastActiveDate: active }, today, new Set()),
            'COOLING',
        );
    });

    it('returns FROZEN when yesterday was protected by a Snow Day', () => {
        assert.equal(
            deriveStreakState(
                { currentStreak: 5, longestStreak: 5, lastActiveDate: day('2026-08-11') },
                today,
                new Set(['2026-08-12']),
            ),
            'FROZEN',
        );
    });
});

describe('getLocalClock', () => {
    it('uses the IANA timezone over the raw offset', () => {
        const clock = getLocalClock(Date.parse('2026-08-10T16:30:00.000Z'), 'Asia/Manila', 0);
        assert.equal(clock.dateKey, '2026-08-11');
        assert.equal(clock.hour, 0);
        assert.equal(clock.minute, 30);
    });

    it('falls back to the client offset convention when no IANA zone is set', () => {
        const clock = getLocalClock(Date.parse('2026-08-10T16:30:00.000Z'), null, -480);
        assert.equal(clock.dateKey, '2026-08-11');
        assert.equal(clock.hour, 0);
    });

    it('clamps out-of-range offsets to the real UTC-12 … UTC+14 range', () => {
        assert.equal(normalizeTimezoneOffset(-480), -480);
        assert.equal(normalizeTimezoneOffset('9999'), 840);
        assert.equal(normalizeTimezoneOffset('-9999'), -840);
        assert.equal(normalizeTimezoneOffset('not-a-number'), 0);
        assert.equal(normalizeTimezoneOffset(undefined), 0);

        const clock = getLocalClock(Date.parse('2026-08-10T16:30:00.000Z'), null, -99999);
        assert.equal(clock.dateKey, '2026-08-11');
        assert.equal(clock.offsetMinutes, -840);
    });
});

describe('buildStreakHistory', () => {
    it('marks active, snow, and empty days newest last', () => {
        const today = day('2026-08-13');
        const history = buildStreakHistory(
            today,
            3,
            new Set(['2026-08-12']),
            new Set(['2026-08-11']),
        );
        assert.deepEqual(history, [
            { date: '2026-08-11', status: 'snow' },
            { date: '2026-08-12', status: 'active' },
            { date: '2026-08-13', status: 'none' },
        ]);
    });
});

describe('getStreakNudge', () => {
    const clockAt = (iso: string, hour: number) => ({
        date: day(iso),
        dateKey: iso,
        hour,
    });

    it('sends a cooling reminder at 20:00 when today is not done', () => {
        const nudge = getStreakNudge(
            {
                currentStreak: 6,
                longestStreak: 6,
                lastActiveDate: '2026-08-12',
                state: 'COOLING',
                endedStreak: null,
                endedOn: null,
            },
            clockAt('2026-08-13', 20),
        );
        assert.equal(nudge?.kind, 'cooling');
        assert.equal(nudge?.dedupeKey, 'streak:nudge:2026-08-13');
        assert.match(nudge!.title, /6-day streak/);
    });

    it('does not send the cooling reminder before 20:00 or once active today', () => {
        assert.equal(
            getStreakNudge(
                {
                    currentStreak: 6,
                    longestStreak: 6,
                    lastActiveDate: '2026-08-12',
                    state: 'COOLING',
                    endedStreak: null,
                    endedOn: null,
                },
                clockAt('2026-08-13', 19),
            ),
            null,
        );
        assert.equal(
            getStreakNudge(
                {
                    currentStreak: 6,
                    longestStreak: 6,
                    lastActiveDate: '2026-08-13',
                    state: 'ON_TRACK',
                    endedStreak: null,
                    endedOn: null,
                },
                clockAt('2026-08-13', 20),
            ),
            null,
        );
    });

    it('uses the frozen copy when a Snow Day protected yesterday', () => {
        const nudge = getStreakNudge(
            {
                currentStreak: 6,
                longestStreak: 6,
                lastActiveDate: '2026-08-11',
                state: 'FROZEN',
                endedStreak: null,
                endedOn: null,
            },
            clockAt('2026-08-13', 20),
        );
        assert.equal(nudge?.kind, 'frozen');
        assert.match(nudge!.title, /Snow Day/);
    });

    it('sends the ended reminder between 09:00 and 11:59 the morning after', () => {
        const ended = {
            currentStreak: 0,
            longestStreak: 12,
            lastActiveDate: '2026-08-10',
            state: 'ENDED' as const,
            endedStreak: 9,
            endedOn: '2026-08-12',
        };
        assert.equal(getStreakNudge(ended, clockAt('2026-08-13', 8)), null);
        assert.equal(getStreakNudge(ended, clockAt('2026-08-13', 12)), null);
        const nudge = getStreakNudge(ended, clockAt('2026-08-13', 9));
        assert.equal(nudge?.kind, 'ended');
        assert.match(nudge!.title, /9-day streak ended yesterday/);
        assert.equal(getStreakNudge(ended, clockAt('2026-08-14', 9)), null);
    });
});

describe('shouldReconcileCandidate', () => {
    const clockAt = (iso: string, hour: number) => ({
        date: day(iso),
        dateKey: iso,
        hour,
    });

    it('runs an active streak at 20:00 only when today is not done', () => {
        const yesterday = { currentStreak: 5, lastActiveDate: day('2026-08-12'), endedOn: null };
        assert.equal(shouldReconcileCandidate(yesterday, clockAt('2026-08-13', 20)), true);
        assert.equal(shouldReconcileCandidate(yesterday, clockAt('2026-08-13', 19)), false);

        const doneToday = { currentStreak: 5, lastActiveDate: day('2026-08-13'), endedOn: null };
        assert.equal(shouldReconcileCandidate(doneToday, clockAt('2026-08-13', 20)), false);
    });

    it('checks active streaks in the morning only when they could have ended yesterday', () => {
        const stale = { currentStreak: 5, lastActiveDate: day('2026-08-11'), endedOn: null };
        assert.equal(shouldReconcileCandidate(stale, clockAt('2026-08-13', 9)), true);
        assert.equal(shouldReconcileCandidate(stale, clockAt('2026-08-13', 12)), false);

        const activeYesterday = {
            currentStreak: 5,
            lastActiveDate: day('2026-08-12'),
            endedOn: null,
        };
        assert.equal(shouldReconcileCandidate(activeYesterday, clockAt('2026-08-13', 9)), false);
    });

    it('nudges ended streaks only the morning after they ended', () => {
        const ended = { currentStreak: 0, lastActiveDate: day('2026-08-10'), endedOn: day('2026-08-12') };
        assert.equal(shouldReconcileCandidate(ended, clockAt('2026-08-13', 9)), true);
        assert.equal(shouldReconcileCandidate(ended, clockAt('2026-08-13', 8)), false);
        assert.equal(shouldReconcileCandidate(ended, clockAt('2026-08-13', 12)), false);
        assert.equal(shouldReconcileCandidate(ended, clockAt('2026-08-14', 9)), false);
        assert.equal(
            shouldReconcileCandidate(
                { currentStreak: 0, lastActiveDate: day('2026-08-10'), endedOn: null },
                clockAt('2026-08-13', 9),
            ),
            false,
        );
    });
});

describe('push endpoint validation', () => {
    it('accepts known HTTPS browser push providers', () => {
        assert.equal(isAllowedPushEndpoint('https://fcm.googleapis.com/fcm/send/abc'), true);
        assert.equal(
            isAllowedPushEndpoint('https://updates.push.services.mozilla.com/wpush/v2/abc'),
            true,
        );
        assert.equal(isAllowedPushEndpoint('https://web.push.apple.com/abc'), true);
        assert.equal(isAllowedPushEndpoint('https://wns2-par02p.notify.windows.com/w/?token=abc'), true);
    });

    it('rejects arbitrary hosts, plain HTTP, credentials, and malformed endpoints', () => {
        assert.equal(isAllowedPushEndpoint('http://fcm.googleapis.com/fcm/send/abc'), false);
        assert.equal(isAllowedPushEndpoint('https://fcm.googleapis.com.evil.example/abc'), false);
        assert.equal(isAllowedPushEndpoint('https://user:pass@fcm.googleapis.com/abc'), false);
        assert.equal(isAllowedPushEndpoint('https://localhost/abc'), false);
        assert.equal(isAllowedPushEndpoint('not a url'), false);
        assert.equal(isAllowedPushEndpoint(null), false);
    });

    it('validates subscription key shape', () => {
        assert.equal(isValidPushKey('BOrq7Y2s_valid-key_123'), true);
        assert.equal(isValidPushKey(''), false);
        assert.equal(isValidPushKey('has spaces'), false);
        assert.equal(isValidPushKey('x'.repeat(513)), false);
    });
});
