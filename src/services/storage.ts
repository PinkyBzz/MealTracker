import { createClient } from '@/lib/supabase/client'
import type { UploadResult } from '@/types'
import { generateFileName, compressImage } from '@/lib/utils'
import type { MealType } from '@/types'

const BUCKET = 'meal-images'

// ─── Upload Meal Image ────────────────────────────────────────────────────────

export async function uploadMealImage(
  file: File,
  userId: string,
  mealType: MealType
): Promise<UploadResult> {
  const supabase = createClient()

  // Compress before upload
  const blob = await compressImage(file)
  const path = generateFileName(userId, mealType)

  const { error } = await supabase.storage.from(BUCKET).upload(path, blob, {
    contentType: 'image/jpeg',
    upsert: false,
  })

  if (error) {
    throw new Error(`Upload failed: ${error.message}`)
  }

  const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(path)

  return {
    url: urlData.publicUrl,
    path,
  }
}

// ─── Delete Meal Image ────────────────────────────────────────────────────────

export async function deleteMealImage(path: string): Promise<void> {
  const supabase = createClient()

  const { error } = await supabase.storage.from(BUCKET).remove([path])
  if (error) {
    console.error('Failed to delete image:', error.message)
  }
}

// ─── Get Public URL ───────────────────────────────────────────────────────────

export function getMealImageUrl(path: string): string {
  const supabase = createClient()
  const { data } = supabase.storage.from(BUCKET).getPublicUrl(path)
  return data.publicUrl
}

// ─── Upload Avatar ────────────────────────────────────────────────────────────

export async function uploadAvatar(file: File, userId: string): Promise<UploadResult> {
  const supabase = createClient()

  const blob = await compressImage(file, 256)
  const path = `avatars/${userId}/avatar.jpg`

  const { error } = await supabase.storage.from('avatars').upload(path, blob, {
    contentType: 'image/jpeg',
    upsert: true,
  })

  if (error) {
    throw new Error(`Avatar upload failed: ${error.message}`)
  }

  const { data: urlData } = supabase.storage.from('avatars').getPublicUrl(path)

  return {
    url: urlData.publicUrl,
    path,
  }
}
