import { describe, expect, it } from 'vitest';
import { queryClient } from '@/lib/queryClient';

const retry = queryClient.getDefaultOptions().queries?.retry as (
    failureCount: number,
    error: unknown
) => boolean;

describe('queryClient retry policy', () => {
    it('never retries client errors', () => {
        expect(retry(0, { response: { status: 400 } })).toBe(false);
        expect(retry(0, { response: { status: 403 } })).toBe(false);
        expect(retry(0, { response: { status: 404 } })).toBe(false);
        expect(retry(0, { response: { status: 429 } })).toBe(false);
    });

    it('retries server and network failures once', () => {
        expect(retry(0, { response: { status: 500 } })).toBe(true);
        expect(retry(1, { response: { status: 500 } })).toBe(false);
        expect(retry(0, new Error('Network Error'))).toBe(true);
        expect(retry(1, new Error('Network Error'))).toBe(false);
    });
});
