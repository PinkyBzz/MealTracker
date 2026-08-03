'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Trash2 } from 'lucide-react'
import { Card, CardContent } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import Button from '@/components/ui/Button'
import { ProgressRing } from '@/components/dashboard/ProgressRing'
import { getMealEmoji, getMealLabel, formatDate, formatDateTime, cn } from '@/lib/utils'
import type { MealLog, MealType } from '@/types'
import toast from 'react-hot-toast'

type F = 'all' | MealType
const filters: { value: F; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'breakfast', label: '🌅 Breakfast' },
  { value: 'lunch', label: '☀️ Lunch' },
  { value: 'dinner', label: '🌙 Dinner' },
]

export function HistoryClient({ userId, initialLogs }: { userId: string; initialLogs: MealLog[] }) {
  const [logs, setLogs] = useState(initialLogs)
  const [filter, setFilter] = useState<F>('all')
  const [deleting, setDeleting] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)

  const shown = filter === 'all' ? logs : logs.filter(l => l.meal_type === filter)
  const grouped = shown.reduce((acc: Record<string, MealLog[]>, log) => {
    const d = formatDate(log.created_at)
    ;(acc[d] ??= []).push(log)
    return acc
  }, {})

  async function del(id: string) {
    if (!confirm('Delete this meal?')) return
    setDeleting(id)
    try {
      const res = await fetch(`/api/meal/log/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      setLogs(p => p.filter(l => l.id !== id))
      toast.success('Meal deleted.')
    } catch { toast.error('Failed to delete.') }
    finally { setDeleting(null) }
  }

  return (
    <div className="space-y-5 pb-8 fade-up">
      <div>
        <h1 className="text-2xl font-extrabold text-stone-900">Meal History</h1>
        <p className="text-stone-400 text-sm mt-0.5 font-medium">{logs.length} meals logged</p>
      </div>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {filters.map(f => (
          <button
            key={f.value}
            onClick={() => setFilter(f.value)}
            className={cn(
              'shrink-0 px-4 py-1.5 rounded-full text-sm font-bold transition-all duration-150',
              filter === f.value
                ? 'bg-yellow-400 text-stone-900 shadow-sm'
                : 'bg-stone-100 text-stone-500 hover:bg-stone-200'
            )}
          >{f.label}</button>
        ))}
      </div>

      {shown.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="text-5xl mb-3">🌻</div>
            <p className="font-bold text-stone-600">No meals yet</p>
            <p className="text-sm text-stone-400 mt-1">Start logging from the dashboard!</p>
          </CardContent>
        </Card>
      ) : (
        Object.entries(grouped).map(([date, items]) => (
          <div key={date}>
            <div className="flex items-center gap-3 mb-3">
              <div className="flex-1 h-px bg-stone-100" />
              <p className="text-xs font-extrabold text-stone-400 uppercase tracking-widest">{date}</p>
              <div className="flex-1 h-px bg-stone-100" />
            </div>
            <div className="space-y-2">
              {items.map(log => {
                const ev = log.ai_evaluation as { breakdown?: Record<string, number>; suggestion?: string } | null
                const isExpanded = expanded === log.id
                return (
                  <Card key={log.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-3">
                        {log.image_url
                          ? <div className="relative h-12 w-12 rounded-xl overflow-hidden shrink-0 bg-stone-100"><Image src={log.image_url} alt={getMealLabel(log.meal_type)} fill className="object-cover" sizes="48px" /></div>
                          : <div className="h-12 w-12 rounded-xl bg-stone-100 flex items-center justify-center text-xl shrink-0">{getMealEmoji(log.meal_type)}</div>
                        }
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-bold text-sm text-stone-800">{getMealLabel(log.meal_type)}</span>
                            {log.ai_score != null && (
                              <Badge variant={log.ai_score >= 70 ? 'success' : log.ai_score >= 50 ? 'warning' : 'danger'}>
                                {log.ai_score}/100
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-stone-400 mt-0.5">{formatDateTime(log.created_at)}</p>
                          {log.ai_feedback && !isExpanded && <p className="text-xs text-stone-500 mt-1 line-clamp-1">{log.ai_feedback}</p>}
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {log.ai_score != null && <ProgressRing value={log.ai_score} size={36} strokeWidth={4} color={log.ai_score >= 70 ? '#22c55e' : log.ai_score >= 50 ? '#eab308' : '#f87171'} />}
                          <button onClick={() => setExpanded(isExpanded ? null : log.id)} className="h-7 w-7 rounded-lg flex items-center justify-center text-stone-400 hover:bg-stone-100 text-sm font-bold transition-colors">
                            {isExpanded ? '−' : '+'}
                          </button>
                          <Button variant="ghost" size="sm" onClick={() => del(log.id)} loading={deleting === log.id} className="h-7 w-7 p-0 text-stone-300 hover:text-red-500" aria-label="Delete">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>
                      {isExpanded && (
                        <div className="mt-3 pt-3 border-t border-stone-100 space-y-3 fade-up">
                          {log.ai_feedback && <p className="text-sm text-stone-600">{log.ai_feedback}</p>}
                          {ev?.breakdown && (
                            <div className="grid grid-cols-2 gap-2">
                              {Object.entries(ev.breakdown).map(([k, v]) => (
                                <div key={k} className="bg-stone-50 rounded-xl p-2.5">
                                  <p className="text-xs font-bold text-stone-500 capitalize mb-1">{k}</p>
                                  <div className="flex items-center gap-2">
                                    <div className="flex-1 h-1.5 bg-stone-200 rounded-full overflow-hidden">
                                      <div className={cn('h-full rounded-full', v >= 70 ? 'bg-emerald-400' : v >= 50 ? 'bg-yellow-400' : 'bg-red-400')} style={{ width: `${v}%` }} />
                                    </div>
                                    <span className="text-xs font-bold text-stone-600 w-6 text-right">{v}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}
                          {ev?.suggestion && (
                            <p className="text-xs text-yellow-800 bg-yellow-50 rounded-xl p-3 border border-yellow-200">💡 {ev.suggestion}</p>
                          )}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          </div>
        ))
      )}
    </div>
  )
}
