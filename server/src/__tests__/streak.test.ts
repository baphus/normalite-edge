import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeNextStreak } from '../services/streak.service';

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
});
