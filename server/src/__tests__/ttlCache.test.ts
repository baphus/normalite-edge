import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { TtlCache } from '../utils/ttlCache';

describe('TtlCache', () => {
    it('reuses a cached value until the TTL expires', async () => {
        const cache = new TtlCache<number>();
        let loads = 0;
        const load = async () => ++loads;

        assert.equal(await cache.getOrSet('k', 50, load), 1);
        assert.equal(await cache.getOrSet('k', 50, load), 1);

        await new Promise((resolve) => setTimeout(resolve, 70));
        assert.equal(await cache.getOrSet('k', 50, load), 2);
    });

    it('shares one load across concurrent misses for the same key', async () => {
        const cache = new TtlCache<number>();
        let loads = 0;
        let release!: (value: number) => void;
        const load = () => {
            loads += 1;
            return new Promise<number>((resolve) => {
                release = resolve;
            });
        };

        const calls = [cache.getOrSet('k', 1000, load), cache.getOrSet('k', 1000, load)];
        release(42);

        assert.deepEqual(await Promise.all(calls), [42, 42]);
        assert.equal(loads, 1);
    });

    it('reloads after the key is deleted (invalidation)', async () => {
        const cache = new TtlCache<string>();
        let loads = 0;
        const load = async () => `v${++loads}`;

        assert.equal(await cache.getOrSet('k', 1000, load), 'v1');
        cache.delete('k');
        assert.equal(await cache.getOrSet('k', 1000, load), 'v2');
    });

    it('does not cache a failed load', async () => {
        const cache = new TtlCache<string>();
        let attempts = 0;
        const load = async () => {
            attempts += 1;
            if (attempts === 1) throw new Error('boom');
            return 'ok';
        };

        await assert.rejects(cache.getOrSet('k', 1000, load), /boom/);
        assert.equal(await cache.getOrSet('k', 1000, load), 'ok');
    });

    it('evicts the oldest entry when maxEntries is reached', () => {
        const cache = new TtlCache<number>({ maxEntries: 2 });
        cache.set('a', 1, 1000);
        cache.set('b', 2, 1000);
        cache.set('c', 3, 1000);

        assert.equal(cache.get('a'), undefined);
        assert.equal(cache.get('b'), 2);
        assert.equal(cache.get('c'), 3);
    });
});
