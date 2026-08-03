'use client'

import { Bell, BellOff, CheckCircle2 } from 'lucide-react'
import Button from '@/components/ui/Button'
import { useReminders } from '@/hooks/useReminders'
import type { MealSchedule } from '@/types'

export function ReminderCard({ schedule }: { schedule: MealSchedule | null }) {
  const { permission, supported, requestPermission } = useReminders(schedule)

  if (!supported) return (
    <div className="flex items-center gap-3 p-4 bg-stone-50 rounded-xl border border-stone-100">
      <BellOff className="h-5 w-5 text-stone-400 shrink-0" />
      <p className="text-sm font-semibold text-stone-500">Notifications not supported in this browser</p>
    </div>
  )

  if (permission === 'granted') return (
    <div className="flex items-center gap-3 p-4 bg-emerald-50 rounded-xl border border-emerald-100">
      <CheckCircle2 className="h-5 w-5 text-emerald-500 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-emerald-800">Reminders are active!</p>
        <p className="text-xs text-emerald-600 mt-0.5 truncate">
          {schedule ? `${schedule.breakfast_time} · ${schedule.lunch_time} · ${schedule.dinner_time}` : 'Set a schedule to get notified'}
        </p>
      </div>
    </div>
  )

  return (
    <div className="flex items-center gap-3 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
      <Bell className="h-5 w-5 text-yellow-600 shrink-0" />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-bold text-stone-800">Enable meal reminders</p>
        <p className="text-xs text-stone-500">Get notified when it&apos;s time to eat</p>
      </div>
      <Button size="sm" onClick={requestPermission}>Enable</Button>
    </div>
  )
}
