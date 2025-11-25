// DOM Elements
const requestPermissionBtn = document.getElementById('requestPermission');
const subscribeBtn = document.getElementById('subscribe');
const sendNotificationBtn = document.getElementById('sendNotification');
const statusText = document.getElementById('statusText');

let swRegistration = null;
let pushSubscription = null;

// VAPID keys - In production, keep the private key secure on the server
const applicationServerPublicKey = 'BGAMCXI6GoE04gTYNXVp-avoq6Fcn63IpK9Hp1QS4KJX6lZNBL3Ab67_N66GKNg7r1GhpZSGrcWe7oAN746YsrU';

// Convert base64 VAPID key to Uint8Array
function urlBase64ToUint8Array(base64String) {
    const padding = '='.repeat((4 - base64String.length % 4) % 4);
    const base64 = (base64String + padding)
        .replace(/\-/g, '+')
        .replace(/_/g, '/');

    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(rawData.length);

    for (let i = 0; i < rawData.length; ++i) {
        outputArray[i] = rawData.charCodeAt(i);
    }
    return outputArray;
}

// Update status message
function updateStatus(message) {
    statusText.textContent = message;
    console.log(message);
}

// Listen for messages from service worker
navigator.serviceWorker.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'SHOW_NOTIFICATION') {
        const { data } = event.data;

        // Show custom notification component
        notificationComponent.show({
            title: data.title,
            body: data.body,
            icon: null, // Remove icon to avoid broken image issues
            duration: 7000,
            actions: [
                {
                    action: 'view',
                    title: 'View',
                    onClick: () => {
                        console.log('View action clicked');
                        // Add your view logic here
                    }
                },
                {
                    action: 'dismiss',
                    title: 'Dismiss',
                    onClick: () => {
                        console.log('Dismissed');
                    }
                }
            ],
            onClick: () => {
                console.log('Notification clicked');
                // Add your notification click logic here
            },
            onClose: () => {
                console.log('Notification closed');
            }
        });
    }
});

// Register service worker
async function registerServiceWorker() {
    try {
        swRegistration = await navigator.serviceWorker.register('sw.js');
        console.log('Service Worker registered', swRegistration);
        updateStatus('Service Worker registered successfully');
        return swRegistration;
    } catch (error) {
        console.error('Service Worker registration failed:', error);
        updateStatus('Service Worker registration failed: ' + error.message);
        throw error;
    }
}

// Request notification permission
async function requestNotificationPermission() {
    try {
        const permission = await Notification.requestPermission();

        if (permission === 'granted') {
            updateStatus('Notification permission granted');
            subscribeBtn.disabled = false;
            return true;
        } else if (permission === 'denied') {
            updateStatus('Notification permission denied');
            return false;
        } else {
            updateStatus('Notification permission dismissed');
            return false;
        }
    } catch (error) {
        console.error('Error requesting permission:', error);
        updateStatus('Error requesting permission: ' + error.message);
        return false;
    }
}

// Subscribe to push notifications
async function subscribeToPush() {
    try {
        if (!swRegistration) {
            await registerServiceWorker();
        }

        // Check for existing subscription and unsubscribe if it exists
        const existingSubscription = await swRegistration.pushManager.getSubscription();
        if (existingSubscription) {
            console.log('Unsubscribing from old subscription...');
            await existingSubscription.unsubscribe();
            updateStatus('Unsubscribed from old subscription, creating new one...');
        }

        const subscription = await swRegistration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(applicationServerPublicKey)
        });

        pushSubscription = subscription;
        console.log('Push subscription:', JSON.stringify(subscription));

        // Send subscription to server
        await fetch('/subscribe', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(subscription)
        });

        updateStatus('Subscribed to push notifications');
        sendNotificationBtn.disabled = false;
        subscribeBtn.disabled = true;

    } catch (error) {
        console.error('Failed to subscribe:', error);
        updateStatus('Subscription failed: ' + error.message);
    }
}

// Send test notification
async function sendTestNotification() {
    try {
        const response = await fetch('/send-notification', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                title: 'Test Notification',
                body: 'This is a test push notification!',
                icon: '/icon.png'
            })
        });

        if (response.ok) {
            updateStatus('Test notification sent successfully');
        } else {
            updateStatus('Failed to send notification');
        }
    } catch (error) {
        console.error('Error sending notification:', error);
        updateStatus('Error: ' + error.message);
    }
}

// Event listeners
requestPermissionBtn.addEventListener('click', async () => {
    requestPermissionBtn.disabled = true;
    await requestNotificationPermission();
});

subscribeBtn.addEventListener('click', async () => {
    subscribeBtn.disabled = true;
    await subscribeToPush();
});

sendNotificationBtn.addEventListener('click', sendTestNotification);

// Initialize
async function init() {
    if (!('serviceWorker' in navigator)) {
        updateStatus('Service Workers not supported');
        return;
    }

    if (!('PushManager' in window)) {
        updateStatus('Push notifications not supported');
        return;
    }

    updateStatus('Ready - Click "Request Permission" to start');

    // Register service worker on load
    await registerServiceWorker();

    // Check if already subscribed
    try {
        const subscription = await swRegistration.pushManager.getSubscription();
        if (subscription) {
            pushSubscription = subscription;
            updateStatus('Already subscribed to push notifications');
            sendNotificationBtn.disabled = false;
        }
    } catch (error) {
        console.error('Error checking subscription:', error);
    }
}

// Start the app
init();
