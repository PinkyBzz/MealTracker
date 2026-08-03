import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'
import { format, parseISO, isToday, isYesterday, differenceInDays } from 'date-fns'
import type { MealType, WeeklyStats } from '@/types'

// ─── Class Merging ────────────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

// ─── Date Helpers ─────────────────────────────────────────────────────────────

export function formatTime(time: string): string {
  const [hours, minutes] = time.split(':').map(Number)
  const date = new Date()
  date.setHours(hours, minutes, 0, 0)
  return format(date, 'h:mm a')
}

export function formatDate(dateStr: string): string {
  const date = parseISO(dateStr)
  if (isToday(date)) return 'Today'
  if (isYesterday(date)) return 'Yesterday'
  return format(date, 'MMM d, yyyy')
}

export function formatDateTime(dateStr: string): string {
  return format(parseISO(dateStr), 'MMM d, yyyy · h:mm a')
}

export function getTodayDateString(): string {
  return format(new Date(), 'yyyy-MM-dd')
}

export function getTimeString(): string {
  return format(new Date(), 'HH:mm')
}

// ─── Meal Helpers ─────────────────────────────────────────────────────────────

export function getMealLabel(type: MealType): string {
  const labels: Record<MealType, string> = {
    breakfast: 'Breakfast',
    lunch: 'Lunch',
    dinner: 'Dinner',
  }
  return labels[type]
}

export function getMealEmoji(type: MealType): string {
  const emojis: Record<MealType, string> = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙',
  }
  return emojis[type]
}

export function getMealOrder(): MealType[] {
  return ['breakfast', 'lunch', 'dinner']
}

// ─── Score Helpers ────────────────────────────────────────────────────────────

export function getScoreColor(score: number): string {
  if (score >= 80) return 'text-emerald-500'
  if (score >= 60) return 'text-amber-500'
  return 'text-red-500'
}

export function getScoreBg(score: number): string {
  if (score >= 80) return 'bg-emerald-500'
  if (score >= 60) return 'bg-amber-500'
  return 'bg-red-500'
}

export function getScoreLabel(score: number): string {
  if (score >= 85) return 'Excellent'
  if (score >= 70) return 'Good'
  if (score >= 55) return 'Fair'
  return 'Needs Improvement'
}

// ─── Weekly Chart Helpers ─────────────────────────────────────────────────────

export function getLast7Days(): string[] {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date()
    d.setDate(d.getDate() - (6 - i))
    return format(d, 'yyyy-MM-dd')
  })
}

export function buildWeeklyChartData(stats: WeeklyStats[]) {
  const days = getLast7Days()
  return days.map((date) => {
    const stat = stats.find((s) => s.date === date)
    return {
      day: format(parseISO(date), 'EEE'),
      date,
      meals: stat?.total_meals ?? 0,
      score: stat?.avg_score ?? 0,
    }
  })
}

// ─── Streak Calculation ────────────────────────────────────────────────────────

export function calculateStreak(logDates: string[]): number {
  if (!logDates.length) return 0

  const uniqueDays = [...new Set(logDates.map((d) => d.substring(0, 10)))].sort().reverse()
  let streak = 0
  let checkDate = new Date()

  for (const day of uniqueDays) {
    const dayDate = parseISO(day)
    const diff = differenceInDays(checkDate, dayDate)
    if (diff <= 1) {
      streak++
      checkDate = dayDate
    } else {
      break
    }
  }

  return streak
}

// ─── Validation ───────────────────────────────────────────────────────────────

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

export function isValidTime(time: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(time)
}

// ─── File Helpers ─────────────────────────────────────────────────────────────

export function getFileExtension(filename: string): string {
  return filename.split('.').pop()?.toLowerCase() ?? 'jpg'
}

export function generateFileName(userId: string, mealType: MealType): string {
  const timestamp = Date.now()
  return `${userId}/${mealType}_${timestamp}.jpg`
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

// ─── Image Compression ────────────────────────────────────────────────────────

export async function compressImage(file: File, maxWidthPx = 1024): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const url = URL.createObjectURL(file)
    img.onload = () => {
      URL.revokeObjectURL(url)
      const scale = Math.min(1, maxWidthPx / img.width)
      const canvas = document.createElement('canvas')
      canvas.width = img.width * scale
      canvas.height = img.height * scale
      const ctx = canvas.getContext('2d')!
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
      canvas.toBlob((blob) => {
        if (blob) resolve(blob)
        else reject(new Error('Compression failed'))
      }, 'image/jpeg', 0.85)
    }
    img.onerror = reject
    img.src = url
  })
}
