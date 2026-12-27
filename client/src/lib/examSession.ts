import { normalizeQuestionPayload } from '@/lib/normalizeQuestion';

export interface Question {
    id: string;
    orderNo: number;
    text: string;
    imageUrl?: string | null;
    choices: string[];
    section: string;
}

export interface Exam {
    id: string;
    title: string;
    subject: string;
    timeLimit: number;
    totalItems: number;
    questions: Question[];
}

export interface AnswerMetaEntry {
    viewedAt?: string | null;
    answeredAt?: string | null;
    elapsedSeconds?: number | null;
    flagged?: boolean;
}

export type AnswerMetaMap = Record<string, AnswerMetaEntry>;

export interface AttemptStartResponse {
    id: string;
    status: 'IN_PROGRESS' | 'SUBMITTED';
    enforceExamSingleTab?: boolean;
    tabSwitchGraceSeconds?: number;
    startedAt?: string;
    endsAt?: string;
    remainingSeconds: number | null;
    currentQuestionIndex?: number;
    lastActivityAt?: string | null;
    lastSavedAt?: string | null;
    exam: Exam;
    answers: Record<string, string>;
    answerMeta?: AnswerMetaMap;
}

export interface ExamTakeResponse {
    id: string;
    title: string;
    subject: string;
    timeLimit: number;
    totalItems: number;
    feedbackMode?: 'IMMEDIATE' | 'AFTER_SUBMIT' | string;
    scheduleEnd?: string | null;
    questions: RawQuestionInput[];
}

export interface LocalDraft {
    attemptId: string;
    answers: Record<string, string>;
    flagged?: Record<string, boolean>;
    answerMeta?: AnswerMetaMap;
    questionElapsedMs?: Record<string, number>;
    currentIndex: number;
    timeLeft: number;
    updatedAt: number;
}

export interface RawQuestionInput {
    id?: string | number | null;
    orderNo?: number | string | null;
    orderIndex?: number | string | null;
    text?: string | null;
    questionText?: string | null;
    imageUrl?: string | null;
    choices?: unknown;
    choiceA?: unknown;
    choiceB?: unknown;
    choiceC?: unknown;
    choiceD?: unknown;
    section?: string | { title?: string | null } | null;
}

export interface HydratedExamSession {
    attemptId: string;
    exam: Exam;
    answers: Record<string, string>;
    answerMeta: AnswerMetaMap;
    flagged: Record<string, boolean>;
    questionElapsedMs: Record<string, number>;
    currentIndex: number;
    timeLeft: number;
    totalSeconds: number;
    endsAtMs: number;
    dirty: boolean;
}

export const CHOICE_LABELS = ['A', 'B', 'C', 'D'];

const TIMER_WARNING_THRESHOLDS = [
    { seconds: 300, message: '5 minutes remaining' },
    { seconds: 120, message: '2 minutes remaining' },
    { seconds: 30, message: '30 seconds remaining' },
] as const;

export const getTimeSpent = (durationMinutes: number, remaining: number): number => {
    const totalSeconds = Math.max(durationMinutes, 0) * 60;
    return Math.max(0, totalSeconds - Math.max(remaining, 0));
};

export function computeRemainingFromEndsAt(endsAtMs: number | null, now: number = Date.now()): number | null {
    if (!endsAtMs || !Number.isFinite(endsAtMs)) return null;
    return Math.max(0, Math.floor((endsAtMs - now) / 1000));
}

/** Returns the most urgent warning threshold crossed between two ticks. */
export function getTimerWarning(previous: number | null, next: number): string | null {
    if (previous === null || next >= previous) return null;
    const crossed = TIMER_WARNING_THRESHOLDS.filter(
        (threshold) => previous > threshold.seconds && next <= threshold.seconds,
    );
    return crossed[crossed.length - 1]?.message ?? null;
}

export function normalizeGraceSeconds(value: unknown): number {
    return Math.max(1, Math.min(30, Math.round(Number(value || 5))));
}

export function formatTabViolationTitle(deadlineMs: number, now: number, baseTitle: string): string {
    const remainingSeconds = Math.ceil(Math.max(0, deadlineMs - now) / 1000);
    return `Return in ${remainingSeconds}s | ${baseTitle}`;
}

export function normalizeExamQuestions(rawQuestions: RawQuestionInput[] = []): Question[] {
    const sorted = (rawQuestions || [])
        .map((rawQuestion, index) => normalizeQuestionPayload(rawQuestion, {
            id: `q-${index + 1}`,
            orderNo: index + 1,
        }))
        .map((question) => ({
            id: question.id,
            orderNo: question.orderNo,
            text: question.text,
            imageUrl: question.imageUrl,
            choices: question.choices,
            section: question.section || 'Main section',
        }))
        .filter((question) => question.text.trim().length > 0 && question.choices.length > 0)
        .sort((first, second) => first.orderNo - second.orderNo);
    return sorted.map((question, index) => ({
        ...question,
        orderNo: index + 1,
    }));
}

