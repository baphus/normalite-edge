import { useCallback, useEffect, useRef, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import api from '@/lib/axios';
import type { ChoiceKey, DailyAnswerResult, DailyQuestion } from './types';

const DAILY_ANSWER_STORAGE_KEY = 'reviewee-dashboard-daily-answer';

interface DailyAnswerCache {
    date: string;
    userId: string;
    questionId: string;
    result: DailyAnswerResult;
}

export interface DailyQuestionState {
    question: DailyQuestion | null;
    loading: boolean;
    error: string;
    result: DailyAnswerResult | null;
    submitting: boolean;
    sheetOpen: boolean;
    setSheetOpen: (open: boolean) => void;
    answer: (choice: ChoiceKey) => Promise<void>;
    clearError: () => void;
}

/**
 * Single owner of the daily question's data flow: fetches today's question,
 * rehydrates an already-answered result from localStorage, and submits a
 * choice immediately. The dashboard calls this once so the plan hero and the
 * challenge card/sheet share one fetch and one answer state.
 */
export function useDailyQuestion(onAnswered?: () => void): DailyQuestionState {
    const { user } = useAuth();
    const userId = user?.id;
    const [today] = useState(() => new Date());
    const todayKey = today.toISOString().slice(0, 10);

    const [question, setQuestion] = useState<DailyQuestion | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [result, setResult] = useState<DailyAnswerResult | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [sheetOpen, setSheetOpen] = useState(false);

    // Ref closes the gap between two taps in the same tick, before the
    // `submitting` state update has re-rendered the options as disabled.
    const submittingRef = useRef(false);

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            try {
                setLoading(true);
                setError('');
                const response = await api.get('/dashboard/daily-question');
                if (cancelled) return;
                const dailyQuestion = (response.data?.data as DailyQuestion | null) ?? null;
                setQuestion(dailyQuestion);
                setResult(null);

                if (!dailyQuestion || !userId) return;

                const cached = localStorage.getItem(DAILY_ANSWER_STORAGE_KEY);
                if (!cached) return;

                try {
                    const parsed = JSON.parse(cached) as DailyAnswerCache;
                    const isMatch =
                        parsed?.date === todayKey &&
                        parsed?.userId === userId &&
                        parsed?.questionId === dailyQuestion.questionId &&
                        parsed?.result;

                    if (isMatch) setResult(parsed.result);
                } catch {
                    localStorage.removeItem(DAILY_ANSWER_STORAGE_KEY);
                }
            } catch {
                if (!cancelled) {
                    setQuestion(null);
                    setError('Failed to load the daily question. Please try again.');
                }
            } finally {
                if (!cancelled) setLoading(false);
            }
        };
        load();
        return () => {
            cancelled = true;
        };
    }, [todayKey, userId]);

    const answer = useCallback(
        async (selectedChoice: ChoiceKey) => {
            if (!question || result || submittingRef.current) return;
            submittingRef.current = true;
            setSubmitting(true);
            setError('');
            try {
                const response = await api.post(
                    '/dashboard/daily-question/answer',
                    { questionId: question.questionId, selectedChoice },
                    {
                        // tz: client's UTC offset in minutes (e.g. -480 for UTC+8). The server
                        // uses it to record the streak on the user's local calendar date.
                        params: { tz: new Date().getTimezoneOffset() },
                    },
                );
                const answerResult = (response.data?.data as DailyAnswerResult | null) ?? null;
                if (!answerResult) {
                    setError('Unable to submit your answer right now. Please try again.');
                    return;
                }
                setResult(answerResult);

                // Notify parent so streak data refetches (triggers celebration if streak gained)
                onAnswered?.();

                if (userId) {
                    const payload: DailyAnswerCache = {
                        date: todayKey,
                        userId,
                        questionId: question.questionId,
                        result: answerResult,
                    };
                    localStorage.setItem(DAILY_ANSWER_STORAGE_KEY, JSON.stringify(payload));
                }
            } catch {
                setError('Unable to submit your answer right now. Please try again.');
            } finally {
                submittingRef.current = false;
                setSubmitting(false);
            }
        },
        [onAnswered, question, result, todayKey, userId],
    );

    const clearError = useCallback(() => setError(''), []);

    return {
        question,
        loading,
        error,
        result,
        submitting,
        sheetOpen,
        setSheetOpen,
        answer,
        clearError,
    };
}
