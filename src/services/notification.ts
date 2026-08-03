import type { MealSchedule, MealType } from '@/types'
import { formatTime } from '@/lib/utils'

// ─── Permission ───────────────────────────────────────────────────────────────

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) return 'denied'
  if (Notification.permission === 'granted') return 'granted'
  if (Notification.permission === 'denied') return 'denied'
  return await Notification.requestPermission()
}

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window
}

// ─── Show Notification ────────────────────────────────────────────────────────

export function showMealReminder(mealType: MealType, scheduledTime: string): void {
  if (!isNotificationSupported() || Notification.permission !== 'granted') return

  const labels: Record<MealType, string> = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
  }

  const emojis: Record<MealType, string> = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙',
  }

  new Notification(`${emojis[mealType]} Time for ${labels[mealType]}!`, {
    body: `Your ${labels[mealType].toLowerCase()} is scheduled for ${formatTime(scheduledTime)}. Don't forget to eat!`,
    icon: '/icons/icon-192x192.png',
    badge: '/icons/icon-72x72.png',
    tag: `meal-reminder-${mealType}`,
    requireInteraction: false,
  })
}

// ─── Reminder Scheduler ───────────────────────────────────────────────────────

// Stores active timer IDs so they can be cleared
const activeTimers = new Map<string, ReturnType<typeof setTimeout>>()

export function scheduleReminder(
  mealType: MealType,
  timeString: string, // "HH:MM"
  onTrigger?: (mealType: MealType) => void
): void {
  // Clear existing timer for this meal type
  clearReminder(mealType)

  const [hours, minutes] = timeString.split(':').map(Number)
  const now = new Date()
  const target = new Date()
  target.setHours(hours, minutes, 0, 0)

  // If target is in the past, schedule for tomorrow
  if (target <= now) {
    target.setDate(target.getDate() + 1)
  }

  const delay = target.getTime() - now.getTime()

  const timerId = setTimeout(() => {
    showMealReminder(mealType, timeString)
    onTrigger?.(mealType)
    // Re-schedule for the next day
    scheduleReminder(mealType, timeString, onTrigger)
  }, delay)

  activeTimers.set(mealType, timerId)
}

export function clearReminder(mealType: MealType): void {
  const timerId = activeTimers.get(mealType)
  if (timerId !== undefined) {
    clearTimeout(timerId)
    activeTimers.delete(mealType)
  }
}

export function clearAllReminders(): void {
  activeTimers.forEach((timerId) => clearTimeout(timerId))
  activeTimers.clear()
}

export function scheduleAllReminders(
  schedule: MealSchedule,
  onTrigger?: (mealType: MealType) => void
): void {
  scheduleReminder('breakfast', schedule.breakfast_time, onTrigger)
  scheduleReminder('lunch', schedule.lunch_time, onTrigger)
  scheduleReminder('dinner', schedule.dinner_time, onTrigger)
}

// ─── Web Push (future upgrade hook) ──────────────────────────────────────────
// This layer is designed so that push notifications can be added without
// changing the application architecture. Simply implement the functions
// below using a Web Push service (e.g., web-push + Supabase Edge Functions).

export interface PushSubscriptionPayload {
  endpoint: string
  keys: {
    auth: string
    p256dh: string
  }
}

export async function subscribeToPush(): Promise<PushSubscriptionPayload | null> {
  // TODO: Implement Web Push subscription using service worker
  // Steps:
  // 1. Register service worker
  // 2. Call registration.pushManager.subscribe()
  // 3. Save subscription to Supabase
  // 4. Return subscription payload
  console.info('Web Push not yet implemented. Using in-app timers instead.')
  return null
}

export async function unsubscribeFromPush(): Promise<void> {
  // TODO: Remove subscription from Supabase and unsubscribe from pushManager
  console.info('Web Push not yet implemented.')
}
