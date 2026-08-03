import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { cerebrasChat } from '@/services/cerebras'
import { chatSystemPrompt } from '@/lib/prompts'
import type { MealSchedule, MealLog, ChatMessage } from '@/types'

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
    const { message, history } = body as {
      message: string
      history: ChatMessage[]
    }

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return NextResponse.json({ error: 'message is required' }, { status: 400 })
    }

    if (message.length > 1000) {
      return NextResponse.json({ error: 'Message too long' }, { status: 400 })
    }

    // Fetch context for personalized responses
    const [scheduleResult, mealsResult] = await Promise.allSettled([
      supabase
        .from('meal_schedule')
        .select('*')
        .eq('user_id', user.id)
        .single(),
      supabase
        .from('meal_logs')
        .select('id, user_id, meal_type, ai_score, ai_feedback, created_at')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10),
    ])

    const schedule =
      scheduleResult.status === 'fulfilled' && !scheduleResult.value.error
        ? (scheduleResult.value.data as MealSchedule)
        : null

    const recentMeals =
      mealsResult.status === 'fulfilled' && !mealsResult.value.error
        ? ((mealsResult.value.data as MealLog[]) ?? [])
        : []

    // Build messages array
    const systemPrompt = chatSystemPrompt(schedule, recentMeals, history ?? [])

    // Use last 10 messages for context window management
    const contextHistory = (history ?? []).slice(-10)

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      ...contextHistory.map((m) => ({
        role: m.role as 'user' | 'assistant',
        content: m.message,
      })),
      { role: 'user' as const, content: message.trim() },
    ]

    const reply = await cerebrasChat(messages, { maxTokens: 800, temperature: 0.75 })

    return NextResponse.json({ reply })
  } catch (err) {
    console.error('[/api/chat]', err)
    return NextResponse.json(
      { error: 'AI service unavailable. Please try again.' },
      { status: 500 }
    )
  }
}
