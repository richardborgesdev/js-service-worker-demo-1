# Service Worker Push Notifications Demo

A simple example of implementing push notifications using service workers.

## Features

- Service worker registration
- Push notification subscription
- Server-side notification sending using web-push
- Simple UI for testing

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start the server:
```bash
npm start
```

3. Open your browser and navigate to `http://localhost:3000`

## How to Use

1. Click "Request Permission" to allow notifications
2. Click "Subscribe to Push" to register for push notifications
3. Click "Send Test Notification" to trigger a push notification

## Files

- `index.html` - Main HTML page with UI
- `app.js` - Client-side JavaScript for handling subscriptions
- `sw.js` - Service worker that handles push events
- `server.js` - Express server that sends push notifications

## Notes

- Service workers require HTTPS in production (localhost works for development)
- The VAPID keys included are for demo purposes only - generate new ones for production
- To generate new VAPID keys: `npx web-push generate-vapid-keys`
