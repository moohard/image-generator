import type { PromptEnhanceResponse } from '@/types/api'
import type { BytePlusClient } from './byteplus-client'

const SYSTEM_PROMPT = `You are an expert image generation prompt engineer. Enhance the following prompt to create more detailed, vivid, and artistically rich descriptions suitable for AI image generation. Keep the same language as the user's input. Return only the enhanced prompt without explanations.`

export async function enhancePrompt(
  rawPrompt: string,
  client: BytePlusClient,
  model?: string
): Promise<PromptEnhanceResponse> {
  try {
    const enhancedPrompt = await client.chatCompletion(
      [
        { role: 'system', content: SYSTEM_PROMPT },
        { role: 'user', content: rawPrompt },
      ],
      model ?? 'seed-1-8-251228'
    )
    return { enhancedPrompt: enhancedPrompt.trim() }
  } catch {
    // Fallback ke raw prompt jika enhancement gagal
    return { enhancedPrompt: rawPrompt }
  }
}
