const express = require('express');
const webpush = require('web-push');
const bodyParser = require('body-parser');
const path = require('path');

const app = express();
const PORT = 3000;

// Store subscriptions (in production, use a database)
let subscriptions = [];

// VAPID keys for push notifications
// Generate new keys with: npx web-push generate-vapid-keys
const vapidKeys = {
    publicKey: 'BGAMCXI6GoE04gTYNXVp-avoq6Fcn63IpK9Hp1QS4KJX6lZNBL3Ab67_N66GKNg7r1GhpZSGrcWe7oAN746YsrU',
    privateKey: 'x8trsf0N32ConL4wfqNwvdqGOltikHe0Gtw2roTn0aw'
};

// Configure web-push with VAPID keys
webpush.setVapidDetails(
    'mailto:example@yourdomain.org',
    vapidKeys.publicKey,
    vapidKeys.privateKey
);

// Middleware
app.use(bodyParser.json());
app.use(express.static(path.join(__dirname)));

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Subscribe endpoint
app.post('/subscribe', (req, res) => {
    const subscription = req.body;
    subscriptions.push(subscription);
    console.log('New subscription:', subscription);
    res.status(201).json({ success: true });
});

// Send notification endpoint
app.post('/send-notification', async (req, res) => {
    const notificationPayload = {
        title: req.body.title || 'Default Title',
        body: req.body.body || 'Default body',
        icon: req.body.icon || '/icon.png'
    };

    console.log('Sending notification to', subscriptions.length, 'subscribers');

    // Send notification to all subscribers
    const promises = subscriptions.map(subscription => {
        return webpush.sendNotification(
            subscription,
            JSON.stringify(notificationPayload)
        ).catch(error => {
            console.error('Error sending notification:', error);
            // Remove invalid subscriptions
            if (error.statusCode === 410) {
                subscriptions = subscriptions.filter(s => s !== subscription);
            }
        });
    });

    try {
        await Promise.all(promises);
        res.json({ success: true, sent: subscriptions.length });
    } catch (error) {
        console.error('Failed to send notifications:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log('Public VAPID key:', vapidKeys.publicKey);
});
