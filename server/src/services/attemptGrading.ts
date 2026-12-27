export const VALID_ANSWER_CHOICES = new Set(['A', 'B', 'C', 'D']);

export type GradableQuestion = {
    id: string;
    orderNo?: number;
    questionText?: string;
    imageUrl?: string | null;
    choiceA?: string | null;
    choiceB?: string | null;
    choiceC?: string | null;
    choiceD?: string | null;
    correctChoice?: string | null;
    rationalization?: string | null;
    section?: { id?: string | null; title?: string | null } | null;
};

export type ExistingAnswer = {
    id?: string;
    questionId: string;
    selectedChoice?: string | null;
    isCorrect?: boolean | null;
    viewedAt?: Date | null;
    answeredAt?: Date | null;
    elapsedSeconds?: number | null;
};

export type AnswerMetaInput = {
    viewedAt?: string | null;
    answeredAt?: string | null;
    elapsedSeconds?: number | null;
};

export function normalizeChoice(raw: unknown): string {
    return String(raw ?? '').trim().toUpperCase();
}

export function isAnswerCorrect(selectedChoice: unknown, correctChoice: unknown): boolean {
    const selected = normalizeChoice(selectedChoice);
    return Boolean(selected) && selected === normalizeChoice(correctChoice);
}

export function computeRemainingSeconds(endsAt: Date, now: number = Date.now()): number {
    return Math.max(0, Math.floor((endsAt.getTime() - now) / 1000));
}

export function computeTimeSpentSeconds(startedAt: Date, endsAt: Date, now: number = Date.now()): number {
    const cappedNow = Math.min(now, endsAt.getTime());
    return Math.max(0, Math.round((cappedNow - startedAt.getTime()) / 1000));
}

export function clampCurrentQuestionIndex(currentQuestionIndex: unknown, questionCount: number): number | null {
    const numeric = Number(currentQuestionIndex);
    if (!Number.isFinite(numeric)) return null;
    if (questionCount <= 0) return 0;
    return Math.min(Math.max(0, Math.round(numeric)), Math.max(questionCount - 1, 0));
}

export function answersToMap(answers: Array<{ questionId: string; selectedChoice?: string | null }>): Record<string, string> {
    const map: Record<string, string> = {};
    for (const answer of answers) {
        if (answer.selectedChoice) {
            map[answer.questionId] = answer.selectedChoice;
        }
    }
    return map;
}

/** Stored answers are the base; incoming answers overwrite them. */
export function mergeAnswers(
    storedAnswers: Array<{ questionId: string; selectedChoice?: string | null }>,
    incomingAnswers: Record<string, string> = {},
): Record<string, string> {
    const merged = answersToMap(storedAnswers);
    for (const [questionId, selectedChoice] of Object.entries(incomingAnswers || {})) {
        merged[questionId] = normalizeChoice(selectedChoice);
    }
    return merged;
}

export function gradeAttempt(questions: GradableQuestion[], answersMap: Record<string, unknown>) {
    let correct = 0;
    let answered = 0;

    for (const question of questions) {
        const choice = answersMap[question.id];
        if (normalizeChoice(choice)) {
            answered += 1;
        }
        if (isAnswerCorrect(choice, question.correctChoice)) {
            correct += 1;
        }
    }

    const totalQuestions = questions.length;
    const incorrect = Math.max(answered - correct, 0);
    const skipped = Math.max(totalQuestions - answered, 0);
    const percentage = totalQuestions > 0
        ? Math.round((correct / totalQuestions) * 10000) / 100
        : 0;

    return { totalQuestions, correct, incorrect, skipped, answered, percentage };
}

