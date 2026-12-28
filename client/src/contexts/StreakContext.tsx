import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '@/lib/axios';
import StreakCelebration from '@/components/StreakCelebration';

interface StreakData {
    currentStreak: number;
    longestStreak: number;
    activeDays: string[];
    /** Lifetime count of completed activity days ("Pulses"). */
    completedTotal?: number;
    lastActiveDate: string | null;
}

interface StreakContextValue {
    streakCount: number;
    longestStreak: number;
    activeDays: string[];
    completedTotal: number;
    loading: boolean;
    refetchStreak: () => Promise<void>;
    showCelebration: boolean;
    celebrationCount: number;
    dismissCelebration: () => void;
}

const StreakContext = createContext<StreakContextValue | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export function useStreakContext(): StreakContextValue {
    const ctx = useContext(StreakContext);
    if (!ctx) throw new Error('useStreakContext must be used within StreakProvider');
    return ctx;
}

export const StreakProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [data, setData] = useState<StreakData | null>(null);
    const [loading, setLoading] = useState(true);
    const [showCelebration, setShowCelebration] = useState(false);
    const [celebrationCount, setCelebrationCount] = useState(0);
    const prevStreakRef = useRef<number | null>(null);
    const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const mountedRef = useRef(true);

    const fetchStreakData = useCallback(async () => {
        const tz = new Date().getTimezoneOffset();
        try {
            const res = await api.get<{ data: StreakData }>('/streak', { params: { tz } });
            if (!mountedRef.current) return;
            const newData = res.data.data;
            const prev = prevStreakRef.current;

            // First load records the value quietly; only an increase celebrates.
            if (prev !== null && newData.currentStreak > prev) {
                setCelebrationCount(newData.currentStreak);
                setShowCelebration(true);
            }

            prevStreakRef.current = newData.currentStreak;
            setData(newData);
        } catch {
            // Silent fail -- streak is non-critical
        } finally {
            if (mountedRef.current) setLoading(false);
        }
    }, []);

    // Server streak recordings are fire-and-forget, so retry shortly after.
    const scheduleRetry = useCallback(() => {
        if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
        retryTimerRef.current = setTimeout(() => {
            void fetchStreakData();
        }, 2000);
    }, [fetchStreakData]);

    const refetchStreak = useCallback(async () => {
        await fetchStreakData();
        if (mountedRef.current) scheduleRetry();
    }, [fetchStreakData, scheduleRetry]);

    // Initial fetch + retry + visibility-based refetch.
    useEffect(() => {
        mountedRef.current = true;
        void Promise.resolve().then(() => fetchStreakData());
        scheduleRetry();

        const handleVisibilityChange = () => {
            if (document.visibilityState === 'visible') {
                void fetchStreakData();
            }
        };
        document.addEventListener('visibilitychange', handleVisibilityChange);

        return () => {
            mountedRef.current = false;
            if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
            document.removeEventListener('visibilitychange', handleVisibilityChange);
        };
    }, [fetchStreakData, scheduleRetry]);

    const dismissCelebration = useCallback(() => {
        setShowCelebration(false);
    }, []);

    return (
        <StreakContext.Provider
            value={{
                streakCount: data?.currentStreak ?? 0,
                longestStreak: data?.longestStreak ?? 0,
                activeDays: data?.activeDays ?? [],
                completedTotal: data?.completedTotal ?? 0,
                loading,
                refetchStreak,
                showCelebration,
                celebrationCount,
                dismissCelebration,
            }}
        >
            {children}
            <StreakCelebration
                trigger={showCelebration}
                streakCount={celebrationCount}
                onComplete={dismissCelebration}
            />
        </StreakContext.Provider>
    );
};
