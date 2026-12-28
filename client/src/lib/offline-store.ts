import { openDB, type DBSchema, type IDBPDatabase } from 'idb';

/**
 * Offline study-material store (ticket #57).
 *
 * `normalite-offline` v4 owns six object stores:
 * - `decks`          — the last successful fetch of a study deck, questions included.
 * - `deck-progress`  — the local read-model of a reviewee's progress through a deck.
 * - `sync-queue`     — deck-progress records waiting to be pushed to the server
 *                      (owned by `offline-sync.ts`, created here so both modules
 *                      share one DB schema / upgrade callback).
 * - `dashboard-stats`— the last successful fetch of GET /dashboard/stats, keyed per
 *                      user, so a revisit can render instantly (stale-while-revalidate).
 * - `exam-snapshots` — read-only copies of already-submitted exam results,
 *                      submitted-attempt lists and review data for offline viewing.
 *                      Never written for an in-progress attempt.
 * - `profiles`       — the last server-verified profile per user, so a cold offline
 *                      load can resolve the session without GET /auth/me.
 *
 * Everything user-owned is namespaced by account id. A shared browser must never
 * serve one account's deck (answers and rationales included) to the next; v1
 * keyed by deck alone, so the upgrade drops those stores outright rather than
 * migrating records whose owner is unknowable.
 *
 * Exam content is NEVER written here. Exams carry time pressure and a live
 * attempt lifecycle; caching them offline would let a reviewee sit on a timed
 * paper indefinitely. Only decks (flashcards/quiz material) are cached.
 */

export interface DeckCacheQuestion {
    id: string;
    orderNo?: number;
    questionText: string;
    imageUrl?: string | null;
    choiceA?: string | null;
    choiceB?: string | null;
    choiceC?: string | null;
    choiceD?: string | null;
    correctChoice?: 'A' | 'B' | 'C' | 'D' | null;
    rationalization?: string | null;
}

export interface DeckCacheTrack {
    id?: string;
    name: string;
    code?: string | null;
}

export interface DeckCacheCreator {
    id?: string;
    firstName?: string;
    lastName?: string;
    name?: string;
}

export interface DeckCache {
    id: string;
    title: string;
    description?: string | null;
    subject?: string | null;
    category?: string | null;
    /** Server visibility string, kept for the status pill when serving offline. */
    visibility?: string | null;
    tracks?: DeckCacheTrack[];
    program_track?: string | null;
    creator?: DeckCacheCreator;
    createdAt?: string;
    questions: DeckCacheQuestion[];
    cachedAt: number;
}

export interface StoredDeck extends DeckCache {
    cacheKey: string;
}

export type StudySessionMode = 'VIEW' | 'FLASHCARDS' | 'QUIZ';

export interface DeckProgress {
    deckId: string;
    cardsViewed: number;
    completion: number;
    lastAccessed: number;
    /** Question count of the deck at sync time — required by the session-save payload. */
    totalItems?: number;
    /** Session mode from the route so a synced session resumes the right mode. */
    mode?: StudySessionMode;
}

export interface StoredDeckProgress extends DeckProgress {
    userId: string;
    progressKey: string;
}

export interface QueuedProgress extends DeckProgress {
    userId: string;
    queuedAt: number;
}

export interface StoredQueuedProgress extends QueuedProgress {
    queueKey: string;
}

/** Cached GET /dashboard/stats payload, keyed per user id. */
export interface DashboardStatsCache {
    userId: string;
    stats: Record<string, unknown>;
    cachedAt: number;
}

/** One read-only cached exam result artifact (attempts list, result or review). */
export interface ExamSnapshot {
    cacheKey: string;
    data: unknown;
    cachedAt: number;
}

/** Last server-verified profile for one account. */
export interface ProfileCache {
    userId: string;
    profile: Record<string, unknown>;
    cachedAt: number;
}

interface OfflineStoreSchema extends DBSchema {
    decks: { key: string; value: StoredDeck };
    'deck-progress': { key: string; value: StoredDeckProgress };
    'sync-queue': { key: string; value: StoredQueuedProgress };
    'dashboard-stats': { key: string; value: DashboardStatsCache };
    'exam-snapshots': { key: string; value: ExamSnapshot };
    profiles: { key: string; value: ProfileCache };
}

const DB_NAME = 'normalite-offline';
const DB_VERSION = 4;

const scopedKey = (userId: string, id: string) => `${userId}:${id}`;

