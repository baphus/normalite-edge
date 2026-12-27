import { describe, it, expect } from 'vitest';
import {
    computeRemainingFromEndsAt,
    formatTabViolationTitle,
    getTimeSpent,
    getTimerWarning,
    hydrateExamSession,
    normalizeExamQuestions,
    normalizeGraceSeconds,
    sanitizeAnswersMap,
    type AttemptStartResponse,
    type LocalDraft,
} from '@/lib/examSession';

const NOW = Date.parse('2026-01-01T00:00:00.000Z');

const payload = (overrides: Partial<AttemptStartResponse> = {}): AttemptStartResponse => ({
    id: 'attempt-1',
    status: 'IN_PROGRESS',
    remainingSeconds: 600,
    currentQuestionIndex: 0,
    exam: {
        id: 'exam-1',
        title: 'Mock Exam',
        subject: 'Biology',
        timeLimit: 10,
        totalItems: 2,
        questions: [
            { id: 'q1', orderNo: 1, text: 'Q1', choices: ['A', 'B', 'C', 'D'], section: 'Section A' },
            { id: 'q2', orderNo: 2, text: 'Q2', choices: ['A', 'B', 'C', 'D'], section: 'Section A' },
        ],
    },
    answers: {},
    answerMeta: {},
    ...overrides,
});

const draft = (overrides: Partial<LocalDraft> = {}): LocalDraft => ({
    attemptId: 'attempt-1',
    answers: {},
    currentIndex: 0,
    timeLeft: 600,
    updatedAt: NOW,
    ...overrides,
});

describe('examSession pure helpers', () => {
    it('normalizes and filters exam questions, then renumbers order', () => {
        const normalized = normalizeExamQuestions([
            { id: 'q2', orderNo: 5, text: 'Second', choices: ['a', 'b'] },
            { id: 'q1', orderNo: 1, text: 'First', choices: ['x', 'y', 'z', 'w'] },
            { id: 'q3', text: '   ', choices: ['a'] },
            { id: 'q4', text: 'No choices', choices: [] },
        ]);

        expect(normalized.map((q) => q.id)).toEqual(['q1', 'q2']);
        expect(normalized.map((q) => q.orderNo)).toEqual([1, 2]);
    });

    it('computes remaining time from the server deadline and reaches zero at expiry', () => {
        const deadline = NOW + 10_500;
        expect(computeRemainingFromEndsAt(deadline, NOW)).toBe(10);
        expect(computeRemainingFromEndsAt(deadline, deadline)).toBe(0);
        expect(computeRemainingFromEndsAt(deadline, deadline + 5000)).toBe(0);
        expect(computeRemainingFromEndsAt(null, NOW)).toBeNull();
    });

    it('hydrates server state and resumes at the first unanswered question', () => {
        const hydrated = hydrateExamSession(
            payload({
                endsAt: new Date(NOW + 300_500).toISOString(),
                currentQuestionIndex: undefined,
                answers: { q1: 'B', unknown: 'A' },
                answerMeta: { q1: { viewedAt: 'not-a-date', elapsedSeconds: 3 } },
            }),
            null,
            { now: NOW },
        );

        expect(hydrated.attemptId).toBe('attempt-1');
        expect(hydrated.endsAtMs).toBe(NOW + 300_500);
        expect(hydrated.timeLeft).toBe(300);
        expect(hydrated.totalSeconds).toBe(300);
        expect(hydrated.answers).toEqual({ q1: 'B' });
        expect(hydrated.currentIndex).toBe(1);
        expect(hydrated.dirty).toBe(false);
        expect(hydrated.answerMeta.q1?.viewedAt).toBeNull();
        expect(hydrated.answerMeta.q1?.elapsedSeconds).toBe(3);
    });

    it('synthesizes an authoritative deadline when the server omits endsAt', () => {
        const hydrated = hydrateExamSession(payload(), null, { now: NOW });

        expect(hydrated.endsAtMs).toBe(NOW + 600_000);
        expect(hydrated.timeLeft).toBe(600);
        expect(hydrated.totalSeconds).toBe(600);
    });

    it('merges a matching local draft over server state and flags it dirty', () => {
        const hydrated = hydrateExamSession(
            payload({
                answers: { q1: 'A' },
                currentQuestionIndex: 0,
            }),
            draft({
                answers: { q2: 'C' },
                flagged: { q2: true },
                answerMeta: { q2: { elapsedSeconds: 5 } },
                questionElapsedMs: { q2: 5000 },
                currentIndex: 1,
                timeLeft: 480,
            }),
            { now: NOW },
        );

        expect(hydrated.answers).toEqual({ q1: 'A', q2: 'C' });
        expect(hydrated.flagged).toEqual({ q2: true });
        expect(hydrated.answerMeta.q2?.flagged).toBeUndefined();
        expect(hydrated.answerMeta.q2?.elapsedSeconds).toBe(5);
        expect(hydrated.questionElapsedMs.q2).toBe(5000);
        expect(hydrated.currentIndex).toBe(1);
        expect(hydrated.timeLeft).toBe(480);
        expect(hydrated.dirty).toBe(true);
    });

    it('ignores a draft belonging to a different attempt', () => {
        const hydrated = hydrateExamSession(
            payload({ answers: { q1: 'D' } }),
            draft({ attemptId: 'other-attempt', answers: { q2: 'C' } }),
            { now: NOW },
        );

        expect(hydrated.answers).toEqual({ q1: 'D' });
        expect(hydrated.dirty).toBe(false);
    });

    it('falls back to the exam-take question payload when the attempt has none', () => {
        const hydrated = hydrateExamSession(
            payload({
                exam: {
                    ...payload().exam,
                    questions: [],
                },
            }),
            null,
            {
                now: NOW,
                fallbackQuestions: [{ id: 'f1', orderNo: 1, text: 'Fallback', choices: ['a', 'b', 'c', 'd'] }],
            },
        );

        expect(hydrated.exam.questions).toHaveLength(1);
        expect(hydrated.exam.questions[0].text).toBe('Fallback');
    });

    it('sanitizes answers and computes elapsed time', () => {
        const questions = payload().exam.questions;
        expect(sanitizeAnswersMap({ q1: ' b ', q2: 'Z', nope: 'A' }, questions)).toEqual({ q1: 'B' });
        expect(getTimeSpent(10, 420)).toBe(180);
        expect(getTimeSpent(10, 9999)).toBe(0);
    });

    it('announces the most urgent threshold crossed between two ticks', () => {
        expect(getTimerWarning(null, 300)).toBeNull();
        expect(getTimerWarning(301, 300)).toBe('5 minutes remaining');
        expect(getTimerWarning(121, 120)).toBe('2 minutes remaining');
        expect(getTimerWarning(180, 20)).toBe('30 seconds remaining');
        expect(getTimerWarning(30, 29)).toBeNull();
        expect(getTimerWarning(100, 110)).toBeNull();
    });

    it('formats tab-violation titles and clamps grace seconds', () => {
        expect(formatTabViolationTitle(NOW + 5400, NOW, 'Exam')).toBe('Return in 6s | Exam');
        expect(normalizeGraceSeconds(0)).toBe(5);
        expect(normalizeGraceSeconds(99)).toBe(30);
        expect(normalizeGraceSeconds(7.6)).toBe(8);
    });
});
