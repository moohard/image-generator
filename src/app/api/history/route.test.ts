import { describe, it, expect, vi } from 'vitest'
import { GET } from './route'
import { NextRequest } from 'next/server'

vi.mock('@/repositories/history', () => ({
  HistoryRepository: class {
    findAll = vi.fn().mockResolvedValue([
      { id: 1, prompt: 'test', imagePath: '/img.png', createdAt: new Date() },
    ])
    count = vi.fn().mockResolvedValue(1)
    create = vi.fn()
    findById = vi.fn()
  },
}))

describe('GET /api/history', () => {
  it('returns paginated history records', async () => {
    const req = new NextRequest('http://localhost/api/history?limit=10&offset=0')
    const res = await GET(req)
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(data.records).toHaveLength(1)
    expect(data.total).toBe(1)
    expect(data.limit).toBe(10)
    expect(data.offset).toBe(0)
  })

  it('uses default pagination when no params', async () => {
    const req = new NextRequest('http://localhost/api/history')
    const res = await GET(req)
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(data.limit).toBe(20)
    expect(data.offset).toBe(0)
  })
})
