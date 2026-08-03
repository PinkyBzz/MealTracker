import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { HistoryClient } from './HistoryClient'

export const metadata: Metadata = { title: 'Meal History' }

export default async function HistoryPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const { data: logs } = await supabase
    .from('meal_logs')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(30)

  return <HistoryClient userId={user.id} initialLogs={logs ?? []} />
}
