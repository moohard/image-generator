import { NextRequest, NextResponse } from 'next/server'
import { HistoryRepository } from '@/repositories/history'
import { LocalStorageService } from '@/services/storage'
import { getConfig } from '@/lib/config'
import type { OutputFormat } from '@/types/api'

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const recordId = parseInt(id)
    if (isNaN(recordId)) {
      return NextResponse.json({ error: 'ID tidak valid' }, { status: 400 })
    }

    const { searchParams } = new URL(request.url)
    const format = (searchParams.get('format') ?? 'png') as OutputFormat

    if (!['png', 'jpeg', 'webp'].includes(format)) {
      return NextResponse.json({ error: 'Format tidak valid. Gunakan: png, jpeg, webp' }, { status: 400 })
    }

    const repo = new HistoryRepository()
    const record = await repo.findById(recordId)
    if (!record) {
      return NextResponse.json({ error: 'Gambar tidak ditemukan' }, { status: 404 })
    }

    const config = getConfig()
    const storage = new LocalStorageService(config.UPLOAD_DIR)
    const originalBuffer = await storage.getImage(record.imagePath)
    const convertedBuffer = await storage.convertFormat(originalBuffer, format)

    const contentType = format === 'jpeg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png'

    return new NextResponse(convertedBuffer as unknown as BodyInit, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="generated-${recordId}.${format}"`,
        'Cache-Control': 'public, max-age=3600',
      },
    })
  } catch (error) {
    console.error('Download error:', error)
    return NextResponse.json(
      { error: 'Gagal mengunduh gambar' },
      { status: 500 }
    )
  }
}
