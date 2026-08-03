import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import type { MealType } from '@/types'

export async function POST(request: NextRequest) {
  try {
    const supabase = await createClient()

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const body = await request.json()
    const { mealType, imageUrl, aiScore, aiFeedback, aiEvaluation } = body

    const validMealTypes: MealType[] = ['breakfast', 'lunch', 'dinner']
    if (!mealType || !validMealTypes.includes(mealType)) {
      return NextResponse.json({ error: 'Invalid meal type' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('meal_logs')
      .insert({
        user_id: user.id,
        meal_type: mealType,
        image_url: imageUrl ?? null,
        ai_score: typeof aiScore === 'number' ? aiScore : null,
        ai_feedback: aiFeedback ?? null,
        ai_evaluation: aiEvaluation ?? null,
      })
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ meal: data })
  } catch (err) {
    console.error('[/api/meal/log]', err)
    return NextResponse.json({ error: 'Failed to log meal' }, { status: 500 })
  }
}
