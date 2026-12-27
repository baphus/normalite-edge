import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
    closeExpiredExamsWhere,
    computeAttemptEndsAt,
    getExamAvailability,
} from '../services/examAvailability';

const now = new Date('2026-08-10T12:00:00.000Z');

describe('getExamAvailability', () => {
    it('allows an unscheduled live exam', () => {
        const a = getExamAvailability({ status: 'LIVE' }, now);
        assert.equal(a.isLive, true);
        assert.equal(a.notYetOpen, false);
        assert.equal(a.deadlinePassed, false);
        assert.equal(a.canStart, true);
        assert.equal(a.canSubmit, true);
        assert.equal(a.canSave, true);
        assert.equal(a.isAvailable, true);
    });

    it('blocks an exam that has not opened yet', () => {
        const a = getExamAvailability({ status: 'LIVE', scheduleStart: '2026-08-10T13:00:00Z' }, now);
        assert.equal(a.notYetOpen, true);
        assert.equal(a.canStart, false);
        assert.equal(a.isAvailable, false);
    });

    it('treats the exact deadline as passed', () => {
        const a = getExamAvailability({ status: 'LIVE', scheduleEnd: '2026-08-10T12:00:00Z' }, now);
        assert.equal(a.deadlinePassed, true);
        assert.equal(a.canStart, false);
        assert.equal(a.canSave, false);
        assert.equal(a.isAvailable, false);
        assert.equal(a.canStudentsSubmit, true);
    });

    it('closes a past-deadline exam unless retakes are allowed', () => {
        const exam = { status: 'LIVE', scheduleEnd: '2026-08-10T11:00:00Z', allowRetakes: false };
        const a = getExamAvailability(exam, now);
        assert.equal(a.deadlinePassed, true);
        assert.equal(a.canStart, false);
        assert.equal(a.canSubmit, false);
        assert.equal(a.canSave, false);
        assert.equal(a.canStudentsSubmit, false);
    });

    it('keeps a past-deadline retake exam startable until closed', () => {
        const exam = { status: 'LIVE', scheduleEnd: '2026-08-10T11:00:00Z', allowRetakes: true };
        const a = getExamAvailability(exam, now);
        assert.equal(a.canStart, true);
        assert.equal(a.canSubmit, true);
        assert.equal(a.canSave, true);
        assert.equal(a.isAvailable, false);
    });

    it('never makes non-live exams startable', () => {
        assert.equal(getExamAvailability({ status: 'CLOSED', allowRetakes: true }, now).canStart, false);
        assert.equal(getExamAvailability({ status: 'DRAFT' }, now).isLive, false);
    });
});

describe('computeAttemptEndsAt', () => {
    it('uses the time limit when there is no deadline', () => {
        const endsAt = computeAttemptEndsAt({ timeLimitMinutes: 30 }, now);
        assert.equal(endsAt.toISOString(), '2026-08-10T12:30:00.000Z');
    });

    it('caps a before-deadline attempt at the exam deadline', () => {
        const endsAt = computeAttemptEndsAt(
            { timeLimitMinutes: 90, scheduleEnd: '2026-08-10T12:30:00Z', allowRetakes: false },
            now,
        );
        assert.equal(endsAt.toISOString(), '2026-08-10T12:30:00.000Z');
    });

    it('ignores the past deadline for post-deadline retakes', () => {
        const endsAt = computeAttemptEndsAt(
            { timeLimitMinutes: 30, scheduleEnd: '2026-08-09T00:00:00Z', allowRetakes: true },
            now,
        );
        assert.equal(endsAt.toISOString(), '2026-08-10T12:30:00.000Z');
    });
});

describe('closeExpiredExamsWhere', () => {
    it('targets live non-retake exams past their deadline', () => {
        assert.deepEqual(closeExpiredExamsWhere(undefined, now), {
            status: 'LIVE',
            scheduleEnd: { lte: now },
            allowRetakes: false,
        });
    });

    it('narrows to one exam when an id is given', () => {
        assert.deepEqual(closeExpiredExamsWhere('exam-1', now), {
            id: 'exam-1',
            status: 'LIVE',
            scheduleEnd: { lte: now },
            allowRetakes: false,
        });
    });
});
