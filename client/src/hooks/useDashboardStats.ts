import { useEffect, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';
import {
    cacheDashboardStats,
    getCachedDashboardStats,
} from '@/lib/offline-store';

export interface UseDashboardStatsResult {
    /** The most recent stats available: cached copy, then the live payload. */
    stats: Record<string, unknown> | null;
    /**
     * True only while nothing is visible yet. Once a cached copy or a fresh
     * payload is rendered, loading stays false even if a background refresh
     * is still in flight.
     */
    loading: boolean;
    /** Whether the currently visible stats came from IndexedDB (true) or the network (false). */
    fromCache: boolean;
}

/**
 * Dashboard stats with a stale-while-revalidate cache (offline-first).
 *
 * React Query owns the in-session cache and background refresh; IndexedDB
 * supplies the last known copy on a cold load or when offline, and is written
 * through after each successful fetch. Everything is keyed per user id so one
 * account can never surface another's role-scoped numbers.
 */
export function useDashboardStats(userId?: string): UseDashboardStatsResult {
    const [cached, setCached] = useState<{ userId: string; stats: Record<string, unknown> } | null>(null);
    const [resolvedFor, setResolvedFor] = useState<string | null>(null);

    useEffect(() => {
        if (!userId) return;
        let cancelled = false;

        getCachedDashboardStats(userId)
            .then((entry) => {
                if (cancelled) return;
                setCached(entry ? { userId, stats: entry.stats } : null);
            })
            .catch(() => {
                if (!cancelled) setCached(null);
            })
            .finally(() => {
                if (!cancelled) setResolvedFor(userId);
            });

        return () => {
            cancelled = true;
        };
    }, [userId]);

    const query = useQuery({
        queryKey: ['dashboard-stats', userId],
        enabled: Boolean(userId),
        staleTime: 30_000,
        queryFn: async () => {
            const response = await api.get<{ data: Record<string, unknown> }>('/dashboard/stats');
            const fresh = response.data.data;
            void cacheDashboardStats(userId!, fresh).catch(() => {
                // Best-effort write; never break the dashboard on a full store.
            });
            return fresh;
        },
    });

    const cachedStats = cached && cached.userId === userId ? cached.stats : null;
    const cacheRead = resolvedFor === userId;
    const stats = query.data ?? cachedStats;
    const fromCache = query.data === undefined && cachedStats !== null;
    const loading = Boolean(userId) && stats === null && (!cacheRead || query.isPending);

    return { stats, loading, fromCache };
}
