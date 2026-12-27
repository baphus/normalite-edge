import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { FIRST_ATTEMPT_NO, isFirstAttempt, isResultReleased, releasedAttemptWhere, releasedExamWhere } from '../services/resultRelease';

const now = new Date('2026-08-10T12:00:00.000Z');

describe('isResultReleased', () => {
    it('releases retakes immediately regardless of exam settings', () => {
        assert.equal(
            isResultReleased({ feedbackMode: 'AFTER_SUBMIT', scheduleEnd: new Date('2026-08-20T00:00:00Z') }, { attemptNo: 2 }, now),
            true,
        );
    });

    it('releases IMMEDIATE exams immediately', () => {
        assert.equal(
            isResultReleased({ feedbackMode: 'IMMEDIATE', scheduleEnd: new Date('2026-08-20T00:00:00Z') }, { attemptNo: 1 }, now),
            true,
        );
    });

    it('releases exams without a deadline immediately', () => {
        assert.equal(isResultReleased({ feedbackMode: 'AFTER_SUBMIT', scheduleEnd: null }, { attemptNo: 1 }, now), true);
    });

    it('holds AFTER_SUBMIT first attempts until the deadline has passed', () => {
        assert.equal(
            isResultReleased({ feedbackMode: 'AFTER_SUBMIT', scheduleEnd: new Date('2026-08-10T12:00:01Z') }, { attemptNo: 1 }, now),
            false,
        );
        assert.equal(
            isResultReleased({ feedbackMode: 'AFTER_SUBMIT', scheduleEnd: new Date('2026-08-10T12:00:00Z') }, { attemptNo: 1 }, now),
            true,
        );
    });
});

describe('isFirstAttempt', () => {
    it('treats missing attempt numbers as first attempts', () => {
        assert.equal(isFirstAttempt({}), true);
        assert.equal(isFirstAttempt({ attemptNo: FIRST_ATTEMPT_NO }), true);
        assert.equal(isFirstAttempt({ attemptNo: 2 }), false);
    });
});

describe('release filters', () => {
    it('builds an exam filter matching the release predicate', () => {
        assert.deepEqual(releasedExamWhere(now), {
            OR: [
                { feedbackMode: 'IMMEDIATE' },
                { scheduleEnd: null },
                { scheduleEnd: { lte: now } },
            ],
        });
    });

    it('scopes released attempts to the user first submitted attempts', () => {
        assert.deepEqual(releasedAttemptWhere('user-1', now), {
            userId: 'user-1',
            status: 'SUBMITTED',
            attemptNo: 1,
            exam: releasedExamWhere(now),
        });
    });
});
