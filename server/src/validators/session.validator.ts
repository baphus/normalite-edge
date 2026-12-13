import { z } from 'zod';

// `z.string().url()` accepts any scheme, including `javascript:`. These links
// are rendered into `href`s, so only web schemes may be stored.
const webUrl = (field: string) =>
    z.string()
        .url(`${field} must be a valid URL`)
        .refine((value) => /^https?:\/\//i.test(value), `${field} must start with http:// or https://`);

export const createSessionSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    description: z.string().optional(),
    meetingLink: webUrl('meetingLink'),
    recordingLink: webUrl('recordingLink').optional(),
    platform: z.string().nullish(),
    scheduledDate: z.string().datetime('scheduledDate must be ISO datetime'),
    startTime: z.string().min(1, 'startTime is required'),
    endTime: z.string().min(1, 'endTime is required'),
    program_track: z.string().nullish(),
    programTrack: z.string().nullish(),
    program: z.string().nullish(),
});

export const updateSessionSchema = createSessionSchema.partial();
