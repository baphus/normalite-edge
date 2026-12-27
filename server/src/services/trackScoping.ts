import prisma from '../config/db';
import { buildTrackVisibilityFilter, isTrackVisible } from './revieweeVisibility';

const normalizeLabel = (label?: string | null) => (label || '').trim().toLowerCase();

export type TrackScope = {
    trackId: string | null;
    labels: string[];
    visibilityFilter: ReturnType<typeof buildTrackVisibilityFilter>;
    isVisible: (trackLinks: Array<{ trackId: string }>) => boolean;
    /** Legacy programTrack matching: blank means open to everyone. */
    matchesProgramTrack: (programTrack?: string | null) => boolean;
};

export function buildTrackScope(
    trackId: string | null | undefined,
    labels: Array<string | null | undefined> = [],
): TrackScope {
    const resolvedTrackId = trackId ?? null;
    const normalizedLabels = Array.from(new Set(labels.map(normalizeLabel).filter(Boolean)));

    return {
        trackId: resolvedTrackId,
        labels: normalizedLabels,
        visibilityFilter: buildTrackVisibilityFilter(resolvedTrackId),
        isVisible: (trackLinks) => isTrackVisible(trackLinks, resolvedTrackId),
        matchesProgramTrack: (programTrack) => {
            const required = normalizeLabel(programTrack);
            return !required || normalizedLabels.includes(required);
        },
    };
}

/** Resolve the reviewee's track once from the user row (never from token claims). */
export async function resolveUserTrackScope(userId: string): Promise<TrackScope> {
    const user = await prisma.user.findUnique({
        where: { id: userId },
        select: {
            trackId: true,
            track: { select: { name: true, code: true } },
        },
    });
    return buildTrackScope(user?.trackId, [user?.track?.name, user?.track?.code]);
}

/**
 * Audience clause matching users by track link id or legacy label (program
 * track, track name, track code). Returns null when no restriction applies.
 */
export function buildTrackAudienceClause(trackIds: Array<string | null | undefined>, labels: Array<string | null | undefined>) {
    const ids = Array.from(new Set(trackIds.filter((id): id is string => Boolean(id))));
    const normalizedLabels = Array.from(new Set(labels.map(normalizeLabel).filter(Boolean)));

    if (ids.length === 0 && normalizedLabels.length === 0) return null;

    const clauses: Array<Record<string, any>> = [];
    if (ids.length > 0) {
        clauses.push({ trackId: { in: ids } });
    }
    for (const label of normalizedLabels) {
        clauses.push({ programTrack: { equals: label, mode: 'insensitive' } });
        clauses.push({
            track: {
                OR: [
                    { name: { equals: label, mode: 'insensitive' } },
                    { code: { equals: label, mode: 'insensitive' } },
                ],
            },
        });
    }
    return { OR: clauses };
}
