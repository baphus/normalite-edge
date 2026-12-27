import { Prisma } from '@prisma/client';

export const FIRST_ATTEMPT_NO = 1;

type ReleaseExam = {
    feedbackMode?: string | null;
    scheduleEnd?: Date | string | null;
};

type ReleaseAttempt = {
    attemptNo?: number | null;
};

export function isFirstAttempt(attempt: ReleaseAttempt): boolean {
    return (attempt.attemptNo ?? FIRST_ATTEMPT_NO) === FIRST_ATTEMPT_NO;
}

/**
 * Decide whether a submitted attempt's result should be revealed to its owner.
 *
 * - Retakes (`attemptNo > 1`) always show results immediately.
 * - `IMMEDIATE` feedback shows results immediately.
 * - Exams with no deadline show results immediately.
 * - `AFTER_SUBMIT` first attempts reveal after `scheduleEnd` has passed.
 */
export function isResultReleased(exam: ReleaseExam, attempt: ReleaseAttempt, now: Date = new Date()): boolean {
    if (!isFirstAttempt(attempt)) return true;
    if (exam.feedbackMode === 'IMMEDIATE') return true;
    if (!exam.scheduleEnd) return true;
    return new Date(exam.scheduleEnd) <= now;
}

/** Prisma filter form of the release rule for exams (matches `isResultReleased`). */
export function releasedExamWhere(now: Date = new Date()): Prisma.ExamWhereInput {
    return {
        OR: [
            { feedbackMode: 'IMMEDIATE' },
            { scheduleEnd: null },
            { scheduleEnd: { lte: now } },
        ],
    };
}

/** Submitted first-attempt rows whose result is released to their owner. */
export function releasedAttemptWhere(userId: string, now: Date = new Date()): Prisma.AttemptWhereInput {
    return {
        userId,
        status: 'SUBMITTED',
        attemptNo: FIRST_ATTEMPT_NO,
        exam: releasedExamWhere(now),
    };
}
