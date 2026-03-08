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

    // Validasi dan build referenceFile jika ada
    let referenceFile: File | undefined
    if (referenceImageBase64) {
      const buffer = Buffer.from(referenceImageBase64, 'base64')
      // Validasi ukuran file (max 10MB)
      const sizeMb = buffer.length / (1024 * 1024)
      if (sizeMb > 10) {
        return NextResponse.json(
          { error: 'Ukuran file referensi melebihi batas 10MB' },
          { status: 400 }
        )
      }
      // Validasi MIME type berdasarkan magic bytes
      const isJpeg = buffer[0] === 0xff && buffer[1] === 0xd8
      const isPng = buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47
      const isWebp = buffer.toString('ascii', 8, 12) === 'WEBP'
      if (!isJpeg && !isPng && !isWebp) {
        return NextResponse.json(
          { error: 'Format file referensi tidak didukung. Gunakan JPEG, PNG, atau WebP' },
          { status: 400 }
        )
      }
      const mimeType = isJpeg ? 'image/jpeg' : isPng ? 'image/png' : 'image/webp'
      const ext = isJpeg ? 'jpg' : isPng ? 'png' : 'webp'
      referenceFile = new File([buffer], `reference.${ext}`, { type: mimeType })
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
