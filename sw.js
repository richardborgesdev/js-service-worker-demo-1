// Service Worker for handling push notifications

self.addEventListener('install', (event) => {
    console.log('Service Worker installed');
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    console.log('Service Worker activated');
    event.waitUntil(clients.claim());
});

// Handle push events
self.addEventListener('push', (event) => {
    console.log('Push notification received', event);

    let data = {
        title: 'Push Notification',
        body: 'You have a new notification!',
        icon: '/icon.png',
        badge: '/badge.png'
    };

    // If push event contains data, use it
    if (event.data) {
        try {
            data = event.data.json();
        } catch (e) {
            data.body = event.data.text();
        }
    }

    // Send message to all clients to show custom notification
    event.waitUntil(
        clients.matchAll({ type: 'window', includeUncontrolled: true })
            .then(clientList => {
                // Send to all open pages
                clientList.forEach(client => {
                    client.postMessage({
                        type: 'SHOW_NOTIFICATION',
                        data: data
                    });
                });

                // Still show browser notification as fallback if no clients are open
                if (clientList.length === 0) {
                    const options = {
                        body: data.body,
                        icon: data.icon || '/icon.png',
                        badge: data.badge || '/badge.png',
                        vibrate: [200, 100, 200],
                        data: {
                            dateOfArrival: Date.now(),
                            primaryKey: 1
                        },
                        actions: [
                            {
                                action: 'explore',
                                title: 'View',
                            },
                            {
                                action: 'close',
                                title: 'Close',
                            },
                        ]
                    };
                    return self.registration.showNotification(data.title, options);
                }
            })
    );
});

// Handle notification clicks
self.addEventListener('notificationclick', (event) => {
    console.log('Notification clicked', event);

    event.notification.close();

    if (event.action === 'explore') {
        // Open the app or focus existing window
        event.waitUntil(
            clients.openWindow('/')
        );
    }
});
