/**
 * Small in-process TTL cache with single-flight loading.
 *
 * One instance is enough at this scale: the API runs as a single process, so
 * reference data and auth lookups do not need Redis. Multi-instance deploys
 * would need a shared cache instead (entries expire on their own TTL).
 */
interface Entry<V> {
    value: V;
    expiresAt: number;
}

export class TtlCache<V> {
    private entries = new Map<string, Entry<V>>();
    private inflight = new Map<string, Promise<V>>();
    private readonly maxEntries: number;

    constructor(options: { maxEntries?: number } = {}) {
        this.maxEntries = options.maxEntries ?? 5000;
    }

    get(key: string): V | undefined {
        const entry = this.entries.get(key);
        if (!entry) return undefined;

        if (entry.expiresAt <= Date.now()) {
            this.entries.delete(key);
            return undefined;
        }

        return entry.value;
    }

    set(key: string, value: V, ttlMs: number): void {
        if (!this.entries.has(key) && this.entries.size >= this.maxEntries) {
            // Map preserves insertion order; the oldest key is the best
            // cheapest approximation of least-recently-used here.
            const oldest = this.entries.keys().next().value;
            if (oldest !== undefined) this.entries.delete(oldest);
        }
        this.entries.set(key, { value, expiresAt: Date.now() + ttlMs });
    }

    delete(key: string): void {
        this.entries.delete(key);
    }

    clear(): void {
        this.entries.clear();
    }

    /**
     * Return the cached value or load it once. Concurrent callers for the same
     * key share one load, so a cache miss under load hits the database once.
     */
    async getOrSet(key: string, ttlMs: number, load: () => Promise<V>): Promise<V> {
        const cached = this.get(key);
        if (cached !== undefined) return cached;

        const pending = this.inflight.get(key);
        if (pending) return pending;

        const request = load().then(
            (value) => {
                this.inflight.delete(key);
                this.set(key, value, ttlMs);
                return value;
            },
            (error) => {
                this.inflight.delete(key);
                throw error;
            },
        );

        this.inflight.set(key, request);
        return request;
    }
}
