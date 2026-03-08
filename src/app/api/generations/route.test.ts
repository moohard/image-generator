import { describe, it, expect, vi } from 'vitest'
import { POST } from './route'
import { NextRequest } from 'next/server'

vi.mock('@/lib/config', () => ({
  getConfig: () => ({
    ARK_API_KEY: 'test-key',
    ARK_BASE_URL: 'https://test.api.com/v3',
    ENHANCE_MODEL: 'seed-1-8-251228',
    IMAGE_MODEL: 'seedream-4-5-251128',
    UPLOAD_DIR: 'uploads',
  }),
}))

vi.mock('@/services/byteplus-client', () => ({
  BytePlusClient: class {
    generateImage = vi.fn()
    chatCompletion = vi.fn()
  },
}))

vi.mock('@/services/prompt-enhance', () => ({
  enhancePrompt: vi.fn().mockResolvedValue({ enhancedPrompt: 'Enhanced prompt' }),
}))

vi.mock('@/services/image-generation', () => ({
  generateImage: vi.fn().mockResolvedValue({
    imagePath: 'uploads/123-abc.png',
    originalUrl: 'https://byteplus.com/img.png',
    revisedPrompt: 'A beautiful cat',
  }),
}))

vi.mock('@/services/storage', () => ({
  LocalStorageService: class {
    saveImage = vi.fn()
    getImage = vi.fn()
    convertFormat = vi.fn()
    ensureUploadDir = vi.fn()
  },
}))

vi.mock('@/repositories/history', () => ({
  HistoryRepository: class {
    create = vi.fn().mockResolvedValue({
      id: 1,
      prompt: 'a cat',
      enhancedPrompt: 'Enhanced prompt',
      model: 'seedream-4-5-251128',
      aspectRatio: '1:1',
      quality: '2K',
      imagePath: 'uploads/123-abc.png',
      createdAt: new Date(),
    })
    findAll = vi.fn()
    findById = vi.fn()
    count = vi.fn()
  },
}))

function makeRequest(body: unknown) {
  return new NextRequest('http://localhost/api/generations', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('POST /api/generations', () => {
  it('returns generation result for valid request', async () => {
    const req = makeRequest({ prompt: 'a cat', quality: '2K', aspectRatio: '1:1', enhance: true })
    const res = await POST(req)
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(data.id).toBe(1)
    expect(data.imagePath).toBe('uploads/123-abc.png')
  })

  it('returns 400 for empty prompt', async () => {
    const req = makeRequest({ prompt: '' })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
