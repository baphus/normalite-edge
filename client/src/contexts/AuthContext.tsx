import React, { createContext, useState, useEffect, useContext, useRef, useCallback } from 'react';
import { isAxiosError } from 'axios';
import type { Session } from '@supabase/supabase-js';
import api from '../lib/axios';
import { supabase, OAUTH_REDIRECT_URL } from '../lib/supabase';
import {
    cacheUserProfile,
    clearOfflineDataForUser,
    getCachedUserProfile,
} from '../lib/offline-store';
import { processQueue, setActiveSyncUser } from '../lib/offline-sync';
import { queryClient } from '../lib/queryClient';
import { formatUserDisplayName } from '../lib/formatUserDisplayName';

export interface User {
    id: string;
    email: string;
    name: string;
    firstName?: string;
    lastName?: string;
    middleInitial?: string;
    suffix?: string;
    role: 'ADMIN' | 'REVIEWER' | 'REVIEWEE';
    status: 'ACTIVE' | 'DISABLED';
    picture?: string;
    program?: string;
    program_track?: string;
    programTrack?: string;
    track_id?: string;
    campus?: string;
    campus_id?: string;
    major?: string;
    yearLevel?: string;
    section?: string;
    studentId?: string;
    contactNumber?: string;
    isOnboarded?: boolean;
    completedTours?: string[];
}

/**
 * `needsProfile` is the state that did not exist before Supabase: signed in
 * successfully, but with no application account yet. Every new user passes
 * through it on their first visit, so it has to be a first-class state rather
 * than an error.
 */
export type AuthStatus = 'loading' | 'signedOut' | 'needsProfile' | 'ready';

interface PendingRegistration {
    email: string;
    /** False when this identity may not create a profile at all. */
    eligible: boolean;
    /**
     * Why not: 'domain' for an address outside the institution's Workspace,
     * 'provider' for an institutional address that signed up with a password
     * instead of Google.
     */
    ineligibleReason: 'domain' | 'provider' | null;
    firstName: string | null;
    lastName: string | null;
    /**
     * The avatar to offer as the default on the profile form, so a Google user
     * sees the picture they already have instead of a blank placeholder.
     *
     * A provider-supplied avatar is allowlisted server-side before it gets
     * here. An invited user's already-stored picture is passed through as-is,
     * which for a row predating that validation may be any URL — the same
     * exposure as every other page that renders `user.picture`.
     */
    picture: string | null;
    /** Role assigned by the admin during invite. */
    role?: 'ADMIN' | 'REVIEWER' | 'REVIEWEE';
}

