import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { BytePlusClient } from '@/services/byteplus-client'
import { enhancePrompt } from '@/services/prompt-enhance'
import { generateImage } from '@/services/image-generation'
import { LocalStorageService } from '@/services/storage'
import { HistoryRepository } from '@/repositories/history'
import { getConfig } from '@/lib/config'

const requestSchema = z.object({
  prompt: z.string().min(1).max(2000),
  aspectRatio: z.string().default('1:1'),
  quality: z.enum(['1K', '2K', '4K']).default('2K'),
  enhance: z.boolean().default(true),
  // referenceImage dikirim sebagai base64 string
  referenceImageBase64: z.string().optional(),
  // Metadata untuk validasi (opsional, dikirim dari client)
  referenceFileSizeMb: z.number().max(10, 'Ukuran file maks 10MB').optional(),
  referenceFileMime: z.enum(['image/jpeg', 'image/png', 'image/webp']).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const parsed = requestSchema.safeParse(body)

    if (!parsed.success) {
      const issues = JSON.parse(parsed.error.message) as Array<{ message: string }>
      return NextResponse.json(
        { error: issues[0]?.message ?? 'Input tidak valid' },
        { status: 400 }
      )
    }

    const config = getConfig()
    const client = new BytePlusClient(config.ARK_API_KEY, config.ARK_BASE_URL)
    const storage = new LocalStorageService(config.UPLOAD_DIR)
    const repo = new HistoryRepository()

    const { prompt, aspectRatio, quality, enhance, referenceImageBase64 } = parsed.data

    // Prompt enhancement
    let finalPrompt = prompt
    let enhancedPrompt: string | undefined
    if (enhance) {
      const result = await enhancePrompt(prompt, client, config.ENHANCE_MODEL)
      enhancedPrompt = result.enhancedPrompt
      finalPrompt = enhancedPrompt
    }

    // Build form data (referenceImage sebagai File jika ada)
    let referenceFile: File | undefined
    if (referenceImageBase64) {
      const buffer = Buffer.from(referenceImageBase64, 'base64')
      referenceFile = new File([buffer], 'reference.png', { type: 'image/png' })
    }

    const result = await generateImage(
      { prompt: finalPrompt, aspectRatio: aspectRatio as 'auto', quality: quality, enhance, referenceImage: referenceFile },
      client,
      storage
    )

    // Simpan ke database
    const record = await repo.create({
      prompt,
      enhancedPrompt,
      model: config.IMAGE_MODEL,
      aspectRatio,
      quality,
      imagePath: result.imagePath,
      originalUrl: result.originalUrl,
      revisedPrompt: result.revisedPrompt,
    })

    return NextResponse.json({
      id: record.id,
      imagePath: result.imagePath,
      prompt: record.prompt,
      enhancedPrompt: record.enhancedPrompt,
      revisedPrompt: result.revisedPrompt,
      createdAt: record.createdAt,
    })
  } catch (error) {
    console.error('Generation error:', error)
    return NextResponse.json(
      { error: 'Gagal menghasilkan gambar. Silakan coba lagi.' },
      { status: 500 }
    )
  }
}
