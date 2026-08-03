import { createClient } from '@/lib/supabase/client'
import type { ChatMessage } from '@/types'

// ─── Get Chat History ─────────────────────────────────────────────────────────

export async function getChatHistory(userId: string, limit = 50): Promise<ChatMessage[]> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('chat_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: true })
    .limit(limit)

  if (error) throw new Error(error.message)
  return (data as ChatMessage[]) ?? []
}

// ─── Save Message ─────────────────────────────────────────────────────────────

export async function saveChatMessage(
  userId: string,
  role: 'user' | 'assistant',
  message: string
): Promise<ChatMessage> {
  const supabase = createClient()

  const { data, error } = await supabase
    .from('chat_history')
    .insert({ user_id: userId, role, message })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as ChatMessage
}

// ─── Clear Chat History ───────────────────────────────────────────────────────

export async function clearChatHistory(userId: string): Promise<void> {
  const supabase = createClient()

  const { error } = await supabase
    .from('chat_history')
    .delete()
    .eq('user_id', userId)

  if (error) throw new Error(error.message)
}
