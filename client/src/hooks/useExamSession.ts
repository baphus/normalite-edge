import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { NavigateFunction } from 'react-router-dom';
import api from '@/lib/axios';
import { toast } from 'sonner';
import {
    CHOICE_LABELS,
    computeRemainingFromEndsAt,
    formatTabViolationTitle,
    getTimeSpent,
    getTimerWarning,
    hydrateExamSession,
    normalizeExamQuestions,
    normalizeGraceSeconds,
    sanitizeAnswerMeta,
    sanitizeAnswersMap,
    type AnswerMetaMap,
    type AttemptStartResponse,
    type Exam,
    type ExamTakeResponse,
    type LocalDraft,
    type Question,
    type RawQuestionInput,
} from '@/lib/examSession';
import { useExamKeyboardShortcuts } from '@/components/exam/ExamInstructions';
import type { QuestionStatus, SectionTab } from '@/components/exam/ExamLayout';
import type { SaveStatus } from '@/components/exam/TimerHeader';

interface SectionGroup {
    name: string;
    questionIndexes: number[];
    total: number;
    answered: number;
    firstIndex: number;
    lastIndex: number;
    isComplete: boolean;
}

interface ApiErrorLike {
    response?: {
        data?: {
            message?: string;
        };
    };
}

interface UseExamSessionParams {
    examId?: string;
    userId?: string;
    navigate: NavigateFunction;
    refetchStreak: () => Promise<void> | void;
}

const LIVE_MESSAGE_DURATION_MS = 3000;

