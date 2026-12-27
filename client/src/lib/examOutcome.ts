import { getTierLabel } from './examTheme';

export interface ExamOutcomeInput {
    /** Whether the user has a submitted first attempt; defaults to true. */
    submitted?: boolean | null;
    isPending?: boolean | null;
    attemptNo?: number | null;
    feedbackMode?: string | null;
    scheduleEnd?: string | Date | null;
    allowRetakes?: boolean | null;
    score?: number | null;
}

/**
 * Single client-side owner of result visibility. Mirrors the server's
 * `isResultReleased` so the exams list and result page never disagree.
 */
export function isResultPending(input: ExamOutcomeInput, now: number = Date.now()): boolean {
    if (input.submitted === false) return false;
    if (input.isPending) return true;
    // Retakes always show results immediately.
    if ((input.attemptNo ?? 1) > 1) return false;
    if (input.feedbackMode !== 'AFTER_SUBMIT') return false;
    if (!input.scheduleEnd) return false;
    return new Date(input.scheduleEnd).getTime() > now;
}

export function canRetake(input: ExamOutcomeInput): boolean {
    return Boolean(input.allowRetakes) && input.submitted !== false;
}

export function isPracticeAttempt(input: ExamOutcomeInput): boolean {
    return Boolean(input.allowRetakes) && (input.attemptNo ?? 1) > 1;
}

export function isPassingScore(score: number): boolean {
    const tier = getTierLabel(score);
    return tier !== null && tier !== 'Needs Work';
}

export function getExamOutcome(input: ExamOutcomeInput, now: number = Date.now()) {
    return {
        attemptNo: input.attemptNo ?? 1,
        resultsPending: isResultPending(input, now),
        canRetake: canRetake(input),
        isPracticeAttempt: isPracticeAttempt(input),
        passed: isPassingScore(input.score ?? 0),
    };
}
