import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { BytePlusClient } from '@/services/byteplus-client'
import { enhancePrompt } from '@/services/prompt-enhance'
import { getConfig } from '@/lib/config'

const requestSchema = z.object({
  prompt: z.string().min(1, 'Prompt tidak boleh kosong').max(2000, 'Prompt terlalu panjang (maks 2000 karakter)'),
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
    const result = await enhancePrompt(parsed.data.prompt, client, config.ENHANCE_MODEL)

    return NextResponse.json({
      enhancedPrompt: result.enhancedPrompt,
      originalPrompt: parsed.data.prompt,
    })
  } catch (error) {
    console.error('Enhance prompt error:', error)
    return NextResponse.json(
      { error: 'Terjadi kesalahan internal' },
      { status: 500 }
    )
  }
}
