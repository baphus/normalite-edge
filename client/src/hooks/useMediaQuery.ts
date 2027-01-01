import { useCallback, useSyncExternalStore } from 'react';

/**
 * Returns true when `window.matchMedia` reports the query matches.
 * Falls back to `false` (mobile behaviour) when matchMedia is unavailable,
 * e.g. in jsdom.
 */
export function useMediaQuery(query: string): boolean {
    const subscribe = useCallback(
        (onStoreChange: () => void) => {
            if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
                return () => {};
            }
            const mediaQueryList = window.matchMedia(query);
            mediaQueryList.addEventListener('change', onStoreChange);
            return () => mediaQueryList.removeEventListener('change', onStoreChange);
        },
        [query],
    );

    const getSnapshot = useCallback(() => {
        if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
            return false;
        }
        return window.matchMedia(query).matches;
    }, [query]);

    return useSyncExternalStore(subscribe, getSnapshot, () => false);
}
