import Image from 'next/image'
import { cn } from '@/lib/utils'

interface AvatarProps {
  src?: string | null
  name?: string | null
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizes = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-20 w-20 text-xl',
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const initials = name
    ? name.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase()
    : '?'

  return (
    <div className={cn(
      'relative rounded-full overflow-hidden bg-gradient-to-br from-yellow-400 to-amber-500',
      'flex items-center justify-center flex-shrink-0 ring-2 ring-white shadow-md',
      sizes[size], className
    )}>
      {src
        ? <Image src={src} alt={name ?? 'Avatar'} fill className="object-cover" sizes="80px" />
        : <span className="font-extrabold text-white select-none">{initials}</span>
      }
    </div>
  )
}
