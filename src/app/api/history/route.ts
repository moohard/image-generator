import { NextRequest, NextResponse } from 'next/server'
import { HistoryRepository } from '@/repositories/history'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = Math.min(parseInt(searchParams.get('limit') ?? '20'), 100)
    const offset = Math.max(parseInt(searchParams.get('offset') ?? '0'), 0)

    const repo = new HistoryRepository()
    const [records, total] = await Promise.all([
      repo.findAll({ limit, offset }),
      repo.count(),
    ])

    return NextResponse.json({
      records,
      total,
      limit,
      offset,
    })
  } catch (error) {
    console.error('History error:', error)
    return NextResponse.json(
      { error: 'Gagal mengambil riwayat' },
      { status: 500 }
    )
  }
}
