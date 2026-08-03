'use client'

import { useEffect } from 'react'

export function PWARegister() {
  useEffect(() => {
    if (!('serviceWorker' in navigator)) return

    // Unregister ALL old service workers first, then register fresh
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      const unregisterAll = registrations.map((r) => r.unregister())
      Promise.all(unregisterAll).then(() => {
        navigator.serviceWorker
          .register('/sw.js')
          .then((reg) => console.info('[PWA] SW registered:', reg.scope))
          .catch((err) => console.warn('[PWA] SW failed:', err))
      })
    })

    // Also clear all caches
    if ('caches' in window) {
      caches.keys().then((keys) => {
        keys.forEach((key) => {
          if (!key.includes('nutrimind-v3')) caches.delete(key)
        })
      })
    }
  }, [])

  return null
}
