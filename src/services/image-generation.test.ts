import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generateImage } from './image-generation'
import type { BytePlusClient } from './byteplus-client'
import type { StorageService } from './storage'

const mockFetch = vi.fn()
vi.stubGlobal('fetch', mockFetch)

const mockClient = {
  generateImage: vi.fn(),
} as unknown as BytePlusClient

const mockStorage = {
  saveImage: vi.fn().mockResolvedValue('uploads/123-abc.png'),
  getImage: vi.fn(),
  convertFormat: vi.fn(),
  ensureUploadDir: vi.fn(),
} as unknown as StorageService

beforeEach(() => {
  vi.clearAllMocks()
  mockFetch.mockReset()
})

describe('generateImage', () => {
  it('generates image and saves to storage (text-to-image)', async () => {
    ;(mockClient.generateImage as ReturnType<typeof vi.fn>).mockResolvedValue({
      created: 123,
      data: [{ url: 'https://byteplus.com/img.png', revised_prompt: 'a beautiful cat' }],
    })
    mockFetch.mockResolvedValue({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(8),
    })

    const result = await generateImage(
      { prompt: 'a cat', aspectRatio: '1:1', quality: '2K', enhance: false },
      mockClient,
      mockStorage
    )

    expect(mockClient.generateImage).toHaveBeenCalledWith(
      expect.objectContaining({ prompt: 'a cat', size: '2K', aspectRatio: '1:1' })
    )
    expect(mockStorage.saveImage).toHaveBeenCalled()
    expect(result.imagePath).toBe('uploads/123-abc.png')
    expect(result.originalUrl).toBe('https://byteplus.com/img.png')
    expect(result.revisedPrompt).toBe('a beautiful cat')
  })

  it('converts reference image to base64 for img2img', async () => {
    ;(mockClient.generateImage as ReturnType<typeof vi.fn>).mockResolvedValue({
      created: 123,
      data: [{ url: 'https://byteplus.com/img.png' }],
    })
    mockFetch.mockResolvedValue({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(8),
    })

    const mockFile = new File(['fake-image-data'], 'ref.png', { type: 'image/png' })

    await generateImage(
      { prompt: 'test', aspectRatio: '1:1', quality: '2K', enhance: false, referenceImage: mockFile },
      mockClient,
      mockStorage
    )

    const callArgs = (mockClient.generateImage as ReturnType<typeof vi.fn>).mock.calls[0][0]
    expect(callArgs.image).toBeDefined()
    expect(typeof callArgs.image).toBe('string') // base64
  })

  it('throws when download fails', async () => {
    ;(mockClient.generateImage as ReturnType<typeof vi.fn>).mockResolvedValue({
      created: 123,
      data: [{ url: 'https://byteplus.com/img.png' }],
    })
    mockFetch.mockResolvedValue({ ok: false, status: 503 })

    await expect(
      generateImage({ prompt: 'test', aspectRatio: '1:1', quality: '2K', enhance: false }, mockClient, mockStorage)
    ).rejects.toThrow('Download step failed')
  })

  it('maps quality field to size parameter', async () => {
    ;(mockClient.generateImage as ReturnType<typeof vi.fn>).mockResolvedValue({
      created: 123,
      data: [{ url: 'https://byteplus.com/img.png' }],
    })
    mockFetch.mockResolvedValue({
      ok: true,
      arrayBuffer: async () => new ArrayBuffer(8),
    })

    await generateImage(
      { prompt: 'test', aspectRatio: '1:1', quality: '4K', enhance: false },
      mockClient,
      mockStorage
    )

    const callArgs = (mockClient.generateImage as ReturnType<typeof vi.fn>).mock.calls[0][0]
    expect(callArgs.size).toBe('4K')
  })
})
