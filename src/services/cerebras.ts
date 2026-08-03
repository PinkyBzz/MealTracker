import OpenAI from 'openai'
import type { AIEvaluation } from '@/types'
import { mealEvaluationPrompt, mealTextAnalysisPrompt } from '@/lib/prompts'

// ─── Cerebras Client (OpenAI-compatible) ──────────────────────────────────────

function getCerebrasClient(): OpenAI {
  return new OpenAI({
    apiKey: process.env.CEREBRAS_API_KEY!,
    baseURL: 'https://api.cerebras.ai/v1',
  })
}

const MODEL = process.env.CEREBRAS_MODEL ?? 'llama-3.3-70b'

// ─── Chat Completion ──────────────────────────────────────────────────────────

export async function cerebrasChat(
  messages: OpenAI.Chat.Completions.ChatCompletionMessageParam[],
  options?: { maxTokens?: number; temperature?: number }
): Promise<string> {
  const client = getCerebrasClient()

  const completion = await client.chat.completions.create({
    model: MODEL,
    messages,
    max_tokens: options?.maxTokens ?? 1024,
    temperature: options?.temperature ?? 0.7,
  })

  return completion.choices[0]?.message?.content ?? ''
}

// ─── Meal Evaluation via Image URL ───────────────────────────────────────────

export async function evaluateMealImage(imageUrl: string): Promise<AIEvaluation> {
  const client = getCerebrasClient()

  // Try vision if available; if not, fall back to URL-based text description
  const systemPrompt = mealEvaluationPrompt()

  try {
    const completion = await client.chat.completions.create({
      model: MODEL,
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        {
          role: 'user',
          content: [
            {
              type: 'image_url',
              image_url: { url: imageUrl },
            },
            {
              type: 'text',
              text: 'Please evaluate this meal image and respond with JSON only.',
            },
          ] as OpenAI.Chat.Completions.ChatCompletionContentPart[],
        },
      ],
      max_tokens: 512,
      temperature: 0.3,
    })

    const raw = completion.choices[0]?.message?.content ?? ''
    return parseEvaluationResponse(raw)
  } catch {
    // Fallback: model may not support vision — analyze based on URL description
    return evaluateMealByDescription(
      `A meal photo uploaded by the user. Image URL: ${imageUrl}. Please provide a general healthy meal evaluation.`
    )
  }
}

// ─── Meal Evaluation via Text Fallback ───────────────────────────────────────

export async function evaluateMealByDescription(description: string): Promise<AIEvaluation> {
  const prompt = mealTextAnalysisPrompt(description)

  const raw = await cerebrasChat(
    [
      { role: 'system', content: prompt },
      { role: 'user', content: 'Please analyze this meal.' },
    ],
    { maxTokens: 512, temperature: 0.3 }
  )

  return parseEvaluationResponse(raw)
}

// ─── Parse Evaluation Response ────────────────────────────────────────────────

function parseEvaluationResponse(raw: string): AIEvaluation {
  try {
    // Strip markdown code fences if present
    const cleaned = raw
      .replace(/```json\n?/gi, '')
      .replace(/```\n?/gi, '')
      .trim()

    const parsed = JSON.parse(cleaned)

    return {
      score: Math.min(100, Math.max(0, Number(parsed.score) || 70)),
      healthy: Boolean(parsed.healthy),
      feedback: String(parsed.feedback || 'Meal analyzed successfully.'),
      suggestion: String(parsed.suggestion || 'Consider adding more variety to your meals.'),
      breakdown: parsed.breakdown
        ? {
            protein: Math.min(100, Math.max(0, Number(parsed.breakdown.protein) || 50)),
            vegetables: Math.min(100, Math.max(0, Number(parsed.breakdown.vegetables) || 50)),
            carbohydrates: Math.min(100, Math.max(0, Number(parsed.breakdown.carbohydrates) || 50)),
            balance: Math.min(100, Math.max(0, Number(parsed.breakdown.balance) || 50)),
          }
        : undefined,
    }
  } catch {
    // Return a safe default if parsing fails
    return {
      score: 65,
      healthy: true,
      feedback: 'Your meal looks reasonable. We had trouble analyzing it in detail.',
      suggestion: 'Try to include a variety of colors and food groups in each meal.',
    }
  }
}
