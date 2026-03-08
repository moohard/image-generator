import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { getConfig, _resetConfig } from '@/lib/config'
import { ZodError } from 'zod'

describe('Config Module', () => {
  const originalEnv = process.env

  beforeEach(() => {
    // Reset config cache sebelum setiap test
    _resetConfig()
    // Clone env agar tidak bocor antar test
    process.env = { ...originalEnv }
  })

  afterEach(() => {
    process.env = originalEnv
    _resetConfig()
  })

  it('throws ZodError when ARK_API_KEY is missing', () => {
    delete process.env.ARK_API_KEY
    expect(() => getConfig()).toThrowError(ZodError)
  })

  it('returns config with correct defaults when ARK_API_KEY provided', () => {
    process.env.ARK_API_KEY = 'test-key-12345'
    delete process.env.ARK_BASE_URL
    delete process.env.IMAGE_MODEL
    delete process.env.ENHANCE_MODEL

    const config = getConfig()

    expect(config.ARK_API_KEY).toBe('test-key-12345')
    expect(config.ARK_BASE_URL).toBe('https://ark.ap-southeast.bytepluses.com/api/v3')
    expect(config.IMAGE_MODEL).toBe('seedream-4-5-251128')
    expect(config.ENHANCE_MODEL).toBe('seed-1-8-251228')
    expect(config.UPLOAD_DIR).toBe('uploads')
    expect(config.MAX_FILE_SIZE_MB).toBe(10)
    expect(config.MAX_REFERENCE_IMAGES).toBe(10)
  })

  it('parses custom values from environment', () => {
    process.env.ARK_API_KEY = 'custom-key'
    process.env.UPLOAD_DIR = 'custom-uploads'
    process.env.MAX_FILE_SIZE_MB = '20'

    const config = getConfig()

    expect(config.UPLOAD_DIR).toBe('custom-uploads')
    expect(config.MAX_FILE_SIZE_MB).toBe(20) // coerced to number
  })
})
