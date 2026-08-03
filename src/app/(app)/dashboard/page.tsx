import { Suspense } from 'react'
import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { DashboardClient } from './DashboardClient'
import type { MealSchedule, WeeklyStats } from '@/types'
import { getTodayDateString, getLast7Days } from '@/lib/utils'

export const metadata: Metadata = { title: 'Dashboard' }

export default async function DashboardPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const today = getTodayDateString()
  const days = getLast7Days()

  const [profileResult, scheduleResult, todayLogsResult, weeklyResult, streakResult] =
    await Promise.allSettled([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      supabase.from('meal_schedule').select('*').eq('user_id', user.id).single(),
      supabase
        .from('meal_logs')
        .select('*')
        .eq('user_id', user.id)
        .gte('created_at', `${today}T00:00:00`)
        .lte('created_at', `${today}T23:59:59`)
        .order('created_at', { ascending: false }),
      supabase
        .from('meal_logs')
        .select('created_at, ai_score')
        .eq('user_id', user.id)
        .gte('created_at', `${days[0]}T00:00:00`)
        .lte('created_at', `${days[6]}T23:59:59`),
      supabase
        .from('meal_logs')
        .select('created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(100),
    ])

  const profile = profileResult.status === 'fulfilled' ? profileResult.value.data : null
  const schedule = scheduleResult.status === 'fulfilled' ? (scheduleResult.value.data as MealSchedule) : null
  const todayLogs = todayLogsResult.status === 'fulfilled' ? todayLogsResult.value.data ?? [] : []
  const rawLogs = weeklyResult.status === 'fulfilled' ? weeklyResult.value.data ?? [] : []
  const streakLogs = streakResult.status === 'fulfilled' ? streakResult.value.data ?? [] : []

  // Build daily progress
  const dailyProgress = {
    breakfast: todayLogs.find((l: { meal_type: string }) => l.meal_type === 'breakfast') ?? null,
    lunch: todayLogs.find((l: { meal_type: string }) => l.meal_type === 'lunch') ?? null,
    dinner: todayLogs.find((l: { meal_type: string }) => l.meal_type === 'dinner') ?? null,
  }

  // Build weekly stats
  const weeklyStats: WeeklyStats[] = days.map((date) => {
    const dayLogs = rawLogs.filter((l: { created_at: string }) => l.created_at.startsWith(date))
    const scored = dayLogs.filter((l: { ai_score: number | null }) => l.ai_score != null)
    return {
      date,
      total_meals: dayLogs.length,
      avg_score:
        scored.length > 0
          ? Math.round(scored.reduce((s: number, l: { ai_score: number }) => s + l.ai_score, 0) / scored.length)
          : 0,
    }
  })

  // Calculate streak
  const { calculateStreak } = await import('@/lib/utils')
  const streak = calculateStreak(streakLogs.map((l: { created_at: string }) => l.created_at))

  return (
    <Suspense fallback={<DashboardSkeleton />}>
      <DashboardClient
        userId={user.id}
        profile={profile}
        schedule={schedule}
        dailyProgress={dailyProgress}
        weeklyStats={weeklyStats}
        streak={streak}
      />
    </Suspense>
  )
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse space-y-6">
      <div className="h-8 w-48 bg-amber-100 rounded-xl" />
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-32 bg-amber-50 rounded-3xl border-2 border-amber-100" />
        ))}
      </div>
      <div className="h-48 bg-amber-50 rounded-3xl border-2 border-amber-100" />
    </div>
  )
}
