import { useEffect, useRef } from 'react'
import { requestNotificationPermission, onForegroundMessage } from '../firebase'
import { userAPI } from '../services/api'

export function useNotifications(user) {
  const unsubRef = useRef(null)

  useEffect(() => {
    if (!user?.onboarded) return

    async function setupNotifications() {
      try {
        const token = await requestNotificationPermission()
        if (token) {
          await userAPI.updateFCMToken(token)
        }
      } catch (err) {
        console.warn('Could not set up notifications:', err)
      }

      unsubRef.current = onForegroundMessage((payload) => {
        const { title, body } = payload.notification || {}
        if (title && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(title, { body, icon: '/icons/icon-192x192.png' })
        }
      })
    }

    setupNotifications()

    return () => {
      if (typeof unsubRef.current === 'function') unsubRef.current()
    }
  }, [user?.onboarded])
}
