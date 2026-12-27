import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { buildTrackAudienceClause, buildTrackScope } from '../services/trackScoping';

const TRACK_ID = '11111111-1111-1111-1111-111111111111';

describe('buildTrackScope', () => {
    it('normalizes and dedupes track labels', () => {
        const scope = buildTrackScope(TRACK_ID, ['BSIT', ' bsit ', null, undefined]);
        assert.equal(scope.trackId, TRACK_ID);
        assert.deepEqual(scope.labels, ['bsit']);
    });

    it('matches program track labels case-insensitively and treats blank as open', () => {
        const scope = buildTrackScope(TRACK_ID, ['BSIT']);
        assert.equal(scope.matchesProgramTrack('bsit'), true);
        assert.equal(scope.matchesProgramTrack('BSN'), false);
        assert.equal(scope.matchesProgramTrack('  '), true);
        assert.equal(scope.matchesProgramTrack(null), true);
    });

    it('keeps a missing track narrowing visibility rather than widening it', () => {
        const scope = buildTrackScope(null, []);
        assert.equal(scope.isVisible([{ trackId: TRACK_ID }]), false);
        assert.equal(scope.isVisible([]), true);
    });
});

describe('buildTrackAudienceClause', () => {
    it('returns null when there is no restriction', () => {
        assert.equal(buildTrackAudienceClause([], []), null);
        assert.equal(buildTrackAudienceClause([null, undefined], ['', '  ']), null);
    });

    it('matches track ids and legacy labels', () => {
        const clause = buildTrackAudienceClause([TRACK_ID, TRACK_ID], ['BSIT', ' bsit ']);
        assert.deepEqual(clause, {
            OR: [
                { trackId: { in: [TRACK_ID] } },
                { programTrack: { equals: 'bsit', mode: 'insensitive' } },
                {
                    track: {
                        OR: [
                            { name: { equals: 'bsit', mode: 'insensitive' } },
                            { code: { equals: 'bsit', mode: 'insensitive' } },
                        ],
                    },
                },
            ],
        });
    });
});
