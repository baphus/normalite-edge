import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { startAttemptSchema } from '../validators/attempt.validator';
import { parseDate, parseExamId } from '../controllers/report.controller';
import { errorHandler } from '../middleware/errorHandler';
import { splitName } from '../utils/userProfile';
import { SessionService } from '../services/session.service';

/**
 * Input-boundary checks for the audit fixes: invalid UUIDs/dates must be
 * rejected as 400s before they reach Prisma, and constraint errors must not
 * surface as 500s. Pure/schema-only — no database needed.
 */

describe('startAttemptSchema', () => {
    it('accepts a valid UUID examId', () => {
        const result = startAttemptSchema.parse({ examId: '11111111-1111-4111-8111-111111111111' });
        assert.equal(result.examId, '11111111-1111-4111-8111-111111111111');
    });

    it('rejects a non-UUID examId', () => {
        assert.throws(() => startAttemptSchema.parse({ examId: 'exam-1' }));
        assert.throws(() => startAttemptSchema.parse({ examId: 'not-a-uuid' }));
    });
});

describe('report query validation', () => {
    it('accepts valid examId and date strings', () => {
        assert.equal(parseExamId('11111111-1111-4111-8111-111111111111'), '11111111-1111-4111-8111-111111111111');
        assert.equal(parseExamId(undefined), undefined);
        assert.equal(parseExamId(''), undefined);
        const parsed = parseDate('2026-01-15', 'startDate');
        assert.ok(parsed instanceof Date);
        assert.equal(parsed?.toISOString(), '2026-01-15T00:00:00.000Z');
    });

    it('rejects malformed examId with 400', () => {
        assert.throws(() => parseExamId('not-a-uuid'), (err: any) => err?.statusCode === 400);
    });

    it('rejects malformed dates with 400', () => {
        assert.throws(() => parseDate('not-a-date', 'startDate'), (err: any) => err?.statusCode === 400);
        assert.throws(() => parseDate(42, 'startDate'), (err: any) => err?.statusCode === 400);
    });
});

describe('errorHandler Prisma constraint mapping', () => {
    const makeRes = () => {
        const res: any = { statusCode: 0, body: null };
        res.status = (code: number) => { res.statusCode = code; return res; };
        res.json = (body: unknown) => { res.body = body; return res; };
        return res;
    };

    const makePrismaError = (code: string) => {
        class PrismaClientKnownRequestError extends Error {
            code: string;
            constructor() {
                super('prisma error');
                this.code = code;
            }
        }
        return new PrismaClientKnownRequestError();
    };

    it('maps P2003 to 400', () => {
        const res = makeRes();
        errorHandler(makePrismaError('P2003') as any, {} as any, res, (() => {}) as any);
        assert.equal(res.statusCode, 400);
    });

    it('maps P2023 to 400', () => {
        const res = makeRes();
        errorHandler(makePrismaError('P2023') as any, {} as any, res, (() => {}) as any);
        assert.equal(res.statusCode, 400);
    });

    it('maps connectivity errors to 503', () => {
        for (const code of ['P1001', 'P1017']) {
            const res = makeRes();
            errorHandler(makePrismaError(code) as any, {} as any, res, (() => {}) as any);
            assert.equal(res.statusCode, 503);
        }
    });
});

describe('splitName', () => {
    it('splits a full name and falls back when parts are missing', () => {
        assert.deepEqual(splitName('  Jane  Doe  '), { firstName: 'Jane', lastName: 'Doe' });
        assert.deepEqual(splitName('Jane Marie Doe'), { firstName: 'Jane', lastName: 'Marie Doe' });
        assert.deepEqual(splitName(''), { firstName: 'User', lastName: 'Account' });
    });
});

describe('SessionService UTC wall-clock helpers', () => {
    const service = new SessionService() as any;

    it('combines a UTC-midnight date with the chosen time in UTC', () => {
        const result = service.combineDateTime(new Date('2026-01-15T00:00:00.000Z'), '09:30');
        assert.equal(result.toISOString(), '2026-01-15T09:30:00.000Z');
    });

    it('formats stored times as UTC HH:mm', () => {
        assert.equal(service.toTimeString(new Date('2026-01-15T09:30:00.000Z')), '09:30');
    });
});
