// ─── Auth & Profile ──────────────────────────────────────────────────────────

export interface Profile {
  id: string
  full_name: string | null
  avatar: string | null
  created_at: string
}

// ─── Meal Schedule ───────────────────────────────────────────────────────────

export interface MealSchedule {
  id: string
  user_id: string
  breakfast_time: string // "HH:MM"
  lunch_time: string
  dinner_time: string
}

export type MealType = 'breakfast' | 'lunch' | 'dinner'

// ─── Meal Logs ───────────────────────────────────────────────────────────────

export interface AIEvaluation {
  score: number
  healthy: boolean
  feedback: string
  suggestion: string
  breakdown?: {
    protein: number
    vegetables: number
    carbohydrates: number
    balance: number
  }
}

export interface MealLog {
  id: string
  user_id: string
  meal_type: MealType
  image_url: string | null
  ai_score: number | null
  ai_feedback: string | null
  ai_evaluation?: AIEvaluation | null
  created_at: string
}

// ─── Chat ─────────────────────────────────────────────────────────────────────

export type ChatRole = 'user' | 'assistant'

export interface ChatMessage {
  id: string
  user_id: string
  role: ChatRole
  message: string
  created_at: string
}

// ─── Dashboard ───────────────────────────────────────────────────────────────

export interface DailyProgress {
  breakfast: MealLog | null
  lunch: MealLog | null
  dinner: MealLog | null
}

export interface WeeklyStats {
  date: string
  total_meals: number
  avg_score: number
}

export interface StreakInfo {
  current_streak: number
  longest_streak: number
}

// ─── Upload ──────────────────────────────────────────────────────────────────

export interface UploadResult {
  url: string
  path: string
}

// ─── Notifications ───────────────────────────────────────────────────────────

export interface ReminderConfig {
  mealType: MealType
  scheduledTime: string
  label: string
}

// ─── API Responses ───────────────────────────────────────────────────────────

export interface ApiResponse<T = void> {
  data?: T
  error?: string
}
