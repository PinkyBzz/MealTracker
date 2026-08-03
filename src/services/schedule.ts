import { createClient } from '@/lib/supabase/client'
import type { MealSchedule } from '@/types'

// ─── Get Schedule ─────────────────────────────────────────────────────────────

export async function getMealSchedule(userId: string): Promise<MealSchedule | null> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('meal_schedule')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error) return null
  return data as MealSchedule
}

// ─── Upsert Schedule ──────────────────────────────────────────────────────────

export async function upsertMealSchedule(
  userId: string,
  schedule: {
    breakfast_time: string
    lunch_time: string
    dinner_time: string
  }
): Promise<MealSchedule> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('meal_schedule')
    .upsert(
      { user_id: userId, ...schedule },
      { onConflict: 'user_id' }
    )
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as MealSchedule
}
