import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import api from '@/lib/axios';
import StreakCelebration from '@/components/StreakCelebration';
import {
    detectStreakMoment,
    getUserTimeZone,
    normalizeStreakData,
    type StreakData,
    type StreakHistoryDay,
    type StreakMoment,
    type StreakSnowDays,
    type StreakState,
} from '@/lib/streak';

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
    celebration: StreakMoment | null;
    state: StreakState;
    endedStreak: number | null;
    endedOn: string | null;
    snowDays: StreakSnowDays;
    history: StreakHistoryDay[];
    notificationsEnabled: boolean;
    hasPushSubscription: boolean;
    timezone: string | null;
    today: string;
    updateNotificationSettings: (enabled: boolean) => Promise<void>;
}

const StreakContext = createContext<StreakContextValue | null>(null);

// eslint-disable-next-line react-refresh/only-export-components
export function useStreakContext(): StreakContextValue {
    const ctx = useContext(StreakContext);
    if (!ctx) throw new Error('useStreakContext must be used within StreakProvider');
    return ctx;
}

/** Returns null outside a provider so shared pages can render without it (e.g. tests). */
// eslint-disable-next-line react-refresh/only-export-components
export function useStreakContextOptional(): StreakContextValue | null {
    return useContext(StreakContext);
}

export const StreakProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [data, setData] = useState<StreakData | null>(null);
    const [loading, setLoading] = useState(true);
    const [celebration, setCelebration] = useState<StreakMoment | null>(null);
    const prevDataRef = useRef<StreakData | null>(null);
    const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
    const mountedRef = useRef(true);

    const fetchStreakData = useCallback(async () => {
        const tz = new Date().getTimezoneOffset();
        const timezone = getUserTimeZone();
        try {
            const res = await api.get<{ data: Partial<StreakData> }>('/streak', {
                params: { tz, timezone },
            });
            if (!mountedRef.current) return;
            const normalized = normalizeStreakData(res.data?.data ?? {});
            const moment = detectStreakMoment(prevDataRef.current, normalized);
            if (moment) setCelebration(moment);
            prevDataRef.current = normalized;
            setData(normalized);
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
        setCelebration(null);
    }, []);

    const updateNotificationSettings = useCallback(async (enabled: boolean) => {
        const res = await api.patch<{ data?: { notificationsEnabled?: boolean } }>('/streak/settings', {
            notificationsEnabled: enabled,
        });
        const next = res.data?.data?.notificationsEnabled ?? enabled;
        if (prevDataRef.current) {
            prevDataRef.current = { ...prevDataRef.current, notificationsEnabled: next };
        }
        setData((prev) => (prev ? { ...prev, notificationsEnabled: next } : prev));
    }, []);

    const effective = data ?? normalizeStreakData({});

    return (
        <StreakContext.Provider
            value={{
                streakCount: effective.currentStreak,
                longestStreak: effective.longestStreak,
                activeDays: effective.activeDays,
                completedTotal: effective.completedTotal,
                loading,
                refetchStreak,
                showCelebration: celebration !== null,
                celebrationCount: celebration?.streak ?? 0,
                dismissCelebration,
                celebration,
                state: effective.state,
                endedStreak: effective.endedStreak,
                endedOn: effective.endedOn,
                snowDays: effective.snowDays,
                history: effective.history,
                notificationsEnabled: effective.notificationsEnabled,
                hasPushSubscription: effective.hasPushSubscription,
                timezone: effective.timezone,
                today: effective.today,
                updateNotificationSettings,
            }}
        >
            {children}
            <StreakCelebration moment={celebration} onDismiss={dismissCelebration} />
        </StreakContext.Provider>
    );
};
