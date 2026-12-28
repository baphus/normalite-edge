import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { computeRevieweeAchievements } from '../services/achievements.service';

const none = {
    profileReady: false,
    hasCompletedDeckSession: false,
    hasSubmittedAttempt: false,
    hasAnsweredDailyQuestion: false,
    longestStreak: 0,
};

describe('computeRevieweeAchievements', () => {
    it('locks all five achievements for a fresh account', () => {
        const result = computeRevieweeAchievements(none);

        assert.equal(result.total, 5);
        assert.equal(result.unlocked, 0);
        assert.deepEqual(
            result.items.map((item) => item.id),
            ['profile', 'study', 'exam', 'daily', 'streak'],
        );
        assert.equal(result.items.every((item) => !item.unlocked), true);
    });

    it('unlocks each achievement from its own activity signal', () => {
        const result = computeRevieweeAchievements({
            profileReady: true,
            hasCompletedDeckSession: true,
            hasSubmittedAttempt: true,
            hasAnsweredDailyQuestion: true,
            longestStreak: 3,
        });

        assert.equal(result.unlocked, 5);
        assert.equal(result.items.every((item) => item.unlocked), true);
    });

    it('keeps the streak locked below three days and reports partial progress', () => {
        const result = computeRevieweeAchievements({
            ...none,
            profileReady: true,
            hasAnsweredDailyQuestion: true,
            longestStreak: 2,
        });

        assert.equal(result.unlocked, 2);
        assert.deepEqual(
            result.items.filter((item) => item.unlocked).map((item) => item.id),
            ['profile', 'daily'],
        );
    });
});
