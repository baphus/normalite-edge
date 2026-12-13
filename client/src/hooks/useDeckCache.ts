import { useCallback, useEffect, useRef, useState } from 'react';
import {
    cacheDeck as persistDeck,
    getCachedDeck,
    type DeckCache,
    type StoredDeck,
} from '@/lib/offline-store';

export interface UseDeckCacheResult {
    /** The most recent cached copy of this deck, if one exists. */
    cachedDeck: StoredDeck | null;
    /** Persist a freshly fetched deck and make it the current cached copy. */
    cacheDeck: (deck: DeckCache) => Promise<void>;
    /** Whether the browser currently reports being offline. */
    isOffline: boolean;
}

/**
 * Bridges a material page to the offline store (ticket #57).
 *
 * The hook owns nothing about *fetching* — the page does that. It exposes:
 * - `isOffline`, driven by `navigator.onLine` plus `online`/`offline` events;
 * - `cachedDeck`, loaded from the store whenever `deckId` changes;
 * - `cacheDeck(deck)`, which the page calls on a successful fetch so the next
 *   visit (or the next outage) can serve from the store.
 *
 * `userId` namespaces every read and write. Without it the hook neither reads
 * nor persists anything, so a page that renders before auth resolves cannot
 * touch another account's cached deck.
 */
export function useDeckCache(deckId?: string, userId?: string): UseDeckCacheResult {
    const [cachedDeck, setCachedDeck] = useState<StoredDeck | null>(null);
    const [isOffline, setIsOffline] = useState<boolean>(() =>
        typeof navigator !== 'undefined' ? !navigator.onLine : false,
    );

    // Keep the latest cachedDeck readable from stable callbacks without
    // forcing them into effect dependency arrays.
    const cachedDeckRef = useRef<StoredDeck | null>(null);
    useEffect(() => {
        cachedDeckRef.current = cachedDeck;
    }, [cachedDeck]);

    useEffect(() => {
        if (!deckId || !userId) return;
        let cancelled = false;
        getCachedDeck(userId, deckId)
            .then((deck) => {
                if (!cancelled) setCachedDeck(deck ?? null);
            })
            .catch(() => {
                if (!cancelled) setCachedDeck(null);
            });
        return () => {
            cancelled = true;
        };
    }, [deckId, userId]);

    useEffect(() => {
        const handleOnline = () => setIsOffline(false);
        const handleOffline = () => setIsOffline(true);
        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);
        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
        };
    }, []);

    const cacheDeck = useCallback(async (deck: DeckCache) => {
        if (!userId) return;
        await persistDeck(userId, deck);
        cachedDeckRef.current = { ...deck, cacheKey: `${userId}:${deck.id}` };
        setCachedDeck(cachedDeckRef.current);
    }, [userId]);

    return { cachedDeck, cacheDeck, isOffline };
}
