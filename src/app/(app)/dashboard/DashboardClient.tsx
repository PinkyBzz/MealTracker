'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Flame, ChevronRight, Plus } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { MealCard } from '@/components/dashboard/MealCard'
import { ProgressRing } from '@/components/dashboard/ProgressRing'
import { WeeklyChart } from '@/components/dashboard/WeeklyChart'
import { ReminderCard } from '@/components/dashboard/ReminderCard'
import { UploadModal } from '@/components/meal/UploadModal'
import { getMealLabel, getMealOrder } from '@/lib/utils'
import type { MealType, DailyProgress, MealSchedule, WeeklyStats, AIEvaluation, Profile } from '@/types'

interface DashboardClientProps {
  userId: string; profile: Profile | null; schedule: MealSchedule | null
  dailyProgress: DailyProgress; weeklyStats: WeeklyStats[]; streak: number
}

export function DashboardClient({ userId, profile, schedule, dailyProgress: initial, weeklyStats, streak }: DashboardClientProps) {
  const [progress, setProgress] = useState<DailyProgress>(initial)
  const [modalMeal, setModalMeal] = useState<MealType | null>(null)

  const mealOrder = getMealOrder()
  const done = mealOrder.filter(t => progress[t] !== null).length
  const pct = Math.round((done / 3) * 100)
  const scores = mealOrder.map(t => progress[t]?.ai_score).filter((s): s is number => s != null)
  const avg = scores.length ? Math.round(scores.reduce((a, b) => a + b) / scores.length) : 0

  function handleUploadSuccess(mealType: MealType, imageUrl: string, evaluation: AIEvaluation | null) {
    setProgress(prev => ({
      ...prev,
      [mealType]: { id: `temp-${Date.now()}`, user_id: userId, meal_type: mealType, image_url: imageUrl, ai_score: evaluation?.score ?? null, ai_feedback: evaluation?.feedback ?? null, created_at: new Date().toISOString() },
    }))
  }

  const h = new Date().getHours()
  const greeting = h < 12 ? '☀️ Good morning' : h < 17 ? '🌤 Good afternoon' : '🌙 Good evening'
  const name = profile?.full_name?.split(' ')[0] ?? 'there'

  return (
    <div className="space-y-6 pb-8 fade-up">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-stone-900">{greeting}, {name}!</h1>
          <p className="text-stone-400 text-sm mt-0.5 font-medium">
            {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button
          onClick={() => setModalMeal('breakfast')}
          className="flex items-center gap-1.5 bg-yellow-400 hover:bg-yellow-500 text-stone-900 font-bold text-sm px-4 py-2.5 rounded-xl transition-all active:scale-95 shadow-sm shadow-yellow-200"
        >
          <Plus className="h-4 w-4" />Log Meal
        </button>
      </div>

      <ReminderCard schedule={schedule} />

      {/* Stat cards */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center">
          <CardContent className="py-5">
            <ProgressRing value={pct} size={68} strokeWidth={7} label={`${done}/3`} sublabel="meals" color="#eab308" />
            <p className="text-xs font-bold text-stone-500 mt-2">Today</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="py-5">
            <div className="flex items-center justify-center gap-1 mb-1">
              <Flame className="h-6 w-6 text-orange-400" />
              <span className="text-3xl font-extrabold text-stone-900">{streak}</span>
            </div>
            <p className="text-xs font-bold text-stone-500">Day streak</p>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="py-5">
            <ProgressRing value={avg} size={68} strokeWidth={7} label={avg > 0 ? `${avg}` : '–'} sublabel="score" color={avg >= 80 ? '#22c55e' : avg >= 60 ? '#eab308' : '#f87171'} />
            <p className="text-xs font-bold text-stone-500 mt-2">Nutrition</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's meals */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="font-extrabold text-stone-800">Today&apos;s Meals</h2>
          <Link href="/history" className="text-sm font-bold text-yellow-600 hover:text-yellow-700 flex items-center gap-0.5 transition-colors">
            History<ChevronRight className="h-4 w-4" />
          </Link>
        </div>
        {/* On mobile: horizontal scroll row. On sm+: 3-col grid */}
        <div className="flex gap-3 overflow-x-auto pb-1 sm:grid sm:grid-cols-3 sm:overflow-visible">
          {mealOrder.map(mealType => (
            <div key={mealType} className="min-w-[160px] sm:min-w-0 flex-shrink-0 sm:flex-shrink">
              <MealCard
                mealType={mealType}
                label={getMealLabel(mealType)}
                scheduledTime={schedule?.[`${mealType}_time`]}
                log={progress[mealType]}
                onUpload={setModalMeal}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Weekly */}
      <Card>
        <CardHeader className="pb-2"><CardTitle>Weekly Activity</CardTitle></CardHeader>
        <CardContent><WeeklyChart stats={weeklyStats} /></CardContent>
      </Card>

      {modalMeal && (
        <UploadModal
          open={!!modalMeal} onClose={() => setModalMeal(null)}
          mealType={modalMeal} userId={userId} onSuccess={handleUploadSuccess}
        />
      )}
    </div>
  )
}
