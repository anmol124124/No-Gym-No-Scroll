// Firebase Cloud Messaging Service Worker
// This file must be at the root of the web app

importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js')

// These values are replaced at build time or set manually
// for PWA installations. Match your .env values.
const firebaseConfig = {
  apiKey: self.__WB_MANIFEST_FIREBASE_API_KEY || '',
  authDomain: self.__WB_MANIFEST_FIREBASE_AUTH_DOMAIN || '',
  projectId: self.__WB_MANIFEST_FIREBASE_PROJECT_ID || '',
  storageBucket: self.__WB_MANIFEST_FIREBASE_STORAGE_BUCKET || '',
  messagingSenderId: self.__WB_MANIFEST_FIREBASE_MESSAGING_SENDER_ID || '',
  appId: self.__WB_MANIFEST_FIREBASE_APP_ID || '',
}

// Only init if config is present
if (firebaseConfig.apiKey) {
  firebase.initializeApp(firebaseConfig)
  const messaging = firebase.messaging()

  messaging.onBackgroundMessage((payload) => {
    const { title, body, icon } = payload.notification || {}
    const notificationTitle = title || 'GymStreak'
    const notificationOptions = {
      body: body || "Time to hit the gym!",
      icon: icon || '/icons/icon-192x192.png',
      badge: '/icons/badge-72x72.png',
      data: payload.data || {},
      actions: [
        { action: 'checkin', title: 'Check In Now' },
        { action: 'dismiss', title: 'Dismiss' },
      ],
      vibrate: [200, 100, 200],
    }
    self.registration.showNotification(notificationTitle, notificationOptions)
  })
}

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  if (event.action === 'checkin') {
    event.waitUntil(clients.openWindow('/checkin'))
  } else {
    event.waitUntil(clients.openWindow('/'))
  }
})
