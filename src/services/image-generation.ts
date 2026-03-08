import type { BytePlusClient } from './byteplus-client'
import type { StorageService } from './storage'
import type { GenerationFormData, GenerationResult } from '@/types/generation'

export async function generateImage(
  params: GenerationFormData,
  client: BytePlusClient,
  storage: StorageService
): Promise<GenerationResult> {
  // 1. Build request
  let imageBase64: string | undefined
  if (params.referenceImage) {
    const arrayBuffer = await params.referenceImage.arrayBuffer()
    imageBase64 = Buffer.from(arrayBuffer).toString('base64')
  }

  // 2. Call BytePlus API
  const response = await client.generateImage({
    prompt: params.prompt,
    size: params.quality,
    aspectRatio: params.aspectRatio,
    ...(imageBase64 ? { image: imageBase64 } : {}),
  })

  const imageData = response.data[0]
  if (!imageData?.url) {
    throw new Error('Image generation failed: no URL in response')
  }

  // 3. Download image from URL
  let imageBuffer: Buffer
  try {
    const downloadResponse = await fetch(imageData.url)
    if (!downloadResponse.ok) {
      throw new Error(`Failed to download image: ${downloadResponse.status}`)
    }
    const arrayBuffer = await downloadResponse.arrayBuffer()
    imageBuffer = Buffer.from(arrayBuffer)
  } catch (err) {
    throw new Error(`Download step failed: ${err instanceof Error ? err.message : String(err)}`)
  }

  // 4. Save to local storage
  let imagePath: string
  try {
    imagePath = await storage.saveImage(imageBuffer, 'generated.png')
  } catch (err) {
    throw new Error(`Save step failed: ${err instanceof Error ? err.message : String(err)}`)
  }

  return {
    imagePath,
    revisedPrompt: imageData.revised_prompt,
    originalUrl: imageData.url,
  }
}
