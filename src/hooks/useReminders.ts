'use client'

import { useEffect, useCallback, useState } from 'react'
import type { MealSchedule, MealType } from '@/types'
import {
  scheduleAllReminders,
  clearAllReminders,
  requestNotificationPermission,
  isNotificationSupported,
} from '@/services/notification'

export function useReminders(schedule: MealSchedule | null) {
  const [permission, setPermission] = useState<NotificationPermission>('default')
  const [supported, setSupported] = useState(false)

  useEffect(() => {
    setSupported(isNotificationSupported())
    if (isNotificationSupported()) {
      setPermission(Notification.permission)
    }
  }, [])

  const requestPermission = useCallback(async () => {
    const perm = await requestNotificationPermission()
    setPermission(perm)
    return perm
  }, [])

  useEffect(() => {
    if (!schedule || !supported || permission !== 'granted') return

    scheduleAllReminders(schedule, (mealType: MealType) => {
      console.info(`Reminder triggered: ${mealType}`)
    })

    return () => {
      clearAllReminders()
    }
  }, [schedule, supported, permission])

  return { permission, supported, requestPermission }
}