export function openOfflineDB(): Promise<IDBPDatabase<OfflineStoreSchema>> {
    return openDB<OfflineStoreSchema>(DB_NAME, DB_VERSION, {
        upgrade(db, oldVersion) {
            // v1 records carry no owner. Recreate rather than guess.
            if (oldVersion > 0 && oldVersion < 2) {
                for (const name of ['decks', 'deck-progress', 'sync-queue', 'dashboard-stats'] as const) {
                    if (db.objectStoreNames.contains(name)) db.deleteObjectStore(name);
                }
            }

            if (!db.objectStoreNames.contains('decks')) {
                db.createObjectStore('decks', { keyPath: 'cacheKey' });
            }
            if (!db.objectStoreNames.contains('deck-progress')) {
                db.createObjectStore('deck-progress', { keyPath: 'progressKey' });
            }
            if (!db.objectStoreNames.contains('sync-queue')) {
                db.createObjectStore('sync-queue', { keyPath: 'queueKey' });
            }
            if (!db.objectStoreNames.contains('dashboard-stats')) {
                db.createObjectStore('dashboard-stats', { keyPath: 'userId' });
            }
            if (!db.objectStoreNames.contains('exam-snapshots')) {
                db.createObjectStore('exam-snapshots', { keyPath: 'cacheKey' });
            }
            if (!db.objectStoreNames.contains('profiles')) {
                db.createObjectStore('profiles', { keyPath: 'userId' });
            }
        },
    });
}

/** Open a connection, run one operation, and close it — no leaky handles. */
async function withDB<T>(fn: (db: IDBPDatabase<OfflineStoreSchema>) => Promise<T>): Promise<T> {
    const db = await openOfflineDB();
    try {
        return await fn(db);
    } finally {
        db.close();
    }
}

/* ── Deck cache ── */

export async function cacheDeck(userId: string, deck: DeckCache): Promise<void> {
    await withDB((db) => db.put('decks', { ...deck, cacheKey: scopedKey(userId, deck.id) }));
}

export async function getCachedDeck(userId: string, id: string): Promise<StoredDeck | undefined> {
    return withDB((db) => db.get('decks', scopedKey(userId, id)));
}

export async function deleteCachedDeck(userId: string, id: string): Promise<void> {
    await withDB((db) => db.delete('decks', scopedKey(userId, id)));
}

/** Every cached deck, optionally narrowed to one account. */
export async function getAllCachedDecks(userId?: string): Promise<StoredDeck[]> {
    const all = await withDB((db) => db.getAll('decks'));
    return userId ? all.filter((deck) => deck.cacheKey.startsWith(`${userId}:`)) : all;
}

/* ── Deck progress (local read model) ── */

export async function saveDeckProgress(userId: string, progress: DeckProgress): Promise<void> {
    await withDB((db) => db.put('deck-progress', {
        ...progress,
        userId,
        progressKey: scopedKey(userId, progress.deckId),
    }));
}

export async function getDeckProgress(userId: string, deckId: string): Promise<StoredDeckProgress | undefined> {
    return withDB((db) => db.get('deck-progress', scopedKey(userId, deckId)));
}

/* ── Dashboard stats cache ── */

/**
 * Persist the last successful fetch of GET /dashboard/stats, stamped with the
 * write time so a revisit can render it instantly (stale-while-revalidate).
 * Keyed per user so a role-scoped dashboard can never show another account's
 * cached numbers after a session switch.
 */
export async function cacheDashboardStats(
    userId: string,
    stats: Record<string, unknown>,
): Promise<void> {
    await withDB((db) =>
        db.put('dashboard-stats', { userId, stats, cachedAt: Date.now() }),
    );
}

/** The most recent cached dashboard stats for this user, if any. */
export async function getCachedDashboardStats(
    userId: string,
): Promise<DashboardStatsCache | undefined> {
    return withDB((db) => db.get('dashboard-stats', userId));
}

/* ── Finished exam result snapshots (read-only, offline) ── */

/** Cache one finished-exam artifact (e.g. `attempts:<examId>`, `result:<attemptId>`). */
export async function cacheExamSnapshot(userId: string, key: string, data: unknown): Promise<void> {
    await withDB((db) =>
        db.put('exam-snapshots', { cacheKey: scopedKey(userId, key), data, cachedAt: Date.now() }),
    );
}

/** Read a previously cached finished-exam artifact, if any. */
export async function getExamSnapshot<T>(userId: string, key: string): Promise<T | undefined> {
    const record = await withDB((db) => db.get('exam-snapshots', scopedKey(userId, key)));
    return record?.data as T | undefined;
}

/* ── Last known profile (offline cold start) ── */

export async function cacheUserProfile(userId: string, profile: Record<string, unknown>): Promise<void> {
    await withDB((db) =>
        db.put('profiles', { userId, profile, cachedAt: Date.now() }),
    );
}

export async function getCachedUserProfile(userId: string): Promise<Record<string, unknown> | undefined> {
    const record = await withDB((db) => db.get('profiles', userId));
    return record?.profile;
}

/**
 * Drop everything this account left on the device. Called on sign-out so a
 * shared browser cannot keep serving the previous user's material offline.
 */
export async function clearOfflineDataForUser(userId: string): Promise<void> {
    await withDB(async (db) => {
        const prefix = `${userId}:`;
        const range = IDBKeyRange.bound(prefix, `${prefix}\uffff`);
        await db.delete('decks', range);
        await db.delete('deck-progress', range);
        await db.delete('sync-queue', range);
        await db.delete('dashboard-stats', userId);
        await db.delete('exam-snapshots', range);
        await db.delete('profiles', userId);
    });
}
