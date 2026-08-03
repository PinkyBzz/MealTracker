import { createClient } from '@/lib/supabase/client'
import type { MealLog, MealType, DailyProgress, WeeklyStats } from '@/types'
import { getTodayDateString, getLast7Days } from '@/lib/utils'

// ─── Log Meal ─────────────────────────────────────────────────────────────────

export async function logMeal(params: {
  userId: string
  mealType: MealType
  imageUrl: string | null
  aiScore: number | null
  aiFeedback: string | null
  aiEvaluation?: object | null
}): Promise<MealLog> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('meal_logs')
    .insert({
      user_id: params.userId,
      meal_type: params.mealType,
      image_url: params.imageUrl,
      ai_score: params.aiScore,
      ai_feedback: params.aiFeedback,
      ai_evaluation: params.aiEvaluation ?? null,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as MealLog
}

// ─── Get Today's Meals ────────────────────────────────────────────────────────

export async function getTodayMeals(userId: string): Promise<DailyProgress> {
  const supabase = createClient()
  const today = getTodayDateString()

  const { data, error } = await supabase
    .from('meal_logs')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', `${today}T00:00:00`)
    .lte('created_at', `${today}T23:59:59`)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)

  const logs = (data as MealLog[]) ?? []

  return {
    breakfast: logs.find((l) => l.meal_type === 'breakfast') ?? null,
    lunch: logs.find((l) => l.meal_type === 'lunch') ?? null,
    dinner: logs.find((l) => l.meal_type === 'dinner') ?? null,
  }
}

// ─── Get Meal History ─────────────────────────────────────────────────────────

export async function getMealHistory(
  userId: string,
  limit = 20,
  offset = 0
): Promise<MealLog[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('meal_logs')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (error) throw new Error(error.message)
  return (data as MealLog[]) ?? []
}

// ─── Get Recent Meals (for AI context) ───────────────────────────────────────

export async function getRecentMeals(userId: string, limit = 10): Promise<MealLog[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('meal_logs')
    .select('id, user_id, meal_type, ai_score, ai_feedback, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)

  if (error) throw new Error(error.message)
  return (data as MealLog[]) ?? []
}

// ─── Get Weekly Stats ─────────────────────────────────────────────────────────

export async function getWeeklyStats(userId: string): Promise<WeeklyStats[]> {
  const supabase = createClient()
  const days = getLast7Days()
  const start = days[0]
  const end = days[days.length - 1]

  const { data, error } = await supabase
    .from('meal_logs')
    .select('created_at, ai_score')
    .eq('user_id', userId)
    .gte('created_at', `${start}T00:00:00`)
    .lte('created_at', `${end}T23:59:59`)

  if (error) throw new Error(error.message)

  const logs = data ?? []

  return days.map((date) => {
    const dayLogs = logs.filter((l) => l.created_at.startsWith(date))
    const scored = dayLogs.filter((l) => l.ai_score != null)
    return {
      date,
      total_meals: dayLogs.length,
      avg_score: scored.length > 0
        ? Math.round(scored.reduce((s, l) => s + l.ai_score, 0) / scored.length)
        : 0,
    }
  })
}

// ─── Get Streak ───────────────────────────────────────────────────────────────

export async function getMealStreak(userId: string): Promise<number> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('meal_logs')
    .select('created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(100)

  if (error) return 0

  const dates = (data ?? []).map((l) => l.created_at)
  const { calculateStreak } = await import('@/lib/utils')
  return calculateStreak(dates)
}

// ─── Delete Meal Log ──────────────────────────────────────────────────────────

export async function deleteMealLog(id: string, userId: string): Promise<void> {
  const supabase = createClient()

  const { error } = await supabase
    .from('meal_logs')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)

  if (error) throw new Error(error.message)
}
