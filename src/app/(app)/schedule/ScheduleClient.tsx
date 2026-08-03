'use client'

import { useState } from 'react'
import { Save } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card'
import Button from '@/components/ui/Button'
import { getMealEmoji, getMealLabel, formatTime } from '@/lib/utils'
import type { MealSchedule, MealType } from '@/types'
import toast from 'react-hot-toast'

const mealTypes: MealType[] = ['breakfast', 'lunch', 'dinner']

const mealColors: Record<MealType, string> = {
  breakfast: 'bg-orange-100',
  lunch:     'bg-yellow-100',
  dinner:    'bg-indigo-100',
}

export function ScheduleClient({ userId, initialSchedule }: { userId: string; initialSchedule: MealSchedule | null }) {
  const [schedule, setSchedule] = useState({
    breakfast_time: initialSchedule?.breakfast_time ?? '08:00',
    lunch_time:     initialSchedule?.lunch_time ?? '12:30',
    dinner_time:    initialSchedule?.dinner_time ?? '19:00',
  })
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const key: Record<MealType, keyof typeof schedule> = {
    breakfast: 'breakfast_time', lunch: 'lunch_time', dinner: 'dinner_time',
  }

  async function handleSave() {
    setSaving(true); setSaved(false)
    try {
      const res = await fetch('/api/schedule', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(schedule) })
      if (!res.ok) throw new Error()
      setSaved(true); toast.success('Schedule saved!')
      setTimeout(() => setSaved(false), 3000)
    } catch { toast.error('Failed to save.') }
    finally { setSaving(false) }
  }

  return (
    <div className="max-w-lg space-y-5 pb-8 fade-up">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Meal Schedule</h1>
        <p className="text-stone-400 text-sm mt-0.5 font-medium">Set times to get reminded</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Meal Times</CardTitle>
          <CardDescription>We&apos;ll notify you at these times each day</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {mealTypes.map(meal => (
            <div key={meal} className="flex items-center gap-3 p-3 rounded-xl bg-stone-50 border border-stone-100">
              <div className={`h-10 w-10 rounded-xl ${mealColors[meal]} flex items-center justify-center text-xl shrink-0`}>
                {getMealEmoji(meal)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-bold text-stone-800">{getMealLabel(meal)}</p>
                <p className="text-xs text-stone-400">{formatTime(schedule[key[meal]])}</p>
              </div>
              <input
                type="time" value={schedule[key[meal]]}
                onChange={e => setSchedule(p => ({ ...p, [key[meal]]: e.target.value }))}
                className="h-9 rounded-lg border border-stone-200 bg-white px-2 text-sm font-bold text-stone-700 focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 transition-all"
                aria-label={`${getMealLabel(meal)} time`}
              />
            </div>
          ))}
          <Button onClick={handleSave} loading={saving} className="w-full">
            <Save className="h-4 w-4" />{saved ? 'Saved!' : 'Save Schedule'}
          </Button>
        </CardContent>
      </Card>

      <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4">
        <p className="text-sm font-bold text-yellow-800 mb-1">About reminders</p>
        <p className="text-xs text-yellow-700 leading-relaxed">
          Reminders work while NutriMind is open. Install as a PWA and enable browser notifications for reminders when the app is closed.
        </p>
      </div>
    </div>
  )
}
