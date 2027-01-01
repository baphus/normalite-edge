/* global self, clients */
// Imported into the Workbox-generated service worker via workbox.importScripts.

self.addEventListener('push', (event) => {
    let data = {};
    try {
        data = event.data ? event.data.json() : {};
    } catch {
        data = { body: event.data ? event.data.text() : '' };
    }

    const title = data.title || 'Normalite EDGE';
    const options = {
        body: data.body || '',
        icon: '/android-chrome-192x192.png',
        badge: '/favicon-32x32.png',
        data: { url: data.url || '/dashboard' },
        tag: data.tag,
    };

    event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', (event) => {
    event.notification.close();
    const url = (event.notification.data && event.notification.data.url) || '/dashboard';

    event.waitUntil(
        (async () => {
            const windowClients = await clients.matchAll({
                type: 'window',
                includeUncontrolled: true,
            });
            for (const client of windowClients) {
                if ('focus' in client) {
                    if ('navigate' in client) {
                        try {
                            await client.navigate(url);
                        } catch {
                            // Cross-origin or detached window — fall through to focus.
                        }
                    }
                    return client.focus();
                }
            }
            if (clients.openWindow) {
                return clients.openWindow(url);
            }
            return undefined;
        })(),
    );
});
