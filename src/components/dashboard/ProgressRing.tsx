'use client'

import { cn } from '@/lib/utils'

interface ProgressRingProps {
  value: number
  size?: number
  strokeWidth?: number
  className?: string
  label?: string
  sublabel?: string
  color?: string
}

export function ProgressRing({ value, size = 80, strokeWidth = 8, className, label, sublabel, color = '#eab308' }: ProgressRingProps) {
  const radius = (size - strokeWidth) / 2
  const circ = 2 * Math.PI * radius
  const pct = Math.min(100, Math.max(0, value))
  const offset = circ - (pct / 100) * circ

  return (
    <div className={cn('relative inline-flex items-center justify-center', className)}>
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle cx={size/2} cy={size/2} r={radius} fill="none" stroke="#f5f5f4" strokeWidth={strokeWidth} />
        <circle
          cx={size/2} cy={size/2} r={radius} fill="none"
          stroke={color} strokeWidth={strokeWidth}
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round"
          style={{ transition: 'stroke-dashoffset 0.7s cubic-bezier(0.22,1,0.36,1)' }}
        />
      </svg>
      {(label !== undefined || sublabel !== undefined) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          {label !== undefined && <span className="text-xl font-extrabold text-stone-800 leading-none">{label}</span>}
          {sublabel && <span className="text-[10px] font-semibold text-stone-400 mt-0.5 uppercase tracking-wide">{sublabel}</span>}
        </div>
      )}
    </div>
  )
}
