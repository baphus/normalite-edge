import { describe, it, expect } from 'vitest';
import { canRetake, getExamOutcome, isPassingScore, isPracticeAttempt, isResultPending } from '@/lib/examOutcome';

const NOW = new Date('2026-08-10T12:00:00Z').getTime();
const FUTURE = '2026-08-11T12:00:00Z';
const PAST = '2026-08-09T12:00:00Z';

describe('isResultPending', () => {
    it('trusts the server pending flag', () => {
        expect(isResultPending({ isPending: true, feedbackMode: 'IMMEDIATE' }, NOW)).toBe(true);
    });

    it('hides AFTER_SUBMIT first attempts until the deadline', () => {
        expect(isResultPending({ attemptNo: 1, feedbackMode: 'AFTER_SUBMIT', scheduleEnd: FUTURE }, NOW)).toBe(true);
        expect(isResultPending({ attemptNo: 1, feedbackMode: 'AFTER_SUBMIT', scheduleEnd: PAST }, NOW)).toBe(false);
    });

    it('releases retakes, immediate feedback and undated exams', () => {
        expect(isResultPending({ attemptNo: 2, feedbackMode: 'AFTER_SUBMIT', scheduleEnd: FUTURE }, NOW)).toBe(false);
        expect(isResultPending({ attemptNo: 1, feedbackMode: 'IMMEDIATE', scheduleEnd: FUTURE }, NOW)).toBe(false);
        expect(isResultPending({ attemptNo: 1, feedbackMode: 'AFTER_SUBMIT', scheduleEnd: null }, NOW)).toBe(false);
    });

    it('never marks an unsubmitted exam pending', () => {
        expect(isResultPending({ submitted: false, feedbackMode: 'AFTER_SUBMIT', scheduleEnd: FUTURE }, NOW)).toBe(false);
    });
});

describe('exam outcome helpers', () => {
    it('detects retake eligibility and practice attempts', () => {
        expect(canRetake({ allowRetakes: true, submitted: true })).toBe(true);
        expect(canRetake({ allowRetakes: false, submitted: true })).toBe(false);
        expect(canRetake({ allowRetakes: true, submitted: false })).toBe(false);
        expect(isPracticeAttempt({ allowRetakes: true, attemptNo: 2 })).toBe(true);
        expect(isPracticeAttempt({ allowRetakes: true, attemptNo: 1 })).toBe(false);
    });

    it('uses the same pass threshold as result tiers', () => {
        expect(isPassingScore(65)).toBe(true);
        expect(isPassingScore(64.9)).toBe(false);
    });

    it('combines the derived outcome', () => {
        expect(getExamOutcome({
            submitted: true,
            attemptNo: 2,
            feedbackMode: 'AFTER_SUBMIT',
            scheduleEnd: FUTURE,
            allowRetakes: true,
            score: 90,
        }, NOW)).toEqual({
            attemptNo: 2,
            resultsPending: false,
            canRetake: true,
            isPracticeAttempt: true,
            passed: true,
        });
    });
});
