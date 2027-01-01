import { Request, Response } from 'express';
import { catchAsync } from '../utils/catchAsync';
import { ApiError } from '../utils/ApiError';
import { ApiResponse } from '../utils/ApiResponse';
import { streakService } from '../services/streak.service';
import { pushService, isAllowedPushEndpoint, isValidPushKey } from '../services/push.service';
import { isValidTimeZone, normalizeTimezoneOffset } from '../services/streak.logic';

const streakController = {
    getStreak: catchAsync(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        // `tz` is the client's UTC offset in minutes (e.g. -480 for UTC+8).
        const timezoneOffset = normalizeTimezoneOffset(req.query.tz);
        const timezoneRaw = typeof req.query.timezone === 'string' ? req.query.timezone : undefined;
        const timezone = isValidTimeZone(timezoneRaw) ? timezoneRaw : undefined;
        const data = await streakService.getStreak(userId, timezoneOffset, timezone);
        ApiResponse.success(res, data);
    }),

    updateSettings: catchAsync(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const { notificationsEnabled } = req.body as { notificationsEnabled: boolean };
        const updated = await streakService.updateSettings(userId, { notificationsEnabled });
        ApiResponse.success(res, {
            notificationsEnabled: updated.streakNotificationsEnabled,
        });
    }),

    getPushConfig: catchAsync(async (_req: Request, res: Response) => {
        ApiResponse.success(res, pushService.getConfig());
    }),

    subscribePush: catchAsync(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const { endpoint, keys } = req.body as {
            endpoint: string;
            keys: { p256dh: string; auth: string };
        };

        if (!isAllowedPushEndpoint(endpoint)) {
            throw ApiError.badRequest('Unsupported push notification endpoint');
        }
        if (!isValidPushKey(keys?.p256dh) || !isValidPushKey(keys?.auth)) {
            throw ApiError.badRequest('Invalid push subscription keys');
        }

        await pushService.subscribe(userId, {
            endpoint,
            p256dh: keys.p256dh,
            auth: keys.auth,
        });
        ApiResponse.success(res, { subscribed: true });
    }),

    unsubscribePush: catchAsync(async (req: Request, res: Response) => {
        const userId = req.user!.userId;
        const { endpoint } = req.body as { endpoint: string };
        if (!isAllowedPushEndpoint(endpoint)) {
            throw ApiError.badRequest('Unsupported push notification endpoint');
        }
        await pushService.unsubscribe(userId, endpoint.trim());
        ApiResponse.success(res, { subscribed: false });
    }),
};

export default streakController;
