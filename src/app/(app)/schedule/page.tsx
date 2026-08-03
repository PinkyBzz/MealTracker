import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ScheduleClient } from './ScheduleClient'

export const metadata: Metadata = { title: 'Meal Schedule' }

export default async function SchedulePage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: schedule } = await supabase
    .from('meal_schedule')
    .select('*')
    .eq('user_id', user.id)
    .single()

  return <ScheduleClient userId={user.id} initialSchedule={schedule} />
}