/** Prisma update data for an attempt's final scored state. */
export function buildFinalizationData(params: {
    grading: ReturnType<typeof gradeAttempt>;
    startedAt: Date;
    endsAt: Date;
    submissionType: 'AUTO' | 'MANUAL';
    now?: Date;
    currentQuestionIndex?: number | null;
}) {
    const now = params.now ?? new Date();
    const nowMs = now.getTime();

    return {
        status: 'SUBMITTED' as const,
        submissionType: params.submissionType,
        submittedAt: now,
        lastSavedAt: now,
        lastActivityAt: now,
        score: params.grading.correct,
        percentage: params.grading.percentage,
        remainingSeconds: params.submissionType === 'AUTO'
            ? 0
            : computeRemainingSeconds(params.endsAt, nowMs),
        timeSpentSeconds: computeTimeSpentSeconds(params.startedAt, params.endsAt, nowMs),
        ...(params.currentQuestionIndex != null
            ? { currentQuestionIndex: params.currentQuestionIndex }
            : {}),
    };
}

function parseClientTimestamp(raw: unknown, startedAt: Date, nowMs: number): Date | null {
    if (typeof raw !== 'string' || !raw.trim()) return null;

    const parsed = new Date(raw);
    if (Number.isNaN(parsed.getTime())) return null;

    const startedAtMs = startedAt.getTime() - 5000;
    if (parsed.getTime() < startedAtMs || parsed.getTime() > nowMs + 5000) return null;
    return parsed;
}

function parseClientElapsedSeconds(raw: unknown): number | null {
    const numeric = Number(raw);
    if (!Number.isFinite(numeric)) return null;
    const rounded = Math.round(numeric);
    return rounded < 0 ? null : rounded;
}

function resolveViewedAt(existingAnswer: ExistingAnswer | undefined, clientViewedAt: Date | null) {
    if (existingAnswer?.viewedAt) return existingAnswer.viewedAt;
    return clientViewedAt;
}

function resolveAnsweredAt(
    existingAnswer: ExistingAnswer | undefined,
    normalizedChoice: string,
    clientAnsweredAt: Date | null,
    now: Date,
) {
    if (existingAnswer && normalizeChoice(existingAnswer.selectedChoice) === normalizedChoice && existingAnswer.answeredAt) {
        return existingAnswer.answeredAt;
    }
    return clientAnsweredAt || now;
}

function resolveElapsedSeconds(existingAnswer: ExistingAnswer | undefined, clientElapsedSeconds: number | null) {
    const currentElapsed = typeof existingAnswer?.elapsedSeconds === 'number'
        ? Math.max(0, Math.round(existingAnswer.elapsedSeconds))
        : null;

    if (typeof clientElapsedSeconds === 'number') {
        return currentElapsed !== null ? Math.max(currentElapsed, clientElapsedSeconds) : clientElapsedSeconds;
    }
    return currentElapsed;
}

/** Build the upsert payload for one answer, shared by submit and draft save. */
export function buildAnswerUpsert(params: {
    attemptId: string;
    question: GradableQuestion;
    selectedChoice: string;
    existingAnswer?: ExistingAnswer;
    meta?: AnswerMetaInput;
    startedAt: Date;
    now?: Date;
}) {
    const now = params.now ?? new Date();
    const nowMs = now.getTime();
    const normalizedChoice = normalizeChoice(params.selectedChoice);
    const isCorrect = isAnswerCorrect(normalizedChoice, params.question.correctChoice);
    const clientViewedAt = parseClientTimestamp(params.meta?.viewedAt, params.startedAt, nowMs);
    const clientAnsweredAt = parseClientTimestamp(params.meta?.answeredAt, params.startedAt, nowMs);
    const clientElapsedSeconds = parseClientElapsedSeconds(params.meta?.elapsedSeconds);
    const viewedAt = resolveViewedAt(params.existingAnswer, clientViewedAt);
    const answeredAt = resolveAnsweredAt(params.existingAnswer, normalizedChoice, clientAnsweredAt, now);
    const elapsedSeconds = resolveElapsedSeconds(params.existingAnswer, clientElapsedSeconds);

    const data = {
        selectedChoice: normalizedChoice,
        isCorrect,
        viewedAt,
        answeredAt,
        elapsedSeconds,
    };

    return {
        where: {
            attemptId_questionId: {
                attemptId: params.attemptId,
                questionId: params.question.id,
            },
        },
        update: data,
        create: {
            attemptId: params.attemptId,
            questionId: params.question.id,
            ...data,
        },
    };
}
