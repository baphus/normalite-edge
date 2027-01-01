import api from '@/lib/axios';

export interface PushConfig {
    configured: boolean;
    publicKey: string;
}

export function isPushSupported(): boolean {
    return (
        typeof window !== 'undefined' &&
        'serviceWorker' in navigator &&
        'PushManager' in window &&
        'Notification' in window
    );
}

/** Convert the URL-safe base64 VAPID key into the bytes PushManager expects. */
export function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
    const raw = window.atob(base64);
    const output = new Uint8Array(new ArrayBuffer(raw.length));
    for (let i = 0; i < raw.length; i += 1) {
        output[i] = raw.charCodeAt(i);
    }
    return output;
}

export async function getPushConfig(): Promise<PushConfig> {
    const res = await api.get<{ data?: PushConfig }>('/streak/push/config');
    const config = res.data?.data;
    return {
        configured: Boolean(config?.configured && config?.publicKey),
        publicKey: config?.publicKey ?? '',
    };
}

export type PushEnableResult =
    | { ok: true }
    | { ok: false; reason: 'unsupported' | 'not-configured' | 'denied' | 'error' };

const SW_READY_TIMEOUT_MS = 5000;

/**
 * `navigator.serviceWorker.ready` never settles when no worker is registered
 * (dev server, registration failure), so race it with a timeout instead of
 * leaving the button stuck on "Saving…".
 */
async function getServiceWorkerRegistration(): Promise<ServiceWorkerRegistration | null> {
    if (!('serviceWorker' in navigator)) return null;
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
        return await Promise.race([
            navigator.serviceWorker.ready,
            new Promise<null>((resolve) => {
                timer = setTimeout(() => resolve(null), SW_READY_TIMEOUT_MS);
            }),
        ]);
    } finally {
        if (timer !== undefined) clearTimeout(timer);
    }
}

/**
 * Must only be called from a direct user action — the browser permission prompt
 * should never appear on page load.
 */
export async function subscribeToStreakPush(publicKey: string): Promise<PushEnableResult> {
    if (!isPushSupported()) return { ok: false, reason: 'unsupported' };
    if (!publicKey) return { ok: false, reason: 'not-configured' };

    try {
        const permission = await Notification.requestPermission();
        if (permission !== 'granted') return { ok: false, reason: 'denied' };

        const registration = await getServiceWorkerRegistration();
        if (!registration) return { ok: false, reason: 'error' };
        const subscription =
            (await registration.pushManager.getSubscription()) ??
            (await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: urlBase64ToUint8Array(publicKey),
            }));

        const json = subscription.toJSON();
        if (!json.endpoint || !json.keys?.p256dh || !json.keys?.auth) {
            return { ok: false, reason: 'error' };
        }

        await api.post('/streak/push/subscribe', {
            endpoint: json.endpoint,
            keys: { p256dh: json.keys.p256dh, auth: json.keys.auth },
        });
        return { ok: true };
    } catch (error) {
        console.error('Failed to subscribe to streak push notifications', error);
        return { ok: false, reason: 'error' };
    }
}

export async function unsubscribeFromStreakPush(): Promise<boolean> {
    if (!isPushSupported()) return false;
    try {
        const registration = await getServiceWorkerRegistration();
        if (!registration) return true;
        const subscription = await registration.pushManager.getSubscription();
        if (!subscription) return true;
        await api.delete('/streak/push/subscribe', { data: { endpoint: subscription.endpoint } });
        await subscription.unsubscribe();
        return true;
    } catch (error) {
        console.error('Failed to unsubscribe from streak push notifications', error);
        return false;
    }
}
