import prisma from '../config/db';
import { ApiError } from './ApiError';

/** Split a single display name into the two columns the user table stores. */
export function splitName(name: string) {
    const parts = name.trim().split(/\s+/).filter(Boolean);
    const firstName = parts[0] || 'User';
    const lastName = parts.slice(1).join(' ') || 'Account';
    return { firstName, lastName };
}

/** Resolve a track by id, or by name/code when only a label is available. */
export async function resolveActiveTrack(input?: { track_id?: string; rawTrack?: string }) {
    if (!input?.track_id && !input?.rawTrack) {
        return undefined;
    }

    if (input?.track_id) {
        const track = await prisma.track.findFirst({
            where: { id: input.track_id, isActive: true },
            select: { id: true, name: true },
        });

        if (!track) {
            throw ApiError.badRequest('Selected program track is invalid or inactive');
        }

        return track;
    }

    const normalized = input?.rawTrack?.trim();
    if (!normalized) {
        return undefined;
    }

    const track = await prisma.track.findFirst({
        where: {
            isActive: true,
            OR: [
                { name: { equals: normalized, mode: 'insensitive' } },
                { code: { equals: normalized, mode: 'insensitive' } },
            ],
        },
        select: { id: true, name: true },
    });

    if (!track) {
        throw ApiError.badRequest('Selected program track is invalid or inactive');
    }

    return track;
}

export async function resolveActiveCampus(campusId?: string) {
    if (!campusId) {
        return undefined;
    }

    const campus = await prisma.campus.findFirst({
        where: { id: campusId, isActive: true },
        select: { id: true, name: true },
    });

    if (!campus) {
        throw ApiError.badRequest('Selected campus is invalid or inactive');
    }

    return campus;
}
