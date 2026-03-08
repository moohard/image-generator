import { describe, it, expect, beforeAll, afterAll } from 'vitest'
import { mkdtemp, rm } from 'fs/promises'
import { tmpdir } from 'os'
import { join } from 'path'
import { LocalStorageService } from './storage'

let tmpDir: string
let storage: LocalStorageService

beforeAll(async () => {
  tmpDir = await mkdtemp(join(tmpdir(), 'storage-test-'))
  storage = new LocalStorageService(tmpDir)
})

afterAll(async () => {
  await rm(tmpDir, { recursive: true, force: true })
})

// Minimal 1x1 PNG buffer (valid PNG)
const PNG_1x1 = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
  'base64'
)

describe('LocalStorageService', () => {
  it('saves image buffer to filesystem and returns path', async () => {
    const savedPath = await storage.saveImage(PNG_1x1, 'test.png')
    expect(savedPath).toContain(tmpDir)
    expect(savedPath).toMatch(/\.png$/)
  })

  it('reads saved image back correctly', async () => {
    const savedPath = await storage.saveImage(PNG_1x1, 'read-test.png')
    const read = await storage.getImage(savedPath)
    expect(read).toBeInstanceOf(Buffer)
    expect(read.length).toBeGreaterThan(0)
  })

  it('converts PNG to WebP format', async () => {
    const webpBuffer = await storage.convertFormat(PNG_1x1, 'webp')
    // WebP magic bytes: RIFF....WEBP
    expect(webpBuffer.toString('ascii', 8, 12)).toBe('WEBP')
  })

  it('converts PNG to JPEG format', async () => {
    const jpegBuffer = await storage.convertFormat(PNG_1x1, 'jpeg')
    // JPEG magic bytes: FF D8
    expect(jpegBuffer[0]).toBe(0xff)
    expect(jpegBuffer[1]).toBe(0xd8)
  })

  it('ensureUploadDir creates directory if not exists', async () => {
    const newDir = join(tmpDir, 'new-subdir')
    const s = new LocalStorageService(newDir)
    await s.ensureUploadDir()
    const { existsSync } = await import('fs')
    expect(existsSync(newDir)).toBe(true)
  })
})
