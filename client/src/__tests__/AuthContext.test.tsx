import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { AxiosError } from 'axios';
import { deleteDB } from 'idb';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { clearOfflineDataForUser, getCachedUserProfile } from '@/lib/offline-store';

const { apiMock, supabaseMock } = vi.hoisted(() => ({
    apiMock: {
        get: vi.fn(),
        post: vi.fn(),
        patch: vi.fn(),
    },
    supabaseMock: {
        auth: {
            getSession: vi.fn(),
            onAuthStateChange: vi.fn(),
            signOut: vi.fn(),
        },
    },
}));

vi.mock('@/lib/axios', () => ({ default: apiMock }));
vi.mock('@/lib/supabase', () => ({
    supabase: supabaseMock,
    OAUTH_REDIRECT_URL: 'http://localhost/auth/callback',
}));
vi.mock('@/lib/offline-sync', () => ({
    processQueue: vi.fn(),
    setActiveSyncUser: vi.fn(),
}));

const session = {
    access_token: 'token-a',
    user: { id: 'user-a' },
};

const profile = {
    id: 'user-a',
    email: 'a@cnu.edu.ph',
    firstName: 'A',
    lastName: 'User',
    role: 'REVIEWEE',
    status: 'ACTIVE',
    isOnboarded: true,
};

function Probe() {
    const { status, user, profileError } = useAuth();
    return (
        <div>
            {status}|{user?.role ?? 'none'}|{profileError ?? 'no-error'}
        </div>
    );
}

function renderAuth() {
    return render(
        <AuthProvider>
            <Probe />
        </AuthProvider>,
    );
}

beforeEach(async () => {
    await deleteDB('normalite-offline');
    apiMock.get.mockReset();
    apiMock.post.mockReset().mockResolvedValue({ data: { success: true } });
    supabaseMock.auth.getSession.mockReset().mockResolvedValue({ data: { session } });
    supabaseMock.auth.onAuthStateChange.mockReset().mockReturnValue({
        data: { subscription: { unsubscribe: vi.fn() } },
    });
    supabaseMock.auth.signOut.mockReset();
});

afterEach(async () => {
    cleanup();
    await clearOfflineDataForUser('user-a');
});

describe('AuthProvider offline profile fallback', () => {
    it('reuses the last server-verified profile when auth/me is unreachable', async () => {
        apiMock.get.mockResolvedValueOnce({
            data: { data: { profileComplete: true, user: profile } },
        });

        renderAuth();
        await waitFor(() => expect(screen.getByText('ready|REVIEWEE|no-error')).toBeInTheDocument());
        await waitFor(async () => {
            expect(await getCachedUserProfile('user-a')).toMatchObject({ role: 'REVIEWEE' });
        });
        cleanup();

        apiMock.get.mockRejectedValueOnce(new AxiosError('Network Error', 'ERR_NETWORK'));

        renderAuth();
        await waitFor(() => expect(screen.getByText('ready|REVIEWEE|no-error')).toBeInTheDocument());
    });

    it('does not fall back when no cached profile exists', async () => {
        apiMock.get.mockRejectedValueOnce(new AxiosError('Network Error', 'ERR_NETWORK'));

        renderAuth();
        await waitFor(() =>
            expect(
                screen.getByText(
                    'needsProfile|none|We could not reach the server to load your account. Please try again.',
                ),
            ).toBeInTheDocument(),
        );
    });

    it('re-verifies a cached profile when the browser comes back online', async () => {
        apiMock.get.mockResolvedValueOnce({
            data: { data: { profileComplete: true, user: profile } },
        });

        renderAuth();
        await waitFor(() => expect(screen.getByText('ready|REVIEWEE|no-error')).toBeInTheDocument());
        await waitFor(async () => {
            expect(await getCachedUserProfile('user-a')).toBeDefined();
        });
        cleanup();

        apiMock.get.mockRejectedValueOnce(new AxiosError('Network Error', 'ERR_NETWORK'));

        renderAuth();
        await waitFor(() => expect(screen.getByText('ready|REVIEWEE|no-error')).toBeInTheDocument());

        apiMock.get.mockResolvedValueOnce({
            data: { data: { profileComplete: true, user: { ...profile, role: 'REVIEWER' } } },
        });
        window.dispatchEvent(new Event('online'));

        await waitFor(() => expect(screen.getByText('ready|REVIEWER|no-error')).toBeInTheDocument());
    });

    it('does not fall back to the cached profile on an HTTP error response', async () => {
        apiMock.get.mockResolvedValueOnce({
            data: { data: { profileComplete: true, user: profile } },
        });

        renderAuth();
        await waitFor(() => expect(screen.getByText('ready|REVIEWEE|no-error')).toBeInTheDocument());
        await waitFor(async () => {
            expect(await getCachedUserProfile('user-a')).toBeDefined();
        });
        cleanup();

        apiMock.get.mockRejectedValueOnce(
            new AxiosError(
                'Forbidden',
                'ERR_BAD_REQUEST',
                undefined,
                undefined,
                { status: 403, data: { message: 'Profile setup required' } } as never,
            ),
        );

        renderAuth();
        await waitFor(() =>
            expect(screen.getByText('needsProfile|none|Profile setup required')).toBeInTheDocument(),
        );
    });
});
