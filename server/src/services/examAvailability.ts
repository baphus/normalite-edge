import prisma from '../config/db';

export type ExamScheduleLike = {
    status: string;
    scheduleStart?: Date | string | null;
    scheduleEnd?: Date | string | null;
    allowRetakes?: boolean | null;
};

const toMs = (value?: Date | string | null): number | null => {
    if (value === null || value === undefined) return null;
    return new Date(value).getTime();
};

/**
 * Single owner of exam deadline and retake availability rules. All entry
 * points ask this instead of comparing timestamps themselves.
 */
export function getExamAvailability(exam: ExamScheduleLike, now: Date = new Date()) {
    const nowMs = now.getTime();
    const startMs = toMs(exam.scheduleStart);
    const endMs = toMs(exam.scheduleEnd);
    const isLive = exam.status === 'LIVE';
    const notYetOpen = startMs !== null && startMs > nowMs;
    const deadlinePassed = endMs !== null && endMs <= nowMs;
    const allowRetakes = Boolean(exam.allowRetakes);

    return {
        isLive,
        notYetOpen,
        deadlinePassed,
        allowRetakes,
        canStart: isLive && !notYetOpen && (!deadlinePassed || allowRetakes),
        canSubmit: isLive && (!deadlinePassed || allowRetakes),
        canSave: isLive && (!deadlinePassed || allowRetakes),
        isAvailable: isLive && !notYetOpen && (endMs === null || endMs > nowMs),
        canStudentsSubmit: isLive && (endMs === null || endMs >= nowMs),
    };
}

/** End timestamp for a new attempt: time limit, capped by deadline unless this is a post-deadline retake. */
export function computeAttemptEndsAt(
    exam: { timeLimitMinutes: number; scheduleEnd?: Date | string | null; allowRetakes?: boolean | null },
    now: Date = new Date(),
): Date {
    const limitMs = now.getTime() + exam.timeLimitMinutes * 60 * 1000;
    const endMs = toMs(exam.scheduleEnd);
    const deadlinePassed = endMs !== null && endMs <= now.getTime();
    const capMs = exam.allowRetakes && deadlinePassed ? Number.POSITIVE_INFINITY : (endMs ?? Number.POSITIVE_INFINITY);
    return new Date(Math.min(limitMs, capMs));
}

export function closeExpiredExamsWhere(examId?: string, now: Date = new Date()) {
    return {
        ...(examId ? { id: examId } : {}),
        status: 'LIVE' as const,
        scheduleEnd: { lte: now },
        allowRetakes: false,
    };
}

/**
 * Close LIVE exams past their deadline. Retake-enabled exams stay LIVE so
 * reviewees can keep taking them for practice.
 */
export async function closeExpiredExams(options: { examId?: string; now?: Date } = {}) {
    const { examId, now = new Date() } = options;
    await prisma.exam.updateMany({
        where: closeExpiredExamsWhere(examId, now),
        data: { status: 'CLOSED' },
    });
}
