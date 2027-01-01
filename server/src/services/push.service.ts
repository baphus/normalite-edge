import webpush from 'web-push';
import prisma from '../config/db';
import { env } from '../config/env';
import { logger } from '../utils/logger';

const EXACT_PUSH_HOSTS = new Set([
    'fcm.googleapis.com',
    'updates.push.services.mozilla.com',
    'web.push.apple.com',
]);

const SUFFIX_PUSH_HOSTS = ['.notify.windows.com', '.push.services.mozilla.com'];

const KEY_PATTERN = /^[A-Za-z0-9_\-+/=]+$/;
const MAX_ENDPOINT_LENGTH = 2048;
const MAX_KEY_LENGTH = 512;
export const MAX_PUSH_SUBSCRIPTIONS_PER_USER = 10;

export function isAllowedPushEndpoint(endpoint: unknown): endpoint is string {
    if (typeof endpoint !== 'string') return false;
    const trimmed = endpoint.trim();
    if (!trimmed || trimmed.length > MAX_ENDPOINT_LENGTH) return false;

    let url: URL;
    try {
        url = new URL(trimmed);
    } catch {
        return false;
    }
    if (url.protocol !== 'https:') return false;
    if (url.username || url.password) return false;
    if (url.port && url.port !== '443') return false;

    const hostname = url.hostname.toLowerCase();
    return (
        EXACT_PUSH_HOSTS.has(hostname) ||
        SUFFIX_PUSH_HOSTS.some((suffix) => hostname.endsWith(suffix))
    );
}

export function isValidPushKey(value: unknown): value is string {
    if (typeof value !== 'string') return false;
    const trimmed = value.trim();
    return (
        trimmed.length > 0 &&
        trimmed.length <= MAX_KEY_LENGTH &&
        KEY_PATTERN.test(trimmed)
    );
}

export interface PushSubscriptionInput {
    endpoint: string;
    p256dh: string;
    auth: string;
}

export interface PushPayload {
    title: string;
    body: string;
    url?: string;
    tag?: string;
}

export class PushService {
    private vapidConfigured: boolean | null = null;

    isConfigured(): boolean {
        return Boolean(env.VAPID_PUBLIC_KEY && env.VAPID_PRIVATE_KEY);
    }

    /** The public key the browser needs to subscribe; never exposes the private key. */
    getConfig() {
        const configured = this.isConfigured();
        return {
            configured,
            publicKey: configured ? env.VAPID_PUBLIC_KEY : '',
        };
    }

    private ensureVapid(): boolean {
        if (!this.isConfigured()) return false;
        if (this.vapidConfigured) return true;
        try {
            webpush.setVapidDetails(
                env.VAPID_SUBJECT,
                env.VAPID_PUBLIC_KEY,
                env.VAPID_PRIVATE_KEY,
            );
            this.vapidConfigured = true;
            return true;
        } catch (error) {
            logger.error('Invalid VAPID configuration for web push', error);
            return false;
        }
    }

    async subscribe(userId: string, subscription: PushSubscriptionInput) {
        const endpoint = subscription.endpoint.trim();
        const p256dh = subscription.p256dh.trim();
        const auth = subscription.auth.trim();
        return prisma.$transaction(async (tx) => {
            const existing = await tx.pushSubscription.findUnique({ where: { endpoint } });
            if (existing) {
                return tx.pushSubscription.update({
                    where: { endpoint },
                    data: { userId, p256dh, auth },
                });
            }
            const count = await tx.pushSubscription.count({ where: { userId } });
            if (count >= MAX_PUSH_SUBSCRIPTIONS_PER_USER) {
                const stale = await tx.pushSubscription.findMany({
                    where: { userId },
                    orderBy: { createdAt: 'asc' },
                    take: count - MAX_PUSH_SUBSCRIPTIONS_PER_USER + 1,
                    select: { id: true },
                });
                await tx.pushSubscription.deleteMany({
                    where: { id: { in: stale.map((row) => row.id) } },
                });
            }
            return tx.pushSubscription.create({
                data: { userId, endpoint, p256dh, auth },
            });
        });
    }

    async unsubscribe(userId: string, endpoint: string) {
        return prisma.pushSubscription.deleteMany({
            where: { userId, endpoint },
        });
    }

    async hasSubscription(userId: string): Promise<boolean> {
        return (await prisma.pushSubscription.count({ where: { userId } })) > 0;
    }

    async sendToUser(userId: string, payload: PushPayload) {
        if (!this.ensureVapid()) return { sent: 0, failed: 0, removed: 0 };

        const subscriptions = await prisma.pushSubscription.findMany({ where: { userId } });
        if (subscriptions.length === 0) return { sent: 0, failed: 0, removed: 0 };

        const body = JSON.stringify(payload);
        let sent = 0;
        let failed = 0;
        let removed = 0;

        await Promise.all(
            subscriptions.map(async (subscription) => {
                try {
                    await webpush.sendNotification(
                        {
                            endpoint: subscription.endpoint,
                            keys: { p256dh: subscription.p256dh, auth: subscription.auth },
                        },
                        body,
                    );
                    sent += 1;
                } catch (error) {
                    failed += 1;
                    const statusCode = (error as { statusCode?: number }).statusCode;
                    if (statusCode === 404 || statusCode === 410) {
                        await prisma.pushSubscription.deleteMany({ where: { id: subscription.id } });
                        removed += 1;
                    } else {
                        logger.warn(`Web push failed for user ${userId}: ${statusCode ?? 'unknown'}`);
                    }
                }
            }),
        );

        return { sent, failed, removed };
    }
}

export const pushService = new PushService();
