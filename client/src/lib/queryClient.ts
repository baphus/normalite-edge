import { QueryClient } from '@tanstack/react-query';

/**
 * Shared client cache. Per-query staleTime overrides these defaults for
 * slower-moving data (e.g. categories) or live data.
 *
 * Exam attempts are never queried through React Query — they stay on the
 * network so a timed paper can never be served from a stale cache.
 */
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            staleTime: 30_000,
            gcTime: 5 * 60_000,
            refetchOnWindowFocus: false,
            refetchOnReconnect: true,
            retry: (failureCount, error) => {
                const status = (error as { response?: { status?: number } })?.response?.status;
                // 4xx responses are deterministic; retrying only adds load.
                if (typeof status === 'number' && status >= 400 && status < 500) return false;
                return failureCount < 1;
            },
        },
    },
});
