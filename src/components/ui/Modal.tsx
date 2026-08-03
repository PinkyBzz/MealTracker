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
}

const sizes = { sm: 'sm:max-w-sm', md: 'sm:max-w-lg', lg: 'sm:max-w-2xl' }

export function Modal({ open, onClose, title, description, children, className, size = 'md' }: ModalProps) {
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
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Sheet — slides up from bottom on mobile, centered dialog on desktop */}
      <div
        className={cn(
          // Mobile: full-width bottom sheet
          'relative z-10 w-full bg-white',
          'rounded-t-3xl sm:rounded-2xl',
          'shadow-2xl',
          // Mobile: starts at 85% height so content is immediately visible
          'h-[85dvh] sm:h-auto',
          'max-h-[92dvh]',
          'flex flex-col',
          // Animations
          'animate-slide-up sm:animate-pop',
          sizes[size],
          className
        )}
      >
        {/* Drag handle (mobile only) */}
        <div className="flex justify-center pt-3 pb-0 sm:hidden" aria-hidden="true">
          <div className="h-1 w-10 rounded-full bg-stone-200" />
        </div>

        {/* Header */}
        {(title || description) && (
          <div className="flex items-start justify-between px-5 pt-4 pb-0 flex-shrink-0">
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

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {children}
        </div>
      </div>
    </div>
  )
}
