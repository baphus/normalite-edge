import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    answersToMap,
    buildAnswerUpsert,
    buildFinalizationData,
    clampCurrentQuestionIndex,
    computeRemainingSeconds,
    computeTimeSpentSeconds,
    gradeAttempt,
    isAnswerCorrect,
    mergeAnswers,
    normalizeChoice,
} from '../services/attemptGrading';

const questions = [
    { id: 'q1', correctChoice: 'A' },
    { id: 'q2', correctChoice: 'B' },
    { id: 'q3', correctChoice: 'C' },
];

const startedAt = new Date('2026-08-10T12:00:00.000Z');
const endsAt = new Date('2026-08-10T12:30:00.000Z');
const now = new Date('2026-08-10T12:10:00.000Z');

describe('choice normalization', () => {
    it('trims and uppercases choices', () => {
        assert.equal(normalizeChoice(' b '), 'B');
        assert.equal(normalizeChoice(null), '');
    });

    it('does not treat an empty answer as correct for an empty key', () => {
        assert.equal(isAnswerCorrect('', ''), false);
        assert.equal(isAnswerCorrect('a', 'A'), true);
    });
});

describe('answer map and merge', () => {
    it('keeps stored answers as base and lets incoming overwrite', () => {
        const stored = [{ questionId: 'q1', selectedChoice: 'A' }, { questionId: 'q2', selectedChoice: 'B' }];
        assert.deepEqual(answersToMap(stored), { q1: 'A', q2: 'B' });
        assert.deepEqual(mergeAnswers(stored, { q2: ' c ', q3: 'D' }), { q1: 'A', q2: 'C', q3: 'D' });
    });
});

describe('gradeAttempt', () => {
    it('scores correct, incorrect and skipped answers', () => {
        const result = gradeAttempt(questions, { q1: 'a', q2: 'B' });
        assert.deepEqual(result, {
            totalQuestions: 3,
            correct: 2,
            incorrect: 0,
            skipped: 1,
            answered: 2,
            percentage: 66.67,
        });
    });

    it('handles an empty exam', () => {
        assert.equal(gradeAttempt([], {}).percentage, 0);
    });
});

describe('clampCurrentQuestionIndex', () => {
    it('clamps within bounds and returns null for garbage', () => {
        assert.equal(clampCurrentQuestionIndex(-2, 5), 0);
        assert.equal(clampCurrentQuestionIndex(9, 5), 4);
        assert.equal(clampCurrentQuestionIndex('2', 5), 2);
        assert.equal(clampCurrentQuestionIndex(undefined, 5), null);
        assert.equal(clampCurrentQuestionIndex(1, 0), 0);
    });
});

describe('clock helpers', () => {
    it('computes remaining and time spent without going negative', () => {
        assert.equal(computeRemainingSeconds(endsAt, now.getTime()), 1200);
        assert.equal(computeRemainingSeconds(startedAt, now.getTime()), 0);
        assert.equal(computeTimeSpentSeconds(startedAt, endsAt, now.getTime()), 600);
        assert.equal(computeTimeSpentSeconds(startedAt, endsAt, endsAt.getTime() + 60_000), 1800);
    });
});

describe('buildFinalizationData', () => {
    it('zeroes remaining time on auto submit and includes a valid question index', () => {
        const data = buildFinalizationData({
            grading: gradeAttempt(questions, { q1: 'A' }),
            startedAt,
            endsAt,
            submissionType: 'AUTO',
            now,
            currentQuestionIndex: 2,
        });
        assert.equal(data.status, 'SUBMITTED');
        assert.equal(data.submissionType, 'AUTO');
        assert.equal(data.score, 1);
        assert.equal(data.remainingSeconds, 0);
        assert.equal(data.timeSpentSeconds, 600);
        assert.equal(data.currentQuestionIndex, 2);
    });

    it('keeps remaining time on manual submit and omits a missing question index', () => {
        const data = buildFinalizationData({
            grading: gradeAttempt(questions, { q1: 'A' }),
            startedAt,
            endsAt,
            submissionType: 'MANUAL',
            now,
            currentQuestionIndex: null,
        });
        assert.equal(data.remainingSeconds, 1200);
        assert.equal('currentQuestionIndex' in data, false);
    });
});

describe('buildAnswerUpsert', () => {
    it('uses existing timestamps when the same choice is saved again', () => {
        const existing = {
            questionId: 'q1',
            selectedChoice: 'A',
            viewedAt: new Date('2026-08-10T12:01:00Z'),
            answeredAt: new Date('2026-08-10T12:02:00Z'),
            elapsedSeconds: 30,
        };
        const upsert = buildAnswerUpsert({
            attemptId: 'attempt-1',
            question: questions[0],
            selectedChoice: 'a',
            existingAnswer: existing,
            meta: {
                viewedAt: '2026-08-10T12:05:00Z',
                answeredAt: '2026-08-10T12:06:00Z',
                elapsedSeconds: 10,
            },
            startedAt,
            now,
        });
        assert.equal(upsert.update.isCorrect, true);
        assert.equal(upsert.update.selectedChoice, 'A');
        assert.deepEqual(upsert.update.viewedAt, existing.viewedAt);
        assert.deepEqual(upsert.update.answeredAt, existing.answeredAt);
        assert.equal(upsert.update.elapsedSeconds, 30);
        assert.equal(upsert.create.attemptId, 'attempt-1');
    });

    it('rejects client timestamps outside the attempt clock and falls back to server time', () => {
        const upsert = buildAnswerUpsert({
            attemptId: 'attempt-1',
            question: questions[0],
            selectedChoice: 'B',
            meta: {
                viewedAt: '2020-01-01T00:00:00Z',
                answeredAt: '2030-01-01T00:00:00Z',
                elapsedSeconds: -5,
            },
            startedAt,
            now,
        });
        assert.equal(upsert.update.isCorrect, false);
        assert.equal(upsert.update.viewedAt, null);
        assert.deepEqual(upsert.update.answeredAt, now);
        assert.equal(upsert.update.elapsedSeconds, null);
    });

    it('accepts client answeredAt when the choice changed and keeps the larger elapsed time', () => {
        const existing = {
            questionId: 'q1',
            selectedChoice: 'A',
            answeredAt: new Date('2026-08-10T12:02:00Z'),
            elapsedSeconds: 40,
        };
        const upsert = buildAnswerUpsert({
            attemptId: 'attempt-1',
            question: questions[0],
            selectedChoice: 'C',
            existingAnswer: existing,
            meta: {
                answeredAt: '2026-08-10T12:05:00Z',
                elapsedSeconds: 90,
            },
            startedAt,
            now,
        });
        assert.deepEqual(upsert.update.answeredAt, new Date('2026-08-10T12:05:00Z'));
        assert.equal(upsert.update.elapsedSeconds, 90);
    });
});
