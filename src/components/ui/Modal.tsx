'use client'

import { useEffect, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ModalProps {
  open: boolean
  onClose: () => void
  title?: string
  description?: string
  children: ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg'
  /** Pinned footer rendered outside the scroll area — always visible */
  footer?: ReactNode
}

const sizes = { sm: 'sm:max-w-sm', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' }

export function Modal({ open, onClose, title, description, children, className, size = 'md', footer }: ModalProps) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} aria-hidden="true" />

      {/*
        The sheet is a flex column:
        [drag handle]
        [sticky header]
        [scrollable body]   ← flex-1, overflows
        [pinned footer]     ← never inside scroll, always visible
      */}
      <div className={cn(
        'relative z-10 w-full bg-white',
        'rounded-t-3xl sm:rounded-2xl shadow-2xl',
        'h-[88dvh] sm:h-auto sm:max-h-[88vh]',
        'flex flex-col',          // ← key: column layout
        'animate-slide-up sm:animate-pop',
        sizes[size],
        className
      )}>
        {/* Drag handle — mobile only */}
        <div className="flex justify-center pt-3 pb-0 sm:hidden flex-shrink-0" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-stone-200" />
        </div>

        {/* Header — never scrolls */}
        {(title || description) && (
          <div className="flex items-start justify-between px-5 pt-4 pb-3 flex-shrink-0 border-b border-stone-100">
            <div>
              {title && <h2 className="text-lg font-extrabold text-stone-900">{title}</h2>}
              {description && <p className="text-sm text-stone-400 mt-0.5">{description}</p>}
            </div>
            <button
              onClick={onClose}
              className="h-9 w-9 rounded-full flex items-center justify-center text-stone-400 hover:bg-stone-100 active:bg-stone-200 transition-colors ml-4 flex-shrink-0"
              aria-label="Close"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        )}

        {/* Scrollable body — grows and scrolls */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>

        {/* Pinned footer — outside scroll, always visible at bottom */}
        {footer && (
          <div className="flex-shrink-0 px-5 py-4 border-t border-stone-100 bg-white">
            {footer}
          </div>
        )}
      </div>
    </div>
  )
}
