import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isValidTime } from '@/lib/utils'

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
    const { breakfast_time, lunch_time, dinner_time } = body

    if (!isValidTime(breakfast_time) || !isValidTime(lunch_time) || !isValidTime(dinner_time)) {
      return NextResponse.json({ error: 'Invalid time format. Use HH:MM.' }, { status: 400 })
    }

    const { data, error } = await supabase
      .from('meal_schedule')
      .upsert(
        { user_id: user.id, breakfast_time, lunch_time, dinner_time },
        { onConflict: 'user_id' }
      )
      .select()
      .single()

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ schedule: data })
  } catch (err) {
    console.error('[/api/schedule]', err)
    return NextResponse.json({ error: 'Failed to update schedule' }, { status: 500 })
  }
}