export function useExamSession({
    examId,
    userId,
    navigate,
    refetchStreak,
}: UseExamSessionParams) {
    const [exam, setExam] = useState<Exam | null>(null);
    const [attemptId, setAttemptId] = useState<string | null>(null);
    const [currentIndex, setCurrentIndex] = useState(0);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [answerMeta, setAnswerMeta] = useState<AnswerMetaMap>({});
    const [flagged, setFlagged] = useState<Record<string, boolean>>({});
    const [timeLeft, setTimeLeft] = useState(0);
    const [totalSeconds, setTotalSeconds] = useState(1);
    const [timerWarning, setTimerWarning] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle');
    const [showConfirm, setShowConfirm] = useState(false);
    const [showReview, setShowReview] = useState(false);
    const [showLeaveConfirm, setShowLeaveConfirm] = useState(false);
    const [enforceExamSingleTab, setEnforceExamSingleTab] = useState(false);
    const [hasReviewedInstructions, setHasReviewedInstructions] = useState(false);
    const [preflightSingleTabEnabled, setPreflightSingleTabEnabled] = useState(false);
    const [tabSwitchGraceSeconds, setTabSwitchGraceSeconds] = useState(5);
    const [preflightTabSwitchGraceSeconds, setPreflightTabSwitchGraceSeconds] = useState(5);
    const [preflightLoading, setPreflightLoading] = useState(true);
    const [preflightExamInfo, setPreflightExamInfo] = useState<{
        title: string;
        subject: string;
        timeLimit: number;
        totalQuestions: number;
    } | null>(null);
    const [isOffline] = useState(() => typeof navigator !== 'undefined' && !navigator.onLine);

    const answersRef = useRef<Record<string, string>>({});
    const answerMetaRef = useRef<AnswerMetaMap>({});
    const flaggedRef = useRef<Record<string, boolean>>({});
    const questionElapsedMsRef = useRef<Record<string, number>>({});
    const activeQuestionIdRef = useRef<string | null>(null);
    const activeQuestionStartedAtRef = useRef<number | null>(null);
    const isDocumentVisibleRef = useRef(true);
    const tabViolationInFlightRef = useRef(false);
    const originalDocumentTitleRef = useRef('');
    const tabViolationDeadlineMsRef = useRef<number | null>(null);
    const tabViolationTitleIntervalRef = useRef<number | null>(null);
    const tabViolationTimeoutRef = useRef<number | null>(null);
    const tabViolationResetHandlerRef = useRef<() => void>(() => {});
    const timeLeftRef = useRef(0);
    const endsAtMsRef = useRef<number | null>(null);
    const previousRemainingRef = useRef<number | null>(null);
    const dirtyRef = useRef(false);
    const allowNavigationRef = useRef(false);
    const pendingNavigationPathRef = useRef<string | null>(null);
    const pendingNavigationTypeRef = useRef<'route' | 'history' | null>(null);
    const skipNextPopStateRef = useRef(false);
    const submitInFlightRef = useRef(false);
    const submittedThisSessionRef = useRef(false);
    const autoSubmitAttemptedRef = useRef(false);
    const liveMessageTimeoutRef = useRef<number | null>(null);

    // Namespaced by account: a shared browser must not surface the previous
    // user's selected answers or a stale attempt id.
    const draftKey = useMemo(
        () => (examId ? `exam-draft:${userId ?? 'anonymous'}:${examId}` : ''),
        [examId, userId],
    );
    const startedKey = useMemo(
        () => (examId ? `exam-started:${userId ?? 'anonymous'}:${examId}` : ''),
        [examId, userId],
    );
    const shouldWarnOnLeave = Boolean(
        hasReviewedInstructions &&
        attemptId &&
        exam &&
        !loading &&
        !isSubmitting &&
        timeLeft > 0,
    );

    const announceTimerWarning = useCallback((message: string) => {
        if (liveMessageTimeoutRef.current !== null) {
            window.clearTimeout(liveMessageTimeoutRef.current);
        }
        setTimerWarning(message);
        liveMessageTimeoutRef.current = window.setTimeout(() => {
            liveMessageTimeoutRef.current = null;
            setTimerWarning(null);
        }, LIVE_MESSAGE_DURATION_MS);
    }, []);

    useEffect(() => () => {
        if (liveMessageTimeoutRef.current !== null) {
            window.clearTimeout(liveMessageTimeoutRef.current);
            liveMessageTimeoutRef.current = null;
        }
    }, []);

    const applyRemaining = useCallback((next: number) => {
        const previous = previousRemainingRef.current;
        previousRemainingRef.current = next;
        timeLeftRef.current = next;
        setTimeLeft(next);

        const warning = getTimerWarning(previous, next);
        if (warning) announceTimerWarning(warning);
    }, [announceTimerWarning]);

    // Navigation guard: intercept in-app links and browser back while an exam is live.
    useEffect(() => {
        if (!shouldWarnOnLeave) return;

        const handleDocumentClick = (event: MouseEvent) => {
            if (allowNavigationRef.current) return;
            if (event.defaultPrevented) return;

            const target = event.target as HTMLElement | null;
            const anchor = target?.closest('a[href]') as HTMLAnchorElement | null;
            if (!anchor) return;
            if (anchor.target && anchor.target !== '_self') return;
            if (anchor.hasAttribute('download')) return;

            const href = anchor.getAttribute('href');
            if (!href || href.startsWith('#')) return;

            let destination: URL;
            try {
                destination = new URL(anchor.href, window.location.origin);
            } catch {
                return;
            }

            if (destination.origin !== window.location.origin) return;

            const nextPath = `${destination.pathname}${destination.search}${destination.hash}`;
            const currentPath = `${window.location.pathname}${window.location.search}${window.location.hash}`;
            if (nextPath === currentPath) return;

            event.preventDefault();
            event.stopPropagation();

            pendingNavigationPathRef.current = nextPath;
            pendingNavigationTypeRef.current = 'route';
            setShowLeaveConfirm(true);
        };

        document.addEventListener('click', handleDocumentClick, true);
        return () => {
            document.removeEventListener('click', handleDocumentClick, true);
        };
    }, [shouldWarnOnLeave]);

    useEffect(() => {
        if (!shouldWarnOnLeave) return;

        const handlePopState = () => {
            if (allowNavigationRef.current) return;
            if (skipNextPopStateRef.current) {
                skipNextPopStateRef.current = false;
                return;
            }

            pendingNavigationPathRef.current = null;
            pendingNavigationTypeRef.current = 'history';
            setShowLeaveConfirm(true);

            skipNextPopStateRef.current = true;
            window.history.go(1);
        };

        window.addEventListener('popstate', handlePopState);
        return () => {
            window.removeEventListener('popstate', handlePopState);
        };
    }, [shouldWarnOnLeave]);

    const flushActiveQuestionTime = useCallback(() => {
        if (!isDocumentVisibleRef.current) return;

        const activeQuestionId = activeQuestionIdRef.current;
        const activeQuestionStartedAt = activeQuestionStartedAtRef.current;
        if (!activeQuestionId || activeQuestionStartedAt === null) return;

        const now = Date.now();
        const deltaMs = Math.max(0, now - activeQuestionStartedAt);
        if (deltaMs > 0) {
            questionElapsedMsRef.current[activeQuestionId] = (questionElapsedMsRef.current[activeQuestionId] || 0) + deltaMs;

            // Persist elapsed timing changes for answered questions even if the choice did not change.
            if (answersRef.current[activeQuestionId]) {
                dirtyRef.current = true;
            }
        }

        activeQuestionStartedAtRef.current = now;
    }, []);

    const readDraft = useCallback((): LocalDraft | null => {
        if (!draftKey) return null;
        try {
            const raw = localStorage.getItem(draftKey);
            if (!raw) return null;

            const parsed = JSON.parse(raw) as LocalDraft;
            if (!parsed?.attemptId || typeof parsed.currentIndex !== 'number') return null;

            return parsed;
        } catch {
            return null;
        }
    }, [draftKey]);

    const writeDraft = useCallback((next: LocalDraft) => {
        if (!draftKey) return;
        try {
            localStorage.setItem(draftKey, JSON.stringify(next));
        } catch {
            // Storage full or blocked — the server still has the attempt.
        }
    }, [draftKey]);

    const clearDraft = useCallback(() => {
        if (!draftKey) return;
        try {
            localStorage.removeItem(draftKey);
        } catch {
            // Nothing to clean up if storage is unavailable.
        }
    }, [draftKey]);

    const markExamStarted = useCallback(() => {
        if (!startedKey) return;
        try {
            localStorage.setItem(startedKey, '1');
        } catch {
            // Preference is best-effort only.
        }
    }, [startedKey]);

    const clearExamStarted = useCallback(() => {
        if (!startedKey) return;
        try {
            localStorage.removeItem(startedKey);
        } catch {
            // Nothing to clean up if storage is unavailable.
        }
    }, [startedKey]);

    useEffect(() => {
        if (!startedKey) return;
        let hasStarted: boolean;
        try {
            hasStarted = localStorage.getItem(startedKey) === '1';
        } catch {
            hasStarted = false;
        }
        if (hasStarted) {
            void Promise.resolve().then(() => setHasReviewedInstructions(true));
        }
    }, [startedKey]);

    const clearTabViolationTimers = useCallback(() => {
        if (tabViolationTitleIntervalRef.current !== null) {
            window.clearInterval(tabViolationTitleIntervalRef.current);
            tabViolationTitleIntervalRef.current = null;
        }

        if (tabViolationTimeoutRef.current !== null) {
            window.clearTimeout(tabViolationTimeoutRef.current);
            tabViolationTimeoutRef.current = null;
        }
    }, []);

    const restoreDocumentTitle = useCallback(() => {
        const fallbackTitle = originalDocumentTitleRef.current || 'Normalite EDGE';
        document.title = fallbackTitle;
    }, []);

    const stopTabViolationCountdown = useCallback(() => {
        clearTabViolationTimers();
        tabViolationDeadlineMsRef.current = null;
        restoreDocumentTitle();
    }, [clearTabViolationTimers, restoreDocumentTitle]);

    const updateTabViolationTitle = useCallback(() => {
        const deadlineMs = tabViolationDeadlineMsRef.current;
        if (!deadlineMs) return;

        const baseTitle = originalDocumentTitleRef.current || 'Normalite EDGE';
        document.title = formatTabViolationTitle(deadlineMs, Date.now(), baseTitle);
    }, []);

    const startTabViolationCountdown = useCallback(() => {
        if (tabViolationInFlightRef.current) return;

        clearTabViolationTimers();

        const safeGraceSeconds = normalizeGraceSeconds(tabSwitchGraceSeconds);

        tabViolationDeadlineMsRef.current = Date.now() + safeGraceSeconds * 1000;
        updateTabViolationTitle();

        tabViolationTitleIntervalRef.current = window.setInterval(() => {
            updateTabViolationTitle();
        }, 250);

        tabViolationTimeoutRef.current = window.setTimeout(() => {
            if (document.visibilityState === 'hidden') {
                tabViolationResetHandlerRef.current();
            }
        }, safeGraceSeconds * 1000);
    }, [clearTabViolationTimers, tabSwitchGraceSeconds, updateTabViolationTitle]);

    useEffect(() => {
        if (!originalDocumentTitleRef.current) {
            originalDocumentTitleRef.current = document.title || 'Normalite EDGE';
        }

        return () => {
            stopTabViolationCountdown();
        };
    }, [stopTabViolationCountdown]);

    useEffect(() => {
        const loadPreflightSettings = async () => {
            if (isOffline) {
                setPreflightLoading(false);
                return;
            }
            setPreflightLoading(true);
            try {
                const [settingsResponse, examResponse] = await Promise.all([
                    api.get('/settings/system'),
                    examId ? api.get(`/exams/${examId}/take`) : Promise.resolve(null),
                ]);
                setPreflightSingleTabEnabled(Boolean(settingsResponse.data?.data?.enforceExamSingleTab));
                setPreflightTabSwitchGraceSeconds(normalizeGraceSeconds(settingsResponse.data?.data?.tabSwitchGraceSeconds));

                // Surface the exam title/subject for the preflight instructions
                // screen; the attempt itself is only created after the user
                // presses "Start Exam and Timer".
                const examPayload = examResponse?.data?.data as ExamTakeResponse | undefined;
                if (examPayload) {
                    setPreflightExamInfo({
                        title: examPayload.title || '',
                        subject: examPayload.subject || '',
                        timeLimit: Math.max(0, Number(examPayload.timeLimit) || 0),
                        totalQuestions: Array.isArray(examPayload.questions) ? examPayload.questions.length : 0,
                    });
                }
            } catch {
                setPreflightSingleTabEnabled(false);
                setPreflightTabSwitchGraceSeconds(5);
            } finally {
                setPreflightLoading(false);
            }
        };

        void loadPreflightSettings();
    }, [examId, isOffline]);

    const saveAttempt = useCallback(async (force = false) => {
        if (!attemptId || !exam || isSubmitting) return;

        flushActiveQuestionTime();
        if (!force && !dirtyRef.current) return;

        if (!navigator.onLine) {
            setSaveStatus('pending');
            return;
        }

        try {
            setSaveStatus('saving');
            const safeAnswers = sanitizeAnswersMap(answersRef.current, exam.questions || []);
            const response = await api.patch(`/attempts/${attemptId}/save`, {
                answers: safeAnswers,
                answerMeta: sanitizeAnswerMeta(answerMetaRef.current, questionElapsedMsRef.current, exam.questions || [], safeAnswers, flaggedRef.current),
                currentQuestionIndex: currentIndex,
                timeSpent: getTimeSpent(exam.timeLimit, timeLeftRef.current),
                remainingSeconds: Math.max(0, timeLeftRef.current),
            });

            const saved = response.data?.data as AttemptStartResponse | undefined;
            if (saved?.endsAt) {
                const parsedEndsAtMs = new Date(saved.endsAt).getTime();
                if (Number.isFinite(parsedEndsAtMs)) {
                    endsAtMsRef.current = parsedEndsAtMs;
                    const recomputedRemaining = computeRemainingFromEndsAt(parsedEndsAtMs);
                    if (typeof recomputedRemaining === 'number') {
                        timeLeftRef.current = recomputedRemaining;
                        setTimeLeft(recomputedRemaining);
                    }
                }
            }

            if (typeof saved?.currentQuestionIndex === 'number') {
                const boundedIndex = Math.min(
                    Math.max(0, saved.currentQuestionIndex),
                    Math.max((exam.questions || []).length - 1, 0),
                );
                setCurrentIndex(boundedIndex);
            }

            dirtyRef.current = false;
            setSaveStatus('saved');
        } catch {
            setSaveStatus('error');
        }
    }, [attemptId, currentIndex, exam, flushActiveQuestionTime, isSubmitting]);

    const handleTabViolationReset = useCallback(async () => {
        if (!attemptId || !exam || tabViolationInFlightRef.current) return;

        tabViolationInFlightRef.current = true;
        stopTabViolationCountdown();
        dirtyRef.current = false;
        clearDraft();
        setSaveStatus('idle');

        try {
            const response = await api.post(`/attempts/${attemptId}/tab-violation`);
            const payload = response.data.data as AttemptStartResponse;

            const safeAnswers = sanitizeAnswersMap(payload.answers || {}, exam.questions || []);
            const safeMeta = sanitizeAnswerMeta(payload.answerMeta || {}, {}, exam.questions || [], safeAnswers);

            questionElapsedMsRef.current = {};
            setAnswers(safeAnswers);
            answersRef.current = safeAnswers;
            setAnswerMeta(safeMeta);
            answerMetaRef.current = safeMeta;
            setFlagged({});
            flaggedRef.current = {};

            setCurrentIndex(0);

            const resetTimeLeft = Math.max(0, payload.remainingSeconds ?? exam.timeLimit * 60);
            previousRemainingRef.current = null;
            autoSubmitAttemptedRef.current = false;
            setTotalSeconds(Math.max(1, resetTimeLeft));
            timeLeftRef.current = resetTimeLeft;
            setTimeLeft(resetTimeLeft);

            // Keep the countdown tied to the server's new deadline.
            const parsedEndsAtMs = payload.endsAt ? new Date(payload.endsAt).getTime() : null;
            endsAtMsRef.current = parsedEndsAtMs !== null && Number.isFinite(parsedEndsAtMs)
                ? parsedEndsAtMs
                : Date.now() + resetTimeLeft * 1000;

            toast.error('Tab switch detected. Your attempt was reset and all answers were cleared.');
        } catch {
            toast.error('Tab switch detected, but reset failed. Return to Exams and retry.');
            allowNavigationRef.current = true;
            navigate('/exams');
        } finally {
            tabViolationInFlightRef.current = false;
        }
    }, [attemptId, clearDraft, exam, navigate, stopTabViolationCountdown]);

    useEffect(() => {
        tabViolationResetHandlerRef.current = () => {
            void handleTabViolationReset();
        };
    }, [handleTabViolationReset]);

    useEffect(() => {
        const fetchAttempt = async () => {
            if (!hasReviewedInstructions) {
                return;
            }

            if (isOffline) {
                setLoading(false);
                return;
            }

            if (!examId) {
                setError('Missing exam id.');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(null);
                const response = await api.post('/attempts', { examId });
                const payload = response.data.data as AttemptStartResponse;
                setEnforceExamSingleTab(Boolean(payload?.enforceExamSingleTab));
                setTabSwitchGraceSeconds(normalizeGraceSeconds(payload?.tabSwitchGraceSeconds || preflightTabSwitchGraceSeconds || 5));

                if (payload?.status === 'SUBMITTED') {
                    clearExamStarted();
                    allowNavigationRef.current = true;
                    navigate(`/exams/${examId}/result?attemptId=${payload.id}`, { replace: true, state: { justSubmitted: false } });
                    return;
                }

                let fallbackQuestions: RawQuestionInput[] | undefined;
                if (normalizeExamQuestions(payload?.exam?.questions || []).length === 0) {
                    const examTakeResponse = await api.get(`/exams/${examId}/take`);
                    const examTakePayload = examTakeResponse.data.data as ExamTakeResponse;
                    fallbackQuestions = examTakePayload.questions || [];
                }

                markExamStarted();

                const hydrated = hydrateExamSession(payload, readDraft(), {
                    fallbackQuestions,
                });

                endsAtMsRef.current = hydrated.endsAtMs;
                previousRemainingRef.current = null;
                autoSubmitAttemptedRef.current = false;
                questionElapsedMsRef.current = hydrated.questionElapsedMs;
                answersRef.current = hydrated.answers;
                answerMetaRef.current = hydrated.answerMeta;
                flaggedRef.current = hydrated.flagged;
                timeLeftRef.current = hydrated.timeLeft;
                dirtyRef.current = hydrated.dirty;

                setAttemptId(hydrated.attemptId);
                setExam(hydrated.exam);
                setAnswers(hydrated.answers);
                setAnswerMeta(hydrated.answerMeta);
                setFlagged(hydrated.flagged);
                setCurrentIndex(hydrated.currentIndex);
                setTimeLeft(hydrated.timeLeft);
                setTotalSeconds(hydrated.totalSeconds);
            } catch (requestError: unknown) {
                const apiError = requestError as ApiErrorLike;
                const message = apiError?.response?.data?.message || 'Unable to start or resume this exam right now.';
                setError(message);
            } finally {
                setLoading(false);
            }
        };

        fetchAttempt();
    }, [clearExamStarted, examId, hasReviewedInstructions, isOffline, markExamStarted, navigate, preflightTabSwitchGraceSeconds, readDraft]);

    useEffect(() => {
        answersRef.current = answers;
    }, [answers]);

    useEffect(() => {
        answerMetaRef.current = answerMeta;
    }, [answerMeta]);

    useEffect(() => {
        flaggedRef.current = flagged;
    }, [flagged]);

    useEffect(() => {
        timeLeftRef.current = timeLeft;
    }, [timeLeft]);

    useEffect(() => {
        if (!attemptId || !draftKey || !exam) return;

        flushActiveQuestionTime();

        writeDraft({
            attemptId,
            answers,
            flagged,
            answerMeta,
            questionElapsedMs: questionElapsedMsRef.current,
            currentIndex,
            timeLeft,
            updatedAt: Date.now(),
        });
    }, [attemptId, answerMeta, answers, currentIndex, draftKey, exam, flagged, flushActiveQuestionTime, timeLeft, writeDraft]);

    // One authoritative countdown drives both the page state and the timer header.
    useEffect(() => {
        if (!exam || loading || isSubmitting) return;

        const tick = () => {
            const derivedRemaining = computeRemainingFromEndsAt(endsAtMsRef.current);
            if (typeof derivedRemaining === 'number') {
                applyRemaining(derivedRemaining);
                return;
            }

            applyRemaining(Math.max(0, timeLeftRef.current - 1));
        };

        const timer = window.setInterval(tick, 1000);
        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                tick();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [applyRemaining, exam, loading, isSubmitting]);

    useEffect(() => {
        if (!attemptId || !exam || loading) return;

        const autosaveInterval = window.setInterval(() => {
            saveAttempt(false);
        }, 15000);

        return () => window.clearInterval(autosaveInterval);
    }, [attemptId, exam, loading, saveAttempt]);

    useEffect(() => {
        const handleOnline = () => {
            saveAttempt(true);
        };

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'hidden') {
                flushActiveQuestionTime();
                isDocumentVisibleRef.current = false;
                activeQuestionStartedAtRef.current = null;

                if (enforceExamSingleTab) {
                    startTabViolationCountdown();
                    return;
                }

                saveAttempt(true);
            } else {
                isDocumentVisibleRef.current = true;
                activeQuestionStartedAtRef.current = Date.now();

                const deadlineMs = tabViolationDeadlineMsRef.current;
                if (enforceExamSingleTab && deadlineMs) {
                    if (Date.now() >= deadlineMs) {
                        void handleTabViolationReset();
                        return;
                    }

                    stopTabViolationCountdown();
                }
            }
        };

        const handleBeforeUnload = (event: BeforeUnloadEvent) => {
            if (!attemptId || !exam) return;
            writeDraft({
                attemptId,
                answers: answersRef.current,
                flagged: flaggedRef.current,
                answerMeta: answerMetaRef.current,
                questionElapsedMs: questionElapsedMsRef.current,
                currentIndex,
                timeLeft: timeLeftRef.current,
                updatedAt: Date.now(),
            });

            if (!allowNavigationRef.current && shouldWarnOnLeave) {
                event.preventDefault();
                event.returnValue = '';
            }
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('beforeunload', handleBeforeUnload);
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('beforeunload', handleBeforeUnload);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [attemptId, currentIndex, enforceExamSingleTab, exam, flushActiveQuestionTime, handleTabViolationReset, saveAttempt, shouldWarnOnLeave, startTabViolationCountdown, stopTabViolationCountdown, writeDraft]);

    // Single submit transition: manual submit, review submit and expiry all come through here.
    const submit = useCallback(async (autoSubmitted = false) => {
        if (!attemptId || !exam || isSubmitting || submitInFlightRef.current) return;

        submitInFlightRef.current = true;
        flushActiveQuestionTime();

        if (!navigator.onLine && !autoSubmitted) {
            submitInFlightRef.current = false;
            toast.warning('You are offline. Reconnect first to submit. Your progress is saved locally.');
            setSaveStatus('pending');
            return;
        }

        try {
            setIsSubmitting(true);
            const safeAnswers = sanitizeAnswersMap(answersRef.current, exam.questions || []);

            await api.put(`/attempts/${attemptId}`, {
                answers: safeAnswers,
                answerMeta: sanitizeAnswerMeta(answerMetaRef.current, questionElapsedMsRef.current, exam.questions || [], safeAnswers, flaggedRef.current),
                currentQuestionIndex: currentIndex,
                timeSpent: getTimeSpent(exam.timeLimit, timeLeftRef.current),
                autoSubmitted,
                remainingSeconds: Math.max(0, timeLeftRef.current),
            }, {
                // tz: client's UTC offset in minutes (e.g. -480 for UTC+8). The
                // server uses it to record the streak on the user's local date.
                params: { tz: new Date().getTimezoneOffset() },
            });

            submittedThisSessionRef.current = true;
            clearDraft();
            clearExamStarted();
            allowNavigationRef.current = true;
            refetchStreak();
            navigate(`/exams/${exam.id}/result?attemptId=${attemptId}`, { state: { justSubmitted: submittedThisSessionRef.current } });
        } catch (submitError: unknown) {
            const apiError = submitError as ApiErrorLike;
            const message = apiError?.response?.data?.message || 'Failed to submit exam. Your progress remains saved.';
            toast.error(message);
            setSaveStatus('error');
        } finally {
            setIsSubmitting(false);
            submitInFlightRef.current = false;
        }
    }, [attemptId, clearDraft, clearExamStarted, currentIndex, exam, flushActiveQuestionTime, isSubmitting, navigate, refetchStreak]);

    useEffect(() => {
        if (!exam || loading || isSubmitting) return;
        if (timeLeft > 0) return;
        if (autoSubmitAttemptedRef.current) return;

        autoSubmitAttemptedRef.current = true;
        void submit(true);
    }, [exam, isSubmitting, loading, submit, timeLeft]);

    const sectionGroups = useMemo<SectionGroup[]>(() => {
        const buckets = new Map<string, SectionGroup>();
        const questions = exam?.questions || [];

        questions.forEach((question, index) => {
            const sectionName = question.section?.trim() || 'Main section';
            if (!buckets.has(sectionName)) {
                buckets.set(sectionName, {
                    name: sectionName,
                    questionIndexes: [],
                    total: 0,
                    answered: 0,
                    firstIndex: index,
                    lastIndex: index,
                    isComplete: false,
                });
            }

            const bucket = buckets.get(sectionName)!;
            bucket.questionIndexes.push(index);
            bucket.total += 1;
            bucket.lastIndex = index;
            if (answers[question.id]) {
                bucket.answered += 1;
            }
        });

        return Array.from(buckets.values()).map((bucket) => ({
            ...bucket,
            isComplete: bucket.total > 0 && bucket.answered === bucket.total,
        }));
    }, [answers, exam?.questions]);

    const currentSectionIndex = useMemo(() => {
        const index = sectionGroups.findIndex((section) => section.questionIndexes.includes(currentIndex));
        return index >= 0 ? index : 0;
    }, [currentIndex, sectionGroups]);

    const currentSection = sectionGroups[currentSectionIndex] || null;
    const currentSectionQuestionPosition = (currentSection?.questionIndexes || []).indexOf(currentIndex);

    const currentQuestionId = useMemo(() => {
        return exam?.questions?.[currentIndex]?.id || null;
    }, [exam?.questions, currentIndex]);

    useEffect(() => {
        if (!attemptId || !exam || loading || isSubmitting) return;

        dirtyRef.current = true;
        void Promise.resolve().then(() => {
            setSaveStatus((previous) => (previous === 'saving' ? previous : 'pending'));
        });
    }, [attemptId, currentIndex, exam, isSubmitting, loading]);

    useEffect(() => {
        if (!attemptId || !exam || loading || isSubmitting || !currentQuestionId) return;

        flushActiveQuestionTime();
        activeQuestionIdRef.current = currentQuestionId;

        void Promise.resolve().then(() => {
            setAnswerMeta((prev) => {
                if (prev[currentQuestionId]?.viewedAt) {
                    return prev;
                }

                return {
                    ...prev,
                    [currentQuestionId]: {
                        ...prev[currentQuestionId],
                        viewedAt: new Date().toISOString(),
                    },
                };
            });
        });

        if (isDocumentVisibleRef.current) {
            activeQuestionStartedAtRef.current = Date.now();
        }
    }, [attemptId, currentQuestionId, exam, flushActiveQuestionTime, isSubmitting, loading]);

    const questionIndexById = useMemo(() => {
        const map = new Map<string, number>();
        (exam?.questions || []).forEach((question, index) => map.set(question.id, index));
        return map;
    }, [exam?.questions]);

    const layoutSections = useMemo<SectionTab[]>(() => (
        sectionGroups.map((group) => ({ name: group.name, answered: group.answered, total: group.total }))
    ), [sectionGroups]);

    const layoutQuestions = useMemo<QuestionStatus[]>(() => {
        const questions = exam?.questions || [];
        return questions.map((question) => {
            let status: QuestionStatus['status'] = 'open';
            if (question.id === currentQuestionId) {
                status = 'current';
            } else if (flagged[question.id]) {
                status = 'flagged';
            } else if (answers[question.id]) {
                status = 'answered';
            }
            return {
                id: question.id,
                orderNo: question.orderNo,
                section: question.section?.trim() || 'Main section',
                status,
            };
        });
    }, [answers, currentQuestionId, exam?.questions, flagged]);

    const reviewQuestions = useMemo(() => {
        const questions = exam?.questions || [];
        return questions.map((question) => ({
            id: question.id,
            orderNo: question.orderNo,
            section: question.section?.trim() || 'Main section',
            isAnswered: Boolean(answers[question.id]),
            isFlagged: Boolean(flagged[question.id]),
        }));
    }, [answers, exam?.questions, flagged]);

    const skippedQuestions = useMemo(() => {
        const questions = exam?.questions || [];
        return questions
            .map((q, idx) => ({ q, idx }))
            .filter(({ q }) => !answers[q.id]);
    }, [answers, exam?.questions]);

    const allQuestionsAnswered = useMemo(() => {
        const questions = exam?.questions || [];
        return questions.length > 0 && questions.every((question) => Boolean(answers[question.id]));
    }, [answers, exam?.questions]);

    const answeredCount = useMemo(() => {
        const questions = exam?.questions || [];
        return questions.filter((question) => Boolean(answers[question.id])).length;
    }, [answers, exam?.questions]);

    const unansweredNumbers = useMemo(() => skippedQuestions.map(({ q }) => q.orderNo), [skippedQuestions]);

    const totalQuestionCount = exam?.questions?.length ?? 0;
    const isFirstQuestion = currentIndex <= 0;
    const isLastQuestion = totalQuestionCount > 0 && currentIndex >= totalQuestionCount - 1;

    const handleQuestionClick = useCallback((questionId: string) => {
        const index = questionIndexById.get(questionId);
        if (typeof index === 'number') setCurrentIndex(index);
    }, [questionIndexById]);

    const handleSectionChange = useCallback((sectionName: string) => {
        const section = sectionGroups.find((group) => group.name === sectionName);
        if (section) setCurrentIndex(section.firstIndex);
    }, [sectionGroups]);

    const handleStartExam = useCallback(() => {
        markExamStarted();
        setHasReviewedInstructions(true);
    }, [markExamStarted]);

    const handlePreviousQuestion = useCallback(() => {
        setCurrentIndex((previousIndex) => Math.max(0, previousIndex - 1));
    }, []);

    const handleSubmitClick = useCallback(() => {
        if (!exam || !attemptId) return;

        if (!allQuestionsAnswered) {
            const nextSkippedIndex = skippedQuestions[0]?.idx ?? currentIndex;
            setCurrentIndex(nextSkippedIndex);
            toast.warning('Answer all questions before submitting.');
            return;
        }

        setShowConfirm(true);
    }, [allQuestionsAnswered, attemptId, currentIndex, exam, skippedQuestions]);

    const handleNextQuestion = useCallback(() => {
        if (!exam) return;

        if (!isLastQuestion) {
            setCurrentIndex((previousIndex) => Math.min(exam.questions.length - 1, previousIndex + 1));
            return;
        }

        handleSubmitClick();
    }, [exam, handleSubmitClick, isLastQuestion]);

    const handleOptionSelect = useCallback((optionIndex: number) => {
        if (!exam || !attemptId || !currentQuestionId) return;

        const selectedChoice = CHOICE_LABELS[optionIndex] || 'A';
        const questionId = currentQuestionId;
        setAnswers((prev) => ({
            ...prev,
            [questionId]: selectedChoice,
        }));
        setAnswerMeta((prev) => {
            const previousChoice = answersRef.current[questionId];
            if (previousChoice === selectedChoice && prev[questionId]?.answeredAt) {
                return prev;
            }

            return {
                ...prev,
                [questionId]: {
                    viewedAt: prev[questionId]?.viewedAt || new Date().toISOString(),
                    answeredAt: new Date().toISOString(),
                },
            };
        });
        dirtyRef.current = true;
        setSaveStatus('pending');
    }, [attemptId, currentQuestionId, exam]);

    const handleToggleFlag = useCallback(() => {
        if (!exam || !attemptId || !currentQuestionId) return;

        const questionId = currentQuestionId;
        setFlagged((prev) => {
            const next = { ...prev };
            if (next[questionId]) {
                delete next[questionId];
            } else {
                next[questionId] = true;
            }
            return next;
        });
        dirtyRef.current = true;
        setSaveStatus('pending');
    }, [attemptId, currentQuestionId, exam]);

    const keyboardEnabled = Boolean(
        hasReviewedInstructions &&
        attemptId &&
        exam &&
        !loading &&
        !isSubmitting &&
        !showReview &&
        !showConfirm &&
        totalQuestionCount > 0,
    );

    useExamKeyboardShortcuts({
        onNext: handleNextQuestion,
        onPrevious: handlePreviousQuestion,
        onFlag: handleToggleFlag,
        onSelectChoice: handleOptionSelect,
    }, keyboardEnabled);

    const confirmSubmit = useCallback(() => {
        setShowConfirm(false);
        void submit(false);
    }, [submit]);

    const openReviewFromSubmit = useCallback(() => {
        setShowConfirm(false);
        setShowReview(true);
    }, []);

    const closeReview = useCallback(() => {
        setShowReview(false);
    }, []);

    const submitFromReview = useCallback(() => {
        setShowReview(false);
        void submit(false);
    }, [submit]);

    const reviewQuestionSelect = useCallback((questionId: string) => {
        setShowReview(false);
        handleQuestionClick(questionId);
    }, [handleQuestionClick]);

    const cancelLeave = useCallback(() => {
        pendingNavigationPathRef.current = null;
        pendingNavigationTypeRef.current = null;
        setShowLeaveConfirm(false);
    }, []);

    const confirmLeave = useCallback(() => {
        allowNavigationRef.current = true;
        setShowLeaveConfirm(false);
        const pendingPath = pendingNavigationPathRef.current;
        const pendingType = pendingNavigationTypeRef.current;
        pendingNavigationPathRef.current = null;
        pendingNavigationTypeRef.current = null;

        if (pendingType === 'history') {
            window.history.back();
        } else if (pendingPath) {
            navigate(pendingPath);
        }
    }, [navigate]);

    const handleLeaveDialogOpenChange = useCallback((open: boolean) => {
        if (!open) {
            pendingNavigationPathRef.current = null;
            pendingNavigationTypeRef.current = null;
        }
        setShowLeaveConfirm(open);
    }, []);

    const currentQuestion: Question = exam?.questions?.[currentIndex] || {
        id: '',
        orderNo: 0,
        text: '',
        choices: [],
        section: '',
    };
    const isFlagged = Boolean(flagged[currentQuestion.id]);
    const currentSectionName = currentSection?.name || currentQuestion.section?.trim() || 'Main section';
    const currentSectionAnsweredCount = currentSection?.answered || 0;
    const currentSectionTotal = currentSection?.total || 1;
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

    return {
        exam,
        attemptId,
        loading,
        error,
        isOffline,
        hasReviewedInstructions,
        preflightExamInfo,
        preflightSingleTabEnabled,
        preflightTabSwitchGraceSeconds,
        preflightLoading,
        isSubmitting,
        saveStatus,
        currentIndex,
        answers,
        timeLeft,
        totalSeconds,
        timerWarning,
        showConfirm,
        showReview,
        showLeaveConfirm,
        keyboardEnabled,
        isOnline,
        currentQuestion,
        currentQuestionId,
        isFlagged,
        currentSectionName,
        currentSectionQuestionPosition,
        currentSectionAnsweredCount,
        currentSectionTotal,
        layoutSections,
        layoutQuestions,
        reviewQuestions,
        answeredCount,
        unansweredNumbers,
        totalQuestionCount,
        isFirstQuestion,
        isLastQuestion,
        startExam: handleStartExam,
        selectQuestion: handleQuestionClick,
        selectSection: handleSectionChange,
        goToPreviousQuestion: handlePreviousQuestion,
        goToNextQuestion: handleNextQuestion,
        requestSubmit: handleSubmitClick,
        selectOption: handleOptionSelect,
        toggleFlag: handleToggleFlag,
        confirmSubmit,
        openReviewFromSubmit,
        closeReview,
        submitFromReview,
        reviewQuestionSelect,
        cancelLeave,
        confirmLeave,
        handleLeaveDialogOpenChange,
    };
}
