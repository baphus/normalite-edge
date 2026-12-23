import prisma from '../config/db';
import { buildTrackVisibilityFilter } from './revieweeVisibility';

export interface CalendarEvent {
    id: string;
    type: 'exam_start' | 'exam_deadline' | 'conference';
    title: string;
    date: string; // ISO date string YYYY-MM-DD
    time?: string; // HH:mm
    color: string;
    meta?: Record<string, unknown>;
}

export class CalendarService {
    /**
     * Get all calendar events for a given month.
     * @param year - Full year (e.g. 2026)
     * @param month - 1-indexed month (1 = January)
     * @param userId - Current user's ID
     * @param role - Current user's role
     */
    async getEvents(
        year: number,
        month: number,
        userId: string,
        role: 'ADMIN' | 'REVIEWER' | 'REVIEWEE'
    ): Promise<CalendarEvent[]> {
        const start = new Date(Date.UTC(year, month - 1, 1, 0, 0, 0));
        const end = new Date(Date.UTC(year, month, 0, 23, 59, 59, 999));

        const events: CalendarEvent[] = [];

        const reviewee = role === 'REVIEWEE'
            ? await prisma.user.findUnique({
                where: { id: userId },
                select: {
                    trackId: true,
                    track: { select: { name: true, code: true } },
                },
            })
            : null;

        // ── Exams (scheduleStart / scheduleEnd) ──────────────────────
        const examWhere: Record<string, unknown> = {
            AND: [
                {
                    OR: [
                        { scheduleStart: { gte: start, lte: end } },
                        { scheduleEnd: { gte: start, lte: end } },
                    ],
                },
            ],
        };

        if (role === 'REVIEWEE') {
            examWhere['status'] = 'LIVE';
            (examWhere.AND as unknown[]).push(buildTrackVisibilityFilter(reviewee?.trackId));
        }

        const exams = await prisma.exam.findMany({
            where: examWhere,
            select: {
                id: true,
                title: true,
                subject: true,
                scheduleStart: true,
                scheduleEnd: true,
                status: true,
                programTrack: true,
            },
        });

        for (const exam of exams) {
            if (exam.scheduleStart) {
                const d = new Date(exam.scheduleStart);
                if (d >= start && d <= end) {
                    events.push({
                        id: `exam-start-${exam.id}`,
                        type: 'exam_start',
                        title: `${exam.title} – Opens`,
                        date: toDateString(exam.scheduleStart),
                        time: toTimeString(exam.scheduleStart),
                        color: 'blue',
                        meta: { examId: exam.id, status: exam.status, subject: exam.subject },
                    });
                }
            }
            if (exam.scheduleEnd) {
                const d = new Date(exam.scheduleEnd);
                if (d >= start && d <= end) {
                    events.push({
                        id: `exam-end-${exam.id}`,
                        type: 'exam_deadline',
                        title: `${exam.title} – Closes`,
                        date: toDateString(exam.scheduleEnd),
                        time: toTimeString(exam.scheduleEnd),
                        color: 'red',
                        meta: { examId: exam.id, status: exam.status, subject: exam.subject },
                    });
                }
            }
        }

        // ── Conferences ──────────────────────────────────────────────
        const conferences = await prisma.conference.findMany({
            where: {
                startAt: { gte: start, lte: end },
            },
            select: {
                id: true,
                title: true,
                description: true,
                startAt: true,
                endAt: true,
                meetingLink: true,
                recordingLink: true,
                programTrack: true,
                hostId: true,
            },
        });

        const hostIds = Array.from(new Set(conferences.map(c => c.hostId).filter(Boolean)));
        const hosts = hostIds.length > 0
            ? await prisma.user.findMany({
                where: { id: { in: hostIds } },
                select: { id: true, firstName: true, lastName: true },
            })
            : [];
        const hostById = new Map(hosts.map(h => [h.id, h]));

        const trackLabels = [reviewee?.track?.name, reviewee?.track?.code]
            .filter(Boolean)
            .map((label) => String(label).trim().toLowerCase());

        for (const conf of conferences) {
            if (role === 'REVIEWEE') {
                const requiredTrack = conf.programTrack?.trim();
                if (requiredTrack && !trackLabels.includes(requiredTrack.toLowerCase())) {
                    continue;
                }
            }

            const host = hostById.get(conf.hostId);
            const hostName = host
                ? [host.firstName, host.lastName].filter(Boolean).join(' ').trim()
                : 'Unknown host';

            events.push({
                id: `conf-${conf.id}`,
                type: 'conference',
                title: conf.title,
                date: toDateString(conf.startAt),
                time: toTimeString(conf.startAt),
                color: 'violet',
                meta: {
                    conferenceId: conf.id,
                    description: conf.description,
                    meetingLink: conf.meetingLink,
                    recordingLink: conf.recordingLink,
                    programTrack: conf.programTrack,
                    endAt: conf.endAt ? conf.endAt.toISOString() : null,
                    host: hostName,
                },
            });
        }

        return events.sort((a, b) => {
            const cmp = a.date.localeCompare(b.date);
            if (cmp !== 0) return cmp;
            return (a.time ?? '').localeCompare(b.time ?? '');
        });
    }
}

export const calendarService = new CalendarService();

// ── Helpers ───────────────────────────────────────────────────────────────────

function toDateString(date: Date): string {
    const d = new Date(date);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function toTimeString(date: Date): string {
    const d = new Date(date);
    return `${String(d.getUTCHours()).padStart(2, '0')}:${String(d.getUTCMinutes()).padStart(2, '0')}`;
}
