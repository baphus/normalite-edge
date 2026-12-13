import api from '@/lib/axios';
import {
    openOfflineDB,
    type DeckProgress,
    type StoredQueuedProgress,
} from '@/lib/offline-store';

/**
 * Offline sync (ticket #58).
 *
 * A `deck-progress` record that cannot reach the server is parked in the
 * `sync-queue` store and flushed on the next `online` event (or via
 * `manualSync`, e.g. the Settings button). Progress is an upsert keyed on
 * `userId:deckId`, so a deck that keeps generating progress while offline never
 * accumulates stale entries — the latest record wins.
 *
 * Every record carries its owner. `processQueue` only pushes the signed-in
 * user's records, so one account's pending study progress can never be written
 * into the next account's session after a shared-browser sign-in.
 *
 * The flush rides the deck-session API, which is how the server persists deck
 * progress (`POST /decks/:id/sessions/start` resumes or creates an
 * IN_PROGRESS session, `PATCH /decks/sessions/:sessionId/save` writes the
 * progress). There is no per-deck `/progress` endpoint. A save that lands on
 * a finalized session is non-fatal: the next flush restarts the session and
 * retries, so the record is only dropped once the server has truly accepted
 * it.
 */

export type SyncStatus = 'pending' | 'syncing' | 'up-to-date';

let currentStatus: SyncStatus = 'up-to-date';
let activeUserId: string | null = null;
const statusListeners = new Set<(status: SyncStatus) => void>();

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

/**
 * Resolve a deck's session id via the start/resume route, which guarantees an
 * IN_PROGRESS session the save route will accept.
 */
async function ensureSessionId(deckId: string): Promise<string> {
    const response = await api.post(`/decks/${deckId}/sessions/start`, {
        mode: 'QUIZ',
    });
    const sessionId: string | undefined = response.data?.data?.id;
    if (!sessionId) {
        throw new Error(`Session start returned no session id for deck ${deckId}`);
    }
    return sessionId;
}

/**
 * Push this account's pending records to the server, deleting each one as it
 * succeeds. A failed push keeps its record queued and stops the loop so the
 * remaining records stay pending rather than being half-applied.
 */
export async function processQueue(userId: string | null = activeUserId): Promise<void> {
    if (!userId || currentStatus === 'syncing') return;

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
                const sessionId = await ensureSessionId(record.deckId);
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
