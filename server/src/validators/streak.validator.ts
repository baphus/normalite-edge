import { z } from 'zod';

export const updateStreakSettingsSchema = z.object({
    notificationsEnabled: z.boolean(),
});

export const pushSubscribeSchema = z.object({
    endpoint: z.string().min(1).max(2048),
    keys: z.object({
        p256dh: z.string().min(1).max(512),
        auth: z.string().min(1).max(512),
    }),
});

export const pushUnsubscribeSchema = z.object({
    endpoint: z.string().min(1).max(2048),
});
