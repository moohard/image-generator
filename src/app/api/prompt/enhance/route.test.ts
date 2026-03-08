import { describe, it, expect, vi } from 'vitest'
import { POST } from './route'
import { NextRequest } from 'next/server'

vi.mock('@/lib/config', () => ({
  getConfig: () => ({
    ARK_API_KEY: 'test-key',
    ARK_BASE_URL: 'https://test.api.com/v3',
    ENHANCE_MODEL: 'seed-1-8-251228',
  }),
}))

vi.mock('@/services/byteplus-client', () => ({
  BytePlusClient: class {
    chatCompletion = vi.fn()
    generateImage = vi.fn()
  },
}))

vi.mock('@/services/prompt-enhance', () => ({
  enhancePrompt: vi.fn().mockResolvedValue({ enhancedPrompt: 'Enhanced: a beautiful cat' }),
}))

function makeRequest(body: unknown) {
  return new NextRequest('http://localhost/api/prompt/enhance', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('POST /api/prompt/enhance', () => {
  it('returns enhanced prompt for valid input', async () => {
    const req = makeRequest({ prompt: 'a cat' })
    const res = await POST(req)
    const data = await res.json()
    expect(res.status).toBe(200)
    expect(data.enhancedPrompt).toBe('Enhanced: a beautiful cat')
    expect(data.originalPrompt).toBe('a cat')
  })

  it('returns 400 for empty prompt', async () => {
    const req = makeRequest({ prompt: '' })
    const res = await POST(req)
    expect(res.status).toBe(400)
  })

  it('returns 400 for missing prompt field', async () => {
    const req = makeRequest({})
    const res = await POST(req)
    expect(res.status).toBe(400)
  })
})
