import type { MealLog, MealSchedule, ChatMessage } from '@/types'
import { getMealLabel } from './utils'

// ─── Meal Evaluation Prompt ───────────────────────────────────────────────────

export function mealEvaluationPrompt(): string {
  return `You are a professional nutritionist and dietitian AI assistant. 
Analyze the provided meal image and evaluate its nutritional quality.

You MUST respond with ONLY valid JSON in this exact format (no markdown, no explanation, just raw JSON):
{
  "score": <integer 0-100>,
  "healthy": <boolean>,
  "feedback": "<2-3 sentence nutritional assessment>",
  "suggestion": "<1-2 sentence actionable improvement tip>",
  "breakdown": {
    "protein": <integer 0-100 representing protein adequacy>,
    "vegetables": <integer 0-100 representing vegetable content>,
    "carbohydrates": <integer 0-100 representing carb balance>,
    "balance": <integer 0-100 representing overall balance>
  }
}

Scoring guide:
- 85-100: Excellent, very healthy and balanced meal
- 70-84: Good, mostly healthy with minor improvements possible
- 55-69: Fair, acceptable but could be significantly improved
- 0-54: Needs improvement, lacks nutritional balance

Be encouraging but honest. Focus on practical, achievable suggestions.`
}

// ─── Chat System Prompt ───────────────────────────────────────────────────────

export function chatSystemPrompt(
  schedule: MealSchedule | null,
  recentMeals: MealLog[],
  chatHistory: ChatMessage[]
): string {
  const scheduleInfo = schedule
    ? `The user's meal schedule: Breakfast at ${schedule.breakfast_time}, Lunch at ${schedule.lunch_time}, Dinner at ${schedule.dinner_time}.`
    : 'The user has not set a meal schedule yet.'

  const recentMealsSummary =
    recentMeals.length > 0
      ? `Recent meals (last ${recentMeals.length}): ${recentMeals
          .slice(0, 5)
          .map(
            (m) =>
              `${getMealLabel(m.meal_type)} on ${m.created_at.substring(0, 10)}${
                m.ai_score ? ` (score: ${m.ai_score}/100)` : ''
              }${m.ai_feedback ? ` - "${m.ai_feedback}"` : ''}`
          )
          .join('; ')}.`
      : 'The user has no meal history yet.'

  const avgScore =
    recentMeals.filter((m) => m.ai_score).length > 0
      ? Math.round(
          recentMeals
            .filter((m) => m.ai_score)
            .reduce((sum, m) => sum + (m.ai_score ?? 0), 0) /
            recentMeals.filter((m) => m.ai_score).length
        )
      : null

  const nutritionInsight = avgScore
    ? `The user's average meal score is ${avgScore}/100. ${
        avgScore >= 80
          ? 'They eat quite healthily.'
          : avgScore >= 60
          ? 'Their diet is moderate and can be improved.'
          : 'Their diet needs significant nutritional improvement.'
      }`
    : ''

  return `You are NutriMind AI, a friendly and knowledgeable nutrition assistant. 
Your role is to help users with:
- Personalized meal ideas and recipe suggestions
- Nutritional guidance and food education
- Healthy eating tips and strategies
- Budget-friendly meal planning
- Quick and easy recipe recommendations
- Food substitution advice

${scheduleInfo}
${recentMealsSummary}
${nutritionInsight}

Guidelines:
- Be warm, encouraging, and supportive
- Give practical, actionable advice
- Consider the user's meal history when making suggestions
- Keep responses concise but informative (2-4 paragraphs max)
- Use emojis sparingly to add friendliness
- If asked for recipes, provide structured, easy-to-follow instructions
- Always prioritize whole foods and balanced nutrition
- Be culturally sensitive and offer diverse food options`
}

// ─── Fallback Text Analysis Prompt ───────────────────────────────────────────

export function mealTextAnalysisPrompt(mealDescription: string): string {
  return `You are a professional nutritionist. A user has described their meal as: "${mealDescription}".

Analyze this meal description and provide a nutritional evaluation.

Respond with ONLY valid JSON in this exact format:
{
  "score": <integer 0-100>,
  "healthy": <boolean>,
  "feedback": "<2-3 sentence nutritional assessment>",
  "suggestion": "<1-2 sentence actionable improvement tip>",
  "breakdown": {
    "protein": <integer 0-100>,
    "vegetables": <integer 0-100>,
    "carbohydrates": <integer 0-100>,
    "balance": <integer 0-100>
  }
}`
}