export function sanitizeAnswersMap(
    rawAnswers: Record<string, string> = {},
    questions: Question[] = [],
): Record<string, string> {
    const validQuestionIds = new Set((questions || []).map((question) => question.id));
    const safeAnswers: Record<string, string> = {};

    for (const [questionId, selectedChoiceRaw] of Object.entries(rawAnswers || {})) {
        const selectedChoice = String(selectedChoiceRaw || '').trim().toUpperCase();
        if (!validQuestionIds.has(questionId)) continue;
        if (!CHOICE_LABELS.includes(selectedChoice)) continue;
        safeAnswers[questionId] = selectedChoice;
    }

    return safeAnswers;
}

export function sanitizeAnswerMeta(
    rawMeta: AnswerMetaMap = {},
    elapsedMsByQuestionId: Record<string, number> = {},
    questions: Question[] = [],
    safeAnswers: Record<string, string> = {},
    flaggedMap: Record<string, boolean> = {},
): AnswerMetaMap {
    const validQuestionIds = new Set((questions || []).map((question) => question.id));
    const safeMeta: AnswerMetaMap = {};
    const trackedQuestionIds = new Set<string>([
        ...Object.keys(safeAnswers || {}),
        ...Object.keys(rawMeta || {}),
        ...Object.keys(flaggedMap || {}),
    ]);

    for (const questionId of trackedQuestionIds) {
        if (!validQuestionIds.has(questionId)) continue;

        const selectedChoice = safeAnswers?.[questionId];
        const isAnswered = CHOICE_LABELS.includes(String(selectedChoice || '').trim().toUpperCase());
        const isFlagged = Boolean(flaggedMap?.[questionId]);

        const value = rawMeta?.[questionId] || {};

        const viewedAtRaw = value?.viewedAt;
        const viewedAt = (() => {
            if (typeof viewedAtRaw !== 'string' || !viewedAtRaw.trim()) return null;
            const parsed = new Date(viewedAtRaw);
            if (Number.isNaN(parsed.getTime())) return null;
            return parsed.toISOString();
        })();

        const answeredAtRaw = value?.answeredAt;
        const answeredAt = (() => {
            if (typeof answeredAtRaw !== 'string' || !answeredAtRaw.trim()) return null;
            const parsed = new Date(answeredAtRaw);
            if (Number.isNaN(parsed.getTime())) return null;
            return parsed.toISOString();
        })();

        const elapsedFromMeta = Number(value?.elapsedSeconds);
        const elapsedFromMetaSafe = Number.isFinite(elapsedFromMeta) && elapsedFromMeta >= 0
            ? Math.round(elapsedFromMeta)
            : 0;

        const elapsedFromTracker = Math.max(0, Math.round(Number(elapsedMsByQuestionId?.[questionId] || 0) / 1000));
        const elapsedSeconds = Math.max(elapsedFromMetaSafe, elapsedFromTracker);

        if (!isAnswered && !viewedAt && elapsedSeconds <= 0 && !isFlagged) {
            continue;
        }

        safeMeta[questionId] = {
            viewedAt,
            answeredAt,
            elapsedSeconds,
            ...(isFlagged ? { flagged: true } : {}),
        };
    }

    return safeMeta;
}

export function sanitizeFlagged(
    rawFlagged: Record<string, unknown> = {},
    questions: Question[] = [],
): Record<string, boolean> {
    const validQuestionIds = new Set((questions || []).map((question) => question.id));
    const safeFlagged: Record<string, boolean> = {};

    for (const [questionId, value] of Object.entries(rawFlagged || {})) {
        if (!validQuestionIds.has(questionId)) continue;
        if (value === true) safeFlagged[questionId] = true;
    }

    return safeFlagged;
}

export function getResumeIndex(
    questions: Question[] = [],
    savedAnswers: Record<string, string> = {},
): number {
    if (!questions.length) return 0;

    const firstUnansweredIndex = questions.findIndex((question) => !savedAnswers[question.id]);
    if (firstUnansweredIndex >= 0) return firstUnansweredIndex;

    return Math.max(questions.length - 1, 0);
}

