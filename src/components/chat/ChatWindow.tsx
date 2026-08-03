'use client'

import { useState, useRef, useEffect, useCallback } from 'react'
import { Send, Trash2 } from 'lucide-react'
import { cn, formatDateTime } from '@/lib/utils'
import { Avatar } from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import type { ChatMessage, Profile } from '@/types'
import toast from 'react-hot-toast'

const SUGGESTIONS = [
  'Quick high-protein breakfast?',
  'Healthy dinner under 500 cal',
  'Cheap meal prep ideas',
  'Substitute for butter?',
  'Best foods for energy',
  'Easy 15-minute lunch',
]

export function ChatWindow({ initialMessages, profile, userId }: { initialMessages: ChatMessage[]; profile: Profile | null; userId: string }) {
  const [messages, setMessages] = useState<ChatMessage[]>(initialMessages)
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const bottomRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: 'smooth' }) }, [messages])

  const send = useCallback(async (text: string) => {
    const msg = text.trim()
    if (!msg || loading) return
    const userMsg: ChatMessage = { id: `u-${Date.now()}`, user_id: userId, role: 'user', message: msg, created_at: new Date().toISOString() }
    setMessages(p => [...p, userMsg]); setInput(''); setLoading(true)
    fetch('/api/chat/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'user', message: msg }) }).catch(() => {})
    try {
      const res = await fetch('/api/chat', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: msg, history: messages }) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      const aiMsg: ChatMessage = { id: `a-${Date.now()}`, user_id: userId, role: 'assistant', message: data.reply, created_at: new Date().toISOString() }
      setMessages(p => [...p, aiMsg])
      fetch('/api/chat/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ role: 'assistant', message: data.reply }) }).catch(() => {})
    } catch { toast.error('Failed. Try again.'); setMessages(p => p.filter(m => m.id !== userMsg.id)) }
    finally { setLoading(false); inputRef.current?.focus() }
  }, [loading, messages, userId])

  const onKey = (e: React.KeyboardEvent<HTMLTextAreaElement>) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(input) } }

  async function clear() {
    try { await fetch('/api/chat/clear', { method: 'DELETE' }); setMessages([]); toast.success('Cleared.') }
    catch { toast.error('Failed.') }
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between pb-4 border-b border-stone-100">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-yellow-400 flex items-center justify-center shadow-sm">
            <span className="text-xl">🌻</span>
          </div>
          <div>
            <p className="font-extrabold text-stone-900">NutriMind AI</p>
            <p className="text-xs text-stone-400 font-semibold">Your nutrition assistant</p>
          </div>
        </div>
        {messages.length > 0 && (
          <Button variant="ghost" size="sm" onClick={clear} className="text-stone-300 hover:text-red-500 h-8 w-8 p-0">
            <Trash2 className="h-4 w-4" />
          </Button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto py-4 space-y-4 min-h-0">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="h-16 w-16 rounded-2xl bg-yellow-400 flex items-center justify-center mb-4 shadow-md float">
              <span className="text-3xl">🌻</span>
            </div>
            <h3 className="font-extrabold text-stone-900 text-lg">Hi! I&apos;m NutriMind AI</h3>
            <p className="text-sm text-stone-400 mt-1 max-w-xs">Ask me anything about food, nutrition, or recipes!</p>
            <div className="flex flex-wrap gap-2 mt-5 justify-center">
              {SUGGESTIONS.map(s => (
                <button key={s} onClick={() => send(s)}
                  className="text-xs bg-stone-100 hover:bg-yellow-100 hover:text-stone-900 text-stone-600 rounded-full px-3 py-1.5 transition-all font-semibold border border-stone-200 hover:border-yellow-300">
                  {s}
                </button>
              ))}
            </div>
          </div>
        ) : (
          messages.map(msg => {
            const isUser = msg.role === 'user'
            return (
              <div key={msg.id} className={cn('flex items-end gap-2 fade-up', isUser && 'flex-row-reverse')}>
                {isUser
                  ? <Avatar src={profile?.avatar} name={profile?.full_name} size="sm" className="shrink-0 mb-0.5" />
                  : <div className="h-7 w-7 rounded-full bg-yellow-400 flex items-center justify-center shrink-0 mb-0.5 shadow-sm"><span className="text-xs">🌻</span></div>
                }
                <div className={cn('max-w-[75%] space-y-0.5', isUser && 'items-end flex flex-col')}>
                  <div className={cn('px-4 py-2.5 rounded-2xl text-sm font-medium leading-relaxed',
                    isUser
                      ? 'bg-yellow-400 text-stone-900 rounded-br-sm'
                      : 'bg-white border border-stone-200 text-stone-700 rounded-bl-sm shadow-sm'
                  )}>
                    {msg.message.split('\n').map((line, i, arr) => (
                      <span key={i}>{line}{i < arr.length - 1 && <br />}</span>
                    ))}
                  </div>
                  <p className="text-[10px] text-stone-400 px-1 font-semibold">{formatDateTime(msg.created_at)}</p>
                </div>
              </div>
            )
          })
        )}
        {loading && (
          <div className="flex items-end gap-2">
            <div className="h-7 w-7 rounded-full bg-yellow-400 flex items-center justify-center shrink-0 shadow-sm"><span className="text-xs">🌻</span></div>
            <div className="bg-white border border-stone-200 rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm">
              <div className="flex gap-1">
                <span className="h-1.5 w-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:0ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:150ms]" />
                <span className="h-1.5 w-1.5 rounded-full bg-stone-400 animate-bounce [animation-delay:300ms]" />
              </div>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="pt-3 border-t border-stone-100">
        <div className="flex items-end gap-2">
          <textarea
            ref={inputRef} value={input}
            onChange={e => setInput(e.target.value)} onKeyDown={onKey}
            placeholder="Ask anything about nutrition…"
            rows={1} disabled={loading}
            className="flex-1 resize-none rounded-xl border border-stone-200 bg-stone-50 px-4 py-3 text-sm text-stone-900 placeholder:text-stone-400 font-medium focus:outline-none focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 focus:bg-white transition-all max-h-28 overflow-y-auto"
            style={{ minHeight: '44px' }}
            aria-label="Chat input"
          />
          <Button onClick={() => send(input)} loading={loading} disabled={!input.trim()} className="h-11 w-11 p-0 rounded-xl shrink-0">
            <Send className="h-4 w-4" />
          </Button>
        </div>
        <p className="text-[10px] text-stone-400 mt-1.5 text-center font-semibold">Enter to send · Shift+Enter for new line</p>
      </div>
    </div>
  )
}
