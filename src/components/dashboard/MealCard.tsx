'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Plus, CheckCircle2 } from 'lucide-react'
import { cn, getMealEmoji, formatTime } from '@/lib/utils'
import type { MealType, MealLog } from '@/types'

interface MealCardProps {
  mealType: MealType
  label: string
  scheduledTime?: string
  log: MealLog | null
  onUpload: (mealType: MealType) => void
}

export function MealCard({ mealType, label, scheduledTime, log, onUpload }: MealCardProps) {
  const [imgErr, setImgErr] = useState(false)
  const done = log !== null

  return (
    <div
      className={cn(
        'relative rounded-2xl border overflow-hidden transition-all duration-200',
        done
          ? 'bg-white border-yellow-200 shadow-sm'
          : 'bg-white border-stone-100 shadow-sm'
      )}
    >
      {/* Top image / emoji area — tappable when not done */}
      {done && log.image_url && !imgErr ? (
        <div className="relative h-28 w-full overflow-hidden">
          <Image
            src={log.image_url} alt={label} fill
            className="object-cover" sizes="(max-width: 640px) 100vw, 33vw"
            onError={() => setImgErr(true)}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent" />
          {log.ai_score !== null && (
            <span className="absolute bottom-2 right-2 text-xs font-bold bg-white/90 text-stone-800 rounded-full px-2 py-0.5 shadow-sm">
              {log.ai_score}/100
            </span>
          )}
        </div>
      ) : (
        <button
          onClick={() => !done && onUpload(mealType)}
          disabled={done}
          aria-label={done ? `${label} logged` : `Log ${label}`}
          className={cn(
            'w-full h-28 flex items-center justify-center transition-colors',
            done
              ? 'bg-yellow-50 cursor-default'
              : 'bg-gradient-to-br from-yellow-50 to-amber-50 active:bg-yellow-100'
          )}
        >
          <span className="text-5xl">{getMealEmoji(mealType)}</span>
        </button>
      )}

      {/* Info row */}
      <div className="px-4 py-3 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold text-sm text-stone-800 truncate">{label}</p>
          {scheduledTime && (
            <p className="text-xs text-stone-400 font-medium mt-0.5">{formatTime(scheduledTime)}</p>
          )}
          {done && log.ai_feedback && (
            <p className="text-xs text-stone-500 mt-1 line-clamp-2 leading-relaxed">{log.ai_feedback}</p>
          )}
        </div>

        {done ? (
          <CheckCircle2 className="h-6 w-6 text-emerald-500 shrink-0" />
        ) : (
          /* Large tap target button — min 44px for mobile accessibility */
          <button
            onClick={() => onUpload(mealType)}
            aria-label={`Log ${label}`}
            className="h-11 w-11 rounded-full bg-yellow-400 hover:bg-yellow-500 active:bg-yellow-600 active:scale-95 flex items-center justify-center shrink-0 shadow-md shadow-yellow-200 transition-all"
          >
            <Plus className="h-5 w-5 text-stone-900" strokeWidth={2.5} />
          </button>
        )}
      </div>
    </div>
  )
}