/** Merge an attempt start payload with its local draft (or server state alone). */
export function hydrateExamSession(
    payload: AttemptStartResponse,
    draft: LocalDraft | null = null,
    options: { fallbackQuestions?: RawQuestionInput[]; now?: number } = {},
): HydratedExamSession {
    const now = options.now ?? Date.now();
    let normalizedQuestions = normalizeExamQuestions(payload?.exam?.questions || []);

    if (normalizedQuestions.length === 0 && options.fallbackQuestions?.length) {
        normalizedQuestions = normalizeExamQuestions(options.fallbackQuestions);
    }

    const normalizedExam: Exam = {
        ...payload.exam,
        questions: normalizedQuestions,
    };

    const serverAnswers = sanitizeAnswersMap(payload.answers || {}, normalizedQuestions);
    const serverAnswerMeta = sanitizeAnswerMeta(payload.answerMeta || {}, {}, normalizedQuestions, serverAnswers);
    const parsedEndsAtMs = payload.endsAt ? new Date(payload.endsAt).getTime() : null;
    const validEndsAtMs = parsedEndsAtMs !== null && Number.isFinite(parsedEndsAtMs) ? parsedEndsAtMs : null;
    const computedFromEndsAt = computeRemainingFromEndsAt(validEndsAtMs, now);
    const serverTimeLeft = computedFromEndsAt ?? payload.remainingSeconds ?? normalizedExam.timeLimit * 60;
    const endsAtMs = validEndsAtMs ?? now + Math.max(0, serverTimeLeft) * 1000;
    const serverCurrentIndex = typeof payload.currentQuestionIndex === 'number'
        ? Math.min(Math.max(payload.currentQuestionIndex, 0), Math.max(normalizedQuestions.length - 1, 0))
        : null;

    const base = {
        attemptId: payload.id,
        exam: normalizedExam,
        endsAtMs,
        totalSeconds: Math.max(1, serverTimeLeft),
    };

    const sameAttemptDraft = Boolean(draft && draft.attemptId === payload.id);

    if (sameAttemptDraft && draft) {
        const safeDraftAnswers = sanitizeAnswersMap(draft.answers || {}, normalizedQuestions);
        const safeDraftMeta = sanitizeAnswerMeta(
            draft.answerMeta || {},
            draft.questionElapsedMs || {},
            normalizedQuestions,
            safeDraftAnswers,
        );
        const mergedAnswers = {
            ...serverAnswers,
            ...safeDraftAnswers,
        };
        const mergedAnswerMeta = sanitizeAnswerMeta(
            {
                ...serverAnswerMeta,
                ...safeDraftMeta,
            },
            draft.questionElapsedMs || {},
            normalizedQuestions,
            mergedAnswers,
        );
        const questionElapsedMs = Object.fromEntries(
            Object.entries(mergedAnswerMeta).map(([questionId, meta]) => [
                questionId,
                Math.max(0, Math.round(Number(meta?.elapsedSeconds || 0) * 1000)),
            ]),
        );
        const safeDraftFlagged = sanitizeFlagged(draft.flagged || {}, normalizedQuestions);
        const draftIndex = Math.min(
            Math.max(draft.currentIndex, 0),
            Math.max(normalizedQuestions.length - 1, 0),
        );
        const resumeFromAnswersIndex = getResumeIndex(normalizedQuestions, mergedAnswers);
        const baseIndex = serverCurrentIndex ?? resumeFromAnswersIndex;
        const safeIndex = Object.keys(safeDraftAnswers).length > 0
            ? Math.max(baseIndex, Math.max(draftIndex, resumeFromAnswersIndex))
            : baseIndex;
        const resolvedTimeLeft = Math.max(0, Math.min(serverTimeLeft, draft.timeLeft));

        return {
            ...base,
            answers: mergedAnswers,
            answerMeta: mergedAnswerMeta,
            flagged: safeDraftFlagged,
            questionElapsedMs,
            currentIndex: safeIndex,
            timeLeft: resolvedTimeLeft,
            dirty: Object.keys(safeDraftAnswers).length > 0 || draft.timeLeft !== serverTimeLeft,
        };
    }

    const questionElapsedMs = Object.fromEntries(
        Object.entries(serverAnswerMeta).map(([questionId, meta]) => [
            questionId,
            Math.max(0, Math.round(Number(meta?.elapsedSeconds || 0) * 1000)),
        ]),
    );

    return {
        ...base,
        answers: serverAnswers,
        answerMeta: serverAnswerMeta,
        flagged: {},
        questionElapsedMs,
        currentIndex: serverCurrentIndex ?? getResumeIndex(normalizedQuestions, serverAnswers),
        timeLeft: Math.max(0, serverTimeLeft),
        dirty: false,
    };
}
