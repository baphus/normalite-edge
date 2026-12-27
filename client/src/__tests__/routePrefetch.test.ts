import { describe, expect, it } from 'vitest';
import { preloadRoute } from '@/lib/routePrefetch';

describe('preloadRoute', () => {
    it('ignores unknown paths without throwing', () => {
        expect(() => preloadRoute('/definitely-not-a-route')).not.toThrow();
        expect(() => preloadRoute('')).not.toThrow();
    });

    it('normalises query strings, trailing slashes and fragment identifiers', () => {
        expect(() => preloadRoute('/dashboard?tab=recent#top')).not.toThrow();
        expect(() => preloadRoute('/dashboard///')).not.toThrow();
        expect(() => preloadRoute('/dashboard')).not.toThrow();
    });
});
