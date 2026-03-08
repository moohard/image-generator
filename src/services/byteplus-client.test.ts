import { describe, it, expect, vi, beforeEach } from 'vitest'
import { BytePlusClient, BytePlusApiError } from './byteplus-client'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

const client = new BytePlusClient('test-api-key', 'https://test.api.com/v3')

beforeEach(() => {
  mockFetch.mockReset()
})

describe('BytePlusClient.generateImage', () => {
  it('sends correct URL, headers and body', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ created: 123, data: [{ url: 'https://img.url/img.png' }] }),
    })

    await client.generateImage({ prompt: 'a cat', size: '2K', aspectRatio: '16:9' })

    expect(mockFetch).toHaveBeenCalledOnce()
    const [url, options] = mockFetch.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://test.api.com/v3/images/generations')
    expect(options.headers).toMatchObject({
      Authorization: 'Bearer test-api-key',
      'Content-Type': 'application/json',
    })
    const body = JSON.parse(options.body as string)
    expect(body.prompt).toBe('a cat')
    expect(body.response_format).toBe('url')
    expect(body.watermark).toBe(false)
    expect(body.n).toBe(1)
  })

  it('maps aspectRatio to aspect_ratio in request body', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ created: 123, data: [{ url: 'https://img.url/img.png' }] }),
    })

    await client.generateImage({ prompt: 'test', aspectRatio: '16:9' })
    const body = JSON.parse((mockFetch.mock.calls[0] as [string, RequestInit])[1].body as string)
    expect(body.aspect_ratio).toBe('16:9')
  })

  it('throws BytePlusApiError with status on non-200 response', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      status: 400,
      json: async () => ({ error: { message: 'Bad Request' } }),
    })

    await expect(client.generateImage({ prompt: 'test' })).rejects.toThrow(BytePlusApiError)
  })

  it('marks 429 rate limit error as retryable', async () => {
    mockFetch.mockResolvedValue({
      ok: false,
      status: 429,
      json: async () => ({ error: { message: 'Rate limit exceeded' } }),
    })

    const error = await client.generateImage({ prompt: 'test' }).catch(e => e) as BytePlusApiError
    expect(error.status).toBe(429)
    expect(error.retryable).toBe(true)
  })
})

describe('BytePlusClient.chatCompletion', () => {
  it('sends chat completion request and returns message content', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({
        id: 'chat-1',
        choices: [{ message: { role: 'assistant', content: 'Enhanced prompt text' }, finish_reason: 'stop', index: 0 }],
        model: 'seed-1-8-251228',
        created: 123,
      }),
    })

    const result = await client.chatCompletion([
      { role: 'system', content: 'You are an assistant' },
      { role: 'user', content: 'Hello' },
    ])

    expect(result).toBe('Enhanced prompt text')
    const [url] = mockFetch.mock.calls[0] as [string, RequestInit]
    expect(url).toBe('https://test.api.com/v3/chat/completions')
  })
})
