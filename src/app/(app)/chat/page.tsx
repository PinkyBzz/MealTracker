import type { Metadata } from 'next'
import { createClient } from '@/lib/supabase/server'
import { ChatWindow } from '@/components/chat/ChatWindow'
import type { Profile } from '@/types'

export const metadata: Metadata = { title: 'AI Chat' }

export default async function ChatPage() {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) return null

  const [profileResult, historyResult] = await Promise.allSettled([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase
      .from('chat_history')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: true })
      .limit(50),
  ])

  const profile = profileResult.status === 'fulfilled' ? profileResult.value.data : null
  const history = historyResult.status === 'fulfilled' ? historyResult.value.data ?? [] : []

  return (
    <div className="h-[calc(100vh-8rem)] max-h-[800px] flex flex-col">
      <ChatWindow
        initialMessages={history}
        profile={profile as Profile | null}
        userId={user.id}
      />
    </div>
  )
}
