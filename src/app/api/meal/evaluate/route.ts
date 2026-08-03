import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { evaluateMealImage } from '@/services/cerebras'
import type { AIEvaluation } from '@/types'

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
    const { imageUrl } = body

    if (!imageUrl || typeof imageUrl !== 'string') {
      return NextResponse.json({ error: 'imageUrl is required' }, { status: 400 })
    }

    // Validate URL format
    try {
      new URL(imageUrl)
    } catch {
      return NextResponse.json({ error: 'Invalid image URL' }, { status: 400 })
    }

    const evaluation: AIEvaluation = await evaluateMealImage(imageUrl)

    return NextResponse.json({ evaluation })
  } catch (err) {
    console.error('[/api/meal/evaluate]', err)
    return NextResponse.json(
      { error: 'AI evaluation failed. Please try again.' },
      { status: 500 }
    )
  }
}
