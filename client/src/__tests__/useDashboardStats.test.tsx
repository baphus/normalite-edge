import type { ReactNode } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { deleteDB } from 'idb';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStats } from '@/hooks/useDashboardStats';
import { cacheDashboardStats, getCachedDashboardStats } from '@/lib/offline-store';

const { apiMock } = vi.hoisted(() => ({ apiMock: { get: vi.fn() } }));
vi.mock('@/lib/axios', () => ({ default: apiMock }));

function wrapper({ children }: { children: ReactNode }) {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(async () => {
    await deleteDB('normalite-offline');
    apiMock.get.mockReset();
});

describe('useDashboardStats', () => {
    it('shows IndexedDB stats immediately while the network request is still pending', async () => {
        await cacheDashboardStats('user-a', { totalUsers: 10 });
        apiMock.get.mockImplementation(() => new Promise(() => {}));

        const { result } = renderHook(() => useDashboardStats('user-a'), { wrapper });

        await waitFor(() => expect(result.current.stats).toEqual({ totalUsers: 10 }));
        expect(result.current.loading).toBe(false);
        expect(result.current.fromCache).toBe(true);
    });

    it('replaces cached stats with the fresh payload and writes it through', async () => {
        await cacheDashboardStats('user-a', { totalUsers: 10 });
        apiMock.get.mockResolvedValue({ data: { data: { totalUsers: 12 } } });

        const { result } = renderHook(() => useDashboardStats('user-a'), { wrapper });

        await waitFor(() => expect(result.current.stats).toEqual({ totalUsers: 12 }));
        expect(result.current.fromCache).toBe(false);
        expect(result.current.loading).toBe(false);
        await waitFor(async () => {
            expect((await getCachedDashboardStats('user-a'))?.stats).toEqual({ totalUsers: 12 });
        });
    });

    it('does not fetch or report loading without a user id', () => {
        const { result } = renderHook(() => useDashboardStats(undefined), { wrapper });

        expect(result.current.loading).toBe(false);
        expect(result.current.stats).toBeNull();
        expect(apiMock.get).not.toHaveBeenCalled();
    });
});