interface AuthContextType {
    user: User | null;
    status: AuthStatus;
    /** Retained so existing pages that read `loading` keep working. */
    loading: boolean;
    pending: PendingRegistration | null;
    /**
     * Set when GET /auth/me itself failed, as opposed to answering "no profile
     * yet". Both leave `user` and `pending` null, but only one of them is a
     * state the user can act on by filling in a form — so pages that ask for
     * profile details must be able to tell them apart.
     */
    profileError: string | null;
    signInWithGoogle: (redirectPath?: string) => Promise<void>;
    signInWithPassword: (email: string, password: string) => Promise<void>;
    refreshProfile: () => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const normalizeUser = (userData: User): User => ({
    ...userData,
    name: formatUserDisplayName(userData),
});

/** Remove this account's locally held exam drafts and started flags. */
const clearExamDrafts = (userId: string) => {
    const prefixes = [`exam-draft:${userId}:`, `exam-started:${userId}:`];
    try {
        for (let index = window.localStorage.length - 1; index >= 0; index--) {
            const key = window.localStorage.key(index);
            if (key && prefixes.some((prefix) => key.startsWith(prefix))) {
                window.localStorage.removeItem(key);
            }
        }
    } catch {
        // Storage disabled — there is nothing to clear.
    }
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [session, setSession] = useState<Session | null>(null);
    const [sessionResolved, setSessionResolved] = useState(false);
    const [user, setUser] = useState<User | null>(null);
    const [pending, setPending] = useState<PendingRegistration | null>(null);
    const [profileError, setProfileError] = useState<string | null>(null);
    const [profileResolved, setProfileResolved] = useState(false);
    const profileFromCacheRef = useRef(false);

    // Sign-ins are recorded once per session so a re-render or a token refresh
    // does not produce duplicate audit entries.
    const reportedSessionRef = useRef<string | null>(null);

    // Never let one account's cached API responses leak to the next account
    // that signs in on the same browser.
    const previousUserIdRef = useRef<string | null>(null);
    useEffect(() => {
        const previous = previousUserIdRef.current;
        const next = user?.id ?? null;
        if (previous && previous !== next) {
            queryClient.clear();
        }
        previousUserIdRef.current = next;
    }, [user?.id]);

    // The profile is keyed to the signed-in user id, not the session object:
    // Supabase hands out a fresh session on every token refresh, and reloading
    // the profile then would flash the app back to its loading state.
    const lastLoadedUserIdRef = useRef<string | null | undefined>(null);

    useEffect(() => {
        let active = true;

        supabase.auth.getSession().then(({ data }) => {
            if (!active) return;
            setSession(data.session);
            setSessionResolved(true);
        });

        // The callback is kept deliberately trivial: calling back into
        // supabase-js from inside it can deadlock. All the real work happens
        // in the effect below, keyed on the resulting session.
        const { data: subscription } = supabase.auth.onAuthStateChange((_event, nextSession) => {
            if (!active) return;
            setSession(nextSession);
            setSessionResolved(true);
        });

        return () => {
            active = false;
            subscription.subscription.unsubscribe();
        };
    }, []);

    const loadProfile = useCallback(async (currentSession: Session | null) => {
        if (!currentSession) {
            setUser(null);
            setPending(null);
            setProfileError(null);
            setProfileResolved(true);
            profileFromCacheRef.current = false;
            reportedSessionRef.current = null;
            return;
        }

        try {
            const response = await api.get('/auth/me');
            const state = response.data.data;
            setProfileError(null);
            profileFromCacheRef.current = false;

            if (state.profileComplete) {
                const normalizedUser = normalizeUser(state.user as User);
                setUser(normalizedUser);
                setPending(null);
                void cacheUserProfile(
                    currentSession.user.id,
                    normalizedUser as unknown as Record<string, unknown>,
                ).catch(() => undefined);

                // Authentication happens between the browser and Supabase, so
                // the API never sees it. Reporting it here is what keeps LOGIN
                // events in the application audit log.
                if (reportedSessionRef.current !== currentSession.access_token) {
                    reportedSessionRef.current = currentSession.access_token;
                    api.post('/auth/session-start').catch(() => undefined);
                }
            } else {
                setUser(null);
                setPending({
                    email: state.email,
                    eligible: Boolean(state.eligible),
                    ineligibleReason: state.ineligibleReason ?? null,
                    firstName: state.suggested?.firstName ?? null,
                    lastName: state.suggested?.lastName ?? null,
                    picture: state.suggested?.picture ?? null,
                    role: state.role ?? undefined,
                });
            }
        } catch (err) {
            // Offline cold start: reuse this account's last server-verified
            // profile so its cached read-only surfaces remain reachable.
            if (isAxiosError(err) && !err.response && currentSession.user?.id) {
                const cached = await getCachedUserProfile(currentSession.user.id).catch(() => undefined);
                if (cached) {
                    profileFromCacheRef.current = true;
                    setUser(normalizeUser(cached as unknown as User));
                    setPending(null);
                    setProfileError(null);
                    return;
                }
            }

            profileFromCacheRef.current = false;

            // A disabled account or an unreachable API. Treat as no profile
            // rather than crashing the tree; the guards send them onward.
            // `profileError` is what stops the destination page from mistaking
            // this for a brand-new user and asking them to fill in a form it
            // has no field list for.
            setUser(null);
            setPending(null);
            setProfileError(
                (isAxiosError<{ message?: string }>(err) && err.response?.data?.message) ||
                'We could not reach the server to load your account. Please try again.'
            );
        } finally {
            setProfileResolved(true);
        }
    }, []);

    useEffect(() => {
        if (!sessionResolved) return;
        if (lastLoadedUserIdRef.current === session?.user?.id) return;
        lastLoadedUserIdRef.current = session?.user?.id;
        void Promise.resolve().then(() => {
            setProfileResolved(false);
            void loadProfile(session);
        });
    }, [sessionResolved, session, loadProfile]);

    // A cached offline profile must be re-verified once the network returns;
    // otherwise a stale role or disabled account can last for the whole tab.
    useEffect(() => {
        if (!session) return;
        const handleOnline = () => {
            if (profileFromCacheRef.current) void loadProfile(session);
        };
        window.addEventListener('online', handleOnline);
        return () => window.removeEventListener('online', handleOnline);
    }, [session, loadProfile]);

    // Only the signed-in account may flush its offline queue. Kicking a flush
    // here also drains anything parked while the previous account was leaving.
    useEffect(() => {
        const userId = session?.user?.id ?? null;
        setActiveSyncUser(userId);
        if (userId) void processQueue(userId);
    }, [session?.user?.id]);

    const signInWithGoogle = useCallback(async (redirectPath?: string) => {
        const redirectTo = redirectPath
            ? `${OAUTH_REDIRECT_URL}?next=${encodeURIComponent(redirectPath)}`
            : OAUTH_REDIRECT_URL;

        const { error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo,
                // A hint for the account chooser only. The actual domain
                // restriction is enforced server-side at profile creation,
                // because this parameter can simply be omitted by anyone
                // crafting the authorization request themselves.
                queryParams: { hd: 'cnu.edu.ph', prompt: 'select_account' },
            },
        });

        if (error) throw new Error(error.message);
    }, []);

    const signInWithPassword = useCallback(async (email: string, password: string) => {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw new Error(error.message);
    }, []);

    const refreshProfile = useCallback(async () => {
        const { data } = await supabase.auth.getSession();
        await loadProfile(data.session);
    }, [loadProfile]);

    const userId = user?.id;
    const logout = useCallback(async () => {
        try {
            await api.post('/auth/logout');
        } catch {
            // Recording the sign-out is best-effort; never block it.
        } finally {
            // A shared browser must not keep this account's decks, progress or
            // exam drafts readable after the next person signs in.
            if (userId) {
                clearExamDrafts(userId);
                await clearOfflineDataForUser(userId).catch(() => undefined);
            }
            queryClient.clear();
            await supabase.auth.signOut();
            setUser(null);
            setPending(null);
            setProfileError(null);
            reportedSessionRef.current = null;
            window.location.href = '/login';
        }
    }, [userId]);

    const updateUser = useCallback((userData: User) => {
        const normalizedUser = normalizeUser(userData);
        setUser(normalizedUser);
        void cacheUserProfile(
            normalizedUser.id,
            normalizedUser as unknown as Record<string, unknown>,
        ).catch(() => undefined);
    }, []);

    const resolved = sessionResolved && profileResolved;
    const status: AuthStatus = !resolved
        ? 'loading'
        : user
            ? 'ready'
            : session
                ? 'needsProfile'
                : 'signedOut';

    return (
        <AuthContext.Provider
            value={{
                user,
                status,
                loading: status === 'loading',
                pending,
                profileError,
                signInWithGoogle,
                signInWithPassword,
                refreshProfile,
                logout,
                updateUser,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useOptionalUserId = (): string | undefined => useContext(AuthContext)?.user?.id;
