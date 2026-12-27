import api from '@/lib/axios';
import {
    cacheDeck as persistDeck,
    getCachedDeck,
    openOfflineDB,
    type DeckCache,
    type DeckProgress,
    type StoredQueuedProgress,
    type StudySessionMode,
} from '@/lib/offline-store';

/* ── Cached deck loading ─────────────────────────────────────────────────── */

export interface StudyDeckLike {
    id: string;
    title: string;
    description?: string | null;
    subject?: string | null;
    category?: string | null;
    visibility?: string | null;
    tracks?: DeckCache['tracks'];
    program_track?: string | null;
    creator?: DeckCache['creator'];
    createdAt?: string | null;
    questions: DeckCache['questions'];
}

export interface LoadedDeck<T extends StudyDeckLike> {
    deck: T | null;
    fromCache: boolean;
}

/**
 * Load a study deck from the network and cache it, or fall back to the
 * account's cached copy when offline / when the network fails offline.
 * Every deck surface (details and study session) goes through this.
 */
export async function loadStudyDeck<T extends StudyDeckLike = DeckCache>(
    deckId: string,
    userId?: string,
    isOffline: boolean = typeof navigator !== 'undefined' && !navigator.onLine,
): Promise<LoadedDeck<T>> {
    const readCached = async (): Promise<T | null> => {
        if (!userId) return null;
        try {
            const cached = await getCachedDeck(userId, deckId);
            return cached ? (cached as unknown as T) : null;
        } catch {
            return null;
        }
    };

    if (isOffline) {
        const cached = await readCached();
        if (cached) return { deck: cached, fromCache: true };
    }

    try {
        const response = await api.get(`/decks/${deckId}?questions=true`);
        const deck = (response.data?.data ?? null) as T | null;
        if (!deck) return { deck: null, fromCache: false };

        if (userId) {
            try {
                await persistDeck(userId, {
                    id: deck.id,
                    title: deck.title,
                    description: deck.description,
                    subject: deck.subject,
                    category: deck.category,
                    visibility: deck.visibility,
                    tracks: deck.tracks,
                    program_track: deck.program_track,
                    creator: deck.creator,
                    createdAt: deck.createdAt ?? undefined,
                    questions: deck.questions,
                    cachedAt: Date.now(),
                });
            } catch {
                // Caching is best-effort; the live response is already usable.
            }
        }
        return { deck, fromCache: false };
    } catch (error) {
        if (isOffline) {
            const cached = await readCached();
            if (cached) return { deck: cached, fromCache: true };
        }
        throw error;
    }
}

/* ── Study session mode ──────────────────────────────────────────────────── */

/** Map the route's `?mode=` value to the server's DeckSessionMode enum. */
export function toStudySessionMode(mode?: string | null): StudySessionMode {
    if (!mode || mode === 'study') return 'VIEW';
    const upper = mode.toUpperCase();
    if (upper === 'FLASHCARDS' || upper === 'FLASHCARD') return 'FLASHCARDS';
    if (upper === 'QUIZ') return 'QUIZ';
    return 'VIEW';
}

/* ── Offline progress queue & serialized flush ───────────────────────────── */

export type SyncStatus = 'pending' | 'syncing' | 'up-to-date';

let currentStatus: SyncStatus = 'up-to-date';
let activeUserId: string | null = null;
const statusListeners = new Set<(status: SyncStatus) => void>();
let queueChain: Promise<void> = Promise.resolve();

/** Told by AuthContext which account may flush; null once signed out. */
export function setActiveSyncUser(userId: string | null): void {
    activeUserId = userId;
}

function setStatus(next: SyncStatus) {
    if (currentStatus === next) return;
    currentStatus = next;
    statusListeners.forEach((listener) => listener(next));
}

export function getSyncStatus(): SyncStatus {
    return currentStatus;
}

export function subscribeToSyncStatus(listener: (status: SyncStatus) => void): () => void {
    statusListeners.add(listener);
    listener(currentStatus);
    return () => {
        statusListeners.delete(listener);
    };
}

function isOnline(): boolean {
    return typeof navigator !== 'undefined' && navigator.onLine;
}

export async function queueProgress(userId: string, progress: DeckProgress): Promise<void> {
    const record: StoredQueuedProgress = {
        ...progress,
        userId,
        queuedAt: Date.now(),
        queueKey: `${userId}:${progress.deckId}`,
    };
    const db = await openOfflineDB();
    try {
        await db.put('sync-queue', record);
    } finally {
        db.close();
    }
    setStatus('pending');
    if (isOnline() && userId === activeUserId) {
        void processQueue(userId);
    }
}

async function ensureSessionId(deckId: string, mode?: StudySessionMode): Promise<string> {
    const response = await api.post(`/decks/${deckId}/sessions/start`, {
        mode: mode ?? 'QUIZ',
    });
    const sessionId: string | undefined = response.data?.data?.id;
    if (!sessionId) {
        throw new Error(`Session start returned no session id for deck ${deckId}`);
    }
    return sessionId;
}

async function flushQueue(userId: string): Promise<void> {
    const db = await openOfflineDB();
    try {
        const pending = (await db.getAll('sync-queue')).filter((record) => record.userId === userId);
        if (pending.length === 0) {
            setStatus('up-to-date');
            return;
        }

        setStatus('syncing');
        for (const record of pending) {
            try {
                const sessionId = await ensureSessionId(record.deckId, record.mode);
                await api.patch(`/decks/sessions/${sessionId}/save`, {
                    currentIndex: record.cardsViewed,
                    totalItems: record.totalItems,
                });
                await db.delete('sync-queue', record.queueKey);
            } catch (error) {
                console.error('Offline progress sync failed for deck', record.deckId, error);
                break;
            }
        }

        const remaining = (await db.getAll('sync-queue')).filter((record) => record.userId === userId);
        setStatus(remaining.length === 0 ? 'up-to-date' : 'pending');
    } finally {
        db.close();
    }
}

/**
 * Push this account's pending records to the server, deleting each one as it
 * succeeds. Flushes are chained so overlapping triggers (online event, auth
 * change, manual sync, queueProgress) can never push the same record twice.
 */
export function processQueue(userId: string | null = activeUserId): Promise<void> {
    if (!userId) return Promise.resolve();
    const run = queueChain.catch(() => undefined).then(() => flushQueue(userId));
    queueChain = run;
    return run;
}

/** Manual flush for the Settings "Sync now" button. */
export async function manualSync(userId?: string): Promise<void> {
    await processQueue(userId ?? activeUserId);
}

// Flush automatically the moment connectivity comes back.
if (typeof window !== 'undefined') {
    window.addEventListener('online', () => {
        void processQueue();
    });
}
